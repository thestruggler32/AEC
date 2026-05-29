from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.core.config import get_settings
from app.schemas.admin import AdminOverviewResponse, AdminUserResponse
from app.services.admin_service import AdminService
from app.utils.dependencies import get_admin_service, get_current_admin


settings = get_settings()
router = APIRouter(prefix=f"{settings.api_v1_prefix}/admin", tags=["Admin"], dependencies=[Depends(get_current_admin)])


@router.get("/overview", response_model=AdminOverviewResponse)
async def get_admin_overview(
    service: Annotated[AdminService, Depends(get_admin_service)],
) -> AdminOverviewResponse:
    return await service.get_overview()


@router.get("/users", response_model=list[AdminUserResponse])
async def list_users(
    service: Annotated[AdminService, Depends(get_admin_service)],
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
) -> list[AdminUserResponse]:
    return await service.list_users(limit=limit, offset=offset)
