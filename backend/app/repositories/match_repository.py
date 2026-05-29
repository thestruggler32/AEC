from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.match import Match


class MatchRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def list_by_stadium(self, stadium_id: int) -> list[Match]:
        result = await self.session.execute(
            select(Match)
            .options(
                selectinload(Match.home_team),
                selectinload(Match.away_team),
                selectinload(Match.stadium),
            )
            .where(Match.stadium_id == stadium_id)
            .order_by(Match.scheduled_at.desc())
        )
        return list(result.scalars().all())

    async def list_all(self, status: str | None = None, limit: int = 100, offset: int = 0) -> list[Match]:
        statement = (
            select(Match)
            .options(
                selectinload(Match.home_team),
                selectinload(Match.away_team),
                selectinload(Match.stadium),
            )
            .order_by(Match.scheduled_at.asc())
            .offset(offset)
            .limit(limit)
        )
        if status:
            statement = statement.where(Match.status == status)
        result = await self.session.execute(statement)
        return list(result.scalars().all())
