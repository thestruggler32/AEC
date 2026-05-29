from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.stadium import Stadium


class StadiumRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get_by_id(self, stadium_id: int) -> Stadium | None:
        result = await self.session.execute(select(Stadium).where(Stadium.id == stadium_id))
        return result.scalar_one_or_none()

    async def list_all(self, search: str | None = None, limit: int = 100, offset: int = 0) -> list[Stadium]:
        statement = select(Stadium)
        if search:
            pattern = f"%{search}%"
            statement = statement.where(
                or_(
                    Stadium.name.ilike(pattern),
                    Stadium.city.ilike(pattern),
                    Stadium.pitch_type.ilike(pattern),
                )
            )
        statement = statement.order_by(Stadium.name.asc()).offset(offset).limit(limit)
        result = await self.session.execute(statement)
        return list(result.scalars().all())
