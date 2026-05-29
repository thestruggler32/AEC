from sqlalchemy.exc import SQLAlchemyError

from app.core.mock_data import MOCK_MATCHES
from app.repositories.match_repository import MatchRepository
from app.schemas.match import MatchResponse


class MatchService:
    def __init__(self, repository: MatchRepository) -> None:
        self.repository = repository

    async def list_matches(self, status: str | None = None, limit: int = 100, offset: int = 0) -> list[MatchResponse]:
        try:
            matches = await self.repository.list_all(status=status, limit=limit, offset=offset)
            return [
                MatchResponse(
                    id=match.id,
                    match_type=match.match_type,
                    status=match.status,
                    scheduled_at=match.scheduled_at,
                    predicted_score=match.predicted_score,
                    weather_summary=match.weather_summary,
                    home_team=match.home_team.name,
                    away_team=match.away_team.name,
                    stadium=match.stadium.name,
                )
                for match in matches
            ]
        except SQLAlchemyError:
            fallback = MOCK_MATCHES
            if status:
                fallback = [match for match in fallback if match["status"] == status]
            return [
                MatchResponse(
                    id=match["id"],
                    match_type=match["match_type"],
                    status=match["status"],
                    scheduled_at=match["scheduled_at"],
                    predicted_score=match["predicted_score"],
                    weather_summary=match["weather_summary"],
                    home_team=match["home_team"],
                    away_team=match["away_team"],
                    stadium=match["stadium"],
                )
                for match in fallback[offset : offset + limit]
            ]
        
