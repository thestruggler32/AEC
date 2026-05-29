from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User, UserRole


class UserRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get_by_email(self, email: str) -> User | None:
        result = await self.session.execute(select(User).where(User.email == email))
        return result.scalar_one_or_none()

    async def create(self, user: User) -> User:
        self.session.add(user)
        await self.session.flush()
        await self.session.refresh(user)
        return user

    async def list_users(self, limit: int = 100, offset: int = 0) -> list[User]:
        result = await self.session.execute(select(User).offset(offset).limit(limit).order_by(User.id.desc()))
        return list(result.scalars().all())

    async def fetch_admin_metrics(self) -> dict[str, int]:
        total_users = await self.session.scalar(select(func.count(User.id))) or 0
        active_users = await self.session.scalar(select(func.count(User.id)).where(User.is_active.is_(True))) or 0
        admin_count = await self.session.scalar(select(func.count(User.id)).where(User.role == UserRole.ADMIN)) or 0
        analyst_count = await self.session.scalar(select(func.count(User.id)).where(User.role == UserRole.ANALYST)) or 0
        registered_today = await self.session.scalar(
            select(func.count(User.id)).where(func.date(User.created_at) == func.current_date())
        ) or 0
        return {
            "user_count": int(total_users),
            "active_user_count": int(active_users),
            "admin_count": int(admin_count),
            "analyst_count": int(analyst_count),
            "registered_today": int(registered_today),
        }
