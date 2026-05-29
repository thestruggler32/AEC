from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.match import Match
from app.models.stadium import Stadium
from app.models.team import Team
from app.models.user import User


class AnalyticsRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def fetch_summary(self) -> dict[str, object]:
        total_matches = await self.session.scalar(select(func.count(Match.id))) or 0
        upcoming_matches = await self.session.scalar(select(func.count(Match.id)).where(Match.status == "scheduled")) or 0
        total_teams = await self.session.scalar(select(func.count(Team.id))) or 0
        total_stadiums = await self.session.scalar(select(func.count(Stadium.id))) or 0
        total_users = await self.session.scalar(select(func.count(User.id))) or 0
        average_team_form = await self.session.scalar(select(func.avg(Team.form_index))) or 0
        average_predicted_score = await self.session.scalar(select(func.avg(Match.predicted_score))) or 0

        breakdown_result = await self.session.execute(
            select(Match.status, func.count(Match.id)).group_by(Match.status)
        )
        status_breakdown = {status: int(count) for status, count in breakdown_result.all()}

        return {
            "total_matches": int(total_matches),
            "upcoming_matches": int(upcoming_matches),
            "total_teams": int(total_teams),
            "total_stadiums": int(total_stadiums),
            "total_users": int(total_users),
            "average_team_form": round(float(average_team_form), 2),
            "average_predicted_score": round(float(average_predicted_score), 2),
            "status_breakdown": status_breakdown,
        }
