import logging
from http import HTTPStatus
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError


logger = logging.getLogger(__name__)


class AppException(Exception):
    status_code = HTTPStatus.BAD_REQUEST
    error_code = "application_error"

    def __init__(self, message: str, details: dict[str, Any] | None = None) -> None:
        super().__init__(message)
        self.message = message
        self.details = details or {}


class NotFoundError(AppException):
    status_code = HTTPStatus.NOT_FOUND
    error_code = "resource_not_found"


class ConflictError(AppException):
    status_code = HTTPStatus.CONFLICT
    error_code = "resource_conflict"


class AuthenticationError(AppException):
    status_code = HTTPStatus.UNAUTHORIZED
    error_code = "authentication_failed"


class AuthorizationError(AppException):
    status_code = HTTPStatus.FORBIDDEN
    error_code = "authorization_failed"


class ProcessingError(AppException):
    status_code = HTTPStatus.INTERNAL_SERVER_ERROR
    error_code = "processing_error"


def _payload(request: Request, error_code: str, message: str, details: Any = None) -> dict[str, Any]:
    return {
        "error": error_code,
        "message": message,
        "details": details or {},
        "request_id": getattr(request.state, "request_id", None),
    }


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppException)
    async def handle_application_exception(request: Request, exc: AppException) -> JSONResponse:
        return JSONResponse(
            status_code=int(exc.status_code),
            content=_payload(request, exc.error_code, exc.message, exc.details),
        )

    @app.exception_handler(RequestValidationError)
    async def handle_validation_exception(request: Request, exc: RequestValidationError) -> JSONResponse:
        return JSONResponse(
            status_code=HTTPStatus.UNPROCESSABLE_ENTITY,
            content=_payload(
                request,
                "validation_error",
                "One or more validation errors occurred.",
                {"errors": exc.errors()},
            ),
        )

    @app.exception_handler(SQLAlchemyError)
    async def handle_database_exception(request: Request, exc: SQLAlchemyError) -> JSONResponse:
        logger.exception("Database error while handling request: %s", exc)
        return JSONResponse(
            status_code=HTTPStatus.INTERNAL_SERVER_ERROR,
            content=_payload(request, "database_error", "A database error occurred."),
        )

    @app.exception_handler(Exception)
    async def handle_unexpected_exception(request: Request, exc: Exception) -> JSONResponse:
        logger.exception("Unhandled exception while processing request: %s", exc)
        return JSONResponse(
            status_code=HTTPStatus.INTERNAL_SERVER_ERROR,
            content=_payload(request, "internal_server_error", "An unexpected error occurred."),
        )
