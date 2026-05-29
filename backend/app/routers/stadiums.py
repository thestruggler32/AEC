from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.core.config import get_settings
from app.schemas.stadium import StadiumResponse
from app.services.stadium_service import StadiumService
from app.utils.dependencies import get_stadium_service


settings = get_settings()
router = APIRouter(prefix=settings.api_v1_prefix, tags=["Stadium Service"])


@router.get("/stadiums", response_model=list[StadiumResponse])
async def list_stadiums(
    service: Annotated[StadiumService, Depends(get_stadium_service)],
    search: str | None = Query(default=None, min_length=1, max_length=100),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
) -> list[StadiumResponse]:
    return await service.list_stadiums(search=search, limit=limit, offset=offset)
