import json
from datetime import date, datetime
from typing import Any

from redis.asyncio import Redis, from_url


def _default_serializer(value: Any) -> str:
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    raise TypeError(f"Object of type {type(value)!r} is not JSON serializable")


class RedisCache:
    def __init__(self, redis_url: str) -> None:
        self.redis_url = redis_url
        self._client: Redis | None = None

    @property
    def available(self) -> bool:
        return self._client is not None

    async def connect(self) -> None:
        self._client = from_url(self.redis_url, decode_responses=True)
        await self._client.ping()

    async def disconnect(self) -> None:
        if self._client is not None:
            await self._client.aclose()
            self._client = None

    async def get_json(self, key: str) -> Any | None:
        if self._client is None:
            return None
        value = await self._client.get(key)
        return None if value is None else json.loads(value)

    async def set_json(self, key: str, value: Any, ttl_seconds: int = 300) -> None:
        if self._client is None:
            return
        payload = json.dumps(value, default=_default_serializer)
        await self._client.set(key, payload, ex=ttl_seconds)

    async def increment(self, key: str, ttl_seconds: int) -> tuple[int, int]:
        if self._client is None:
            return 0, ttl_seconds
        count = await self._client.incr(key)
        if count == 1:
            await self._client.expire(key, ttl_seconds)
        ttl = await self._client.ttl(key)
        return int(count), max(int(ttl), 0)
