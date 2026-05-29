from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.core.config import get_settings
from app.schemas.team import TeamResponse
from app.services.team_service import TeamService
from app.utils.dependencies import get_team_service


settings = get_settings()
router = APIRouter(prefix=settings.api_v1_prefix, tags=["Teams"])


@router.get("/teams", response_model=list[TeamResponse])
async def list_teams(
    service: Annotated[TeamService, Depends(get_team_service)],
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
) -> list[TeamResponse]:
    return await service.list_teams(limit=limit, offset=offset)
