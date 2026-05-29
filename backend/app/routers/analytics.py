from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.config import get_settings
from app.schemas.analytics import AnalyticsResponse
from app.services.analytics_service import AnalyticsService
from app.utils.dependencies import get_analytics_service


settings = get_settings()
router = APIRouter(prefix=settings.api_v1_prefix, tags=["Analytics"])


@router.get("/analytics", response_model=AnalyticsResponse)
async def get_analytics(
    service: Annotated[AnalyticsService, Depends(get_analytics_service)],
) -> AnalyticsResponse:
    return await service.get_summary()
