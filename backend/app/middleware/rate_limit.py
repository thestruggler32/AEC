import time
from collections.abc import MutableMapping

from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

from app.core.cache import RedisCache


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, max_requests: int, window_seconds: int) -> None:
        super().__init__(app)
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.excluded_prefixes = ("/docs", "/redoc", "/openapi.json", "/health")

    async def dispatch(self, request: Request, call_next) -> Response:
        if request.url.path.startswith(self.excluded_prefixes):
            return await call_next(request)

        client_ip = request.client.host if request.client else "anonymous"
        key = f"rl:{client_ip}:{request.url.path}"
        cache: RedisCache | None = getattr(request.app.state, "cache", None)

        if cache and cache.available:
            count, reset_after = await cache.increment(key, self.window_seconds)
        else:
            count, reset_after = self._consume_from_memory(request.app.state.local_rate_limit_store, key)

        remaining = max(self.max_requests - count, 0)
        headers = {
            "X-RateLimit-Limit": str(self.max_requests),
            "X-RateLimit-Remaining": str(remaining),
            "X-RateLimit-Reset": str(reset_after),
        }

        if count > self.max_requests:
            return JSONResponse(
                status_code=429,
                content={
                    "error": "rate_limit_exceeded",
                    "message": "Too many requests. Please slow down and try again shortly.",
                    "request_id": getattr(request.state, "request_id", None),
                },
                headers=headers,
            )

        response = await call_next(request)
        response.headers.update(headers)
        return response

    def _consume_from_memory(self, store: MutableMapping[str, tuple[int, float]], key: str) -> tuple[int, int]:
        now = time.time()
        current_count, reset_at = store.get(key, (0, now + self.window_seconds))
        if now >= reset_at:
            current_count = 0
            reset_at = now + self.window_seconds
        current_count += 1
        store[key] = (current_count, reset_at)
        return current_count, max(int(reset_at - now), 0)
