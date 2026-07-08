"""Domain-level exceptions and their HTTP translations."""
from __future__ import annotations

from fastapi import Request, status
from fastapi.responses import JSONResponse


class DomainError(Exception):
    """Base class for expected, business-level failures."""

    status_code: int = status.HTTP_400_BAD_REQUEST
    message: str = "An unexpected error occurred."

    def __init__(self, message: str | None = None) -> None:
        super().__init__(message or self.message)
        if message:
            self.message = message


class PlayerNotFoundError(DomainError):
    status_code = status.HTTP_404_NOT_FOUND
    message = "Player not found."


class InvalidProfileError(DomainError):
    status_code = status.HTTP_422_UNPROCESSABLE_ENTITY
    message = "The scouting profile is invalid."


async def domain_error_handler(_: Request, exc: DomainError) -> JSONResponse:
    """Render domain errors as structured JSON with a meaningful status code."""
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.message, "type": exc.__class__.__name__},
    )
