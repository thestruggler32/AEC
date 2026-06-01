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


@router.get("/analytics/ml-metrics")
async def get_ml_metrics(
    service: Annotated[AnalyticsService, Depends(get_analytics_service)],
):
    return await service.get_ml_metrics()


@router.get("/analytics/live-match")
async def get_live_match(
    service: Annotated[AnalyticsService, Depends(get_analytics_service)],
    ball_index: int = 0,
):
    return await service.get_live_match_state(ball_index)
