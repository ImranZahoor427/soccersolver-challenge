"""FastAPI application factory and entrypoint."""
from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.deps import get_repository
from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.exceptions import DomainError, domain_error_handler
from app.core.logging import configure_logging, get_logger


def create_app() -> FastAPI:
    settings = get_settings()
    configure_logging(settings.log_level)
    logger = get_logger("app")

    @asynccontextmanager
    async def lifespan(_: FastAPI):
        get_repository(settings)  # eagerly load the dataset so problems surface at boot
        logger.info("%s v%s ready", settings.project_name, settings.version)
        yield

    app = FastAPI(
        title=settings.project_name,
        version=settings.version,
        lifespan=lifespan,
        openapi_url=f"{settings.api_v1_prefix}/openapi.json",
        docs_url="/docs",
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.add_exception_handler(DomainError, domain_error_handler)
    app.include_router(api_router, prefix=settings.api_v1_prefix)
    return app


app = create_app()
