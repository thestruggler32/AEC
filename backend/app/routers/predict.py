from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.config import get_settings
from app.schemas.prediction import PitchPredictionResponse, PredictionRequest, ScorePredictionResponse
from app.services.prediction_service import PredictionService
from app.utils.dependencies import get_current_user, get_prediction_service


settings = get_settings()
router = APIRouter(prefix=f"{settings.api_v1_prefix}/predict", tags=["Match Prediction"])


@router.post("/pitch", response_model=PitchPredictionResponse, dependencies=[Depends(get_current_user)])
async def predict_pitch(
    payload: PredictionRequest,
    service: Annotated[PredictionService, Depends(get_prediction_service)],
) -> PitchPredictionResponse:
    return await service.predict_pitch(payload)


@router.post("/score", response_model=ScorePredictionResponse, dependencies=[Depends(get_current_user)])
async def predict_score(
    payload: PredictionRequest,
    service: Annotated[PredictionService, Depends(get_prediction_service)],
) -> ScorePredictionResponse:
    return await service.predict_score(payload)
