from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.config import get_settings
from app.schemas.strategy import StrategyRequest, StrategyResponse
from app.services.strategy_service import StrategyService
from app.utils.dependencies import get_strategy_service


settings = get_settings()
router = APIRouter(prefix=f"{settings.api_v1_prefix}/strategy", tags=["Real-Time Strategy Engine"])


@router.post("/recommendations", response_model=StrategyResponse)
async def get_strategy_recommendations(
    payload: StrategyRequest,
    service: Annotated[StrategyService, Depends(get_strategy_service)],
) -> StrategyResponse:
    return await service.generate_recommendations(payload)
