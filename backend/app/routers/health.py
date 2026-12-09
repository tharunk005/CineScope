from fastapi import APIRouter, Response, status

from app.core.config import get_settings
from app.database.session import check_database

router = APIRouter(tags=["health"])


@router.get("/health")
async def health() -> dict[str, object]:
    settings = get_settings()
    return {
        "status": "ok",
        "service": settings.app_name,
        "environment": settings.environment,
        "tmdb_configured": settings.tmdb_configured,
    }


@router.get("/health/ready")
async def readiness(response: Response) -> dict[str, object]:
    database_ok = await check_database()
    if not database_ok:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE

    return {
        "status": "ok" if database_ok else "degraded",
        "checks": {"database": "ok" if database_ok else "unavailable"},
    }
