from datetime import datetime, timezone

from app.repositories.user_repository import UserRepository
from app.schemas.admin import AdminOverviewResponse, AdminUserResponse


class AdminService:
    def __init__(self, repository: UserRepository) -> None:
        self.repository = repository

    async def get_overview(self) -> AdminOverviewResponse:
        metrics = await self.repository.fetch_admin_metrics()
        return AdminOverviewResponse(
            generated_at=datetime.now(timezone.utc),
            **metrics,
        )

    async def list_users(self, limit: int = 100, offset: int = 0) -> list[AdminUserResponse]:
        users = await self.repository.list_users(limit=limit, offset=offset)
        return [
            AdminUserResponse(
                id=user.id,
                email=user.email,
                full_name=user.full_name,
                role=user.role,
                is_active=user.is_active,
                created_at=user.created_at,
            )
            for user in users
        ]
