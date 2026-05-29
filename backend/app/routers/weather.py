from datetime import date
from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.core.config import get_settings
from app.schemas.weather import WeatherResponse
from app.services.weather_service import WeatherService
from app.utils.dependencies import get_weather_service


settings = get_settings()
router = APIRouter(prefix=settings.api_v1_prefix, tags=["Weather Service"])


@router.get("/weather", response_model=WeatherResponse)
async def get_weather(
    service: Annotated[WeatherService, Depends(get_weather_service)],
    for_date: date | None = Query(default=None),
    stadium_id: int | None = Query(default=None, ge=1),
    city: str | None = Query(default=None, min_length=2, max_length=100),
) -> WeatherResponse:
    return await service.get_weather(target_date=for_date or date.today(), stadium_id=stadium_id, city=city)
