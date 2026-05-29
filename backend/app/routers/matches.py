from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.core.config import get_settings
from app.schemas.match import MatchResponse
from app.services.match_service import MatchService
from app.utils.dependencies import get_match_service


settings = get_settings()
router = APIRouter(prefix=settings.api_v1_prefix, tags=["Matches"])


@router.get("/matches", response_model=list[MatchResponse])
async def list_matches(
    service: Annotated[MatchService, Depends(get_match_service)],
    status: str | None = Query(default=None, min_length=3, max_length=24),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
) -> list[MatchResponse]:
    return await service.list_matches(status=status, limit=limit, offset=offset)
