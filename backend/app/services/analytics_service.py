from datetime import datetime, timezone

from sqlalchemy.exc import SQLAlchemyError

from app.core.cache import RedisCache
from app.core.mock_data import MOCK_MATCHES, MOCK_STADIUMS, MOCK_TEAMS
from app.repositories.analytics_repository import AnalyticsRepository
from app.schemas.analytics import AnalyticsResponse


class AnalyticsService:
    def __init__(self, repository: AnalyticsRepository, cache: RedisCache | None = None) -> None:
        self.repository = repository
        self.cache = cache

    async def get_summary(self) -> AnalyticsResponse:
        cache_key = "analytics:summary"
        if self.cache:
            cached = await self.cache.get_json(cache_key)
            if cached is not None:
                return AnalyticsResponse.model_validate(cached)

        try:
            metrics = await self.repository.fetch_summary()
        except SQLAlchemyError:
            metrics = {
                "total_matches": len(MOCK_MATCHES),
                "upcoming_matches": len([match for match in MOCK_MATCHES if match["status"] == "scheduled"]),
                "total_teams": len(MOCK_TEAMS),
                "total_stadiums": len(MOCK_STADIUMS),
                "total_users": 0,
                "average_team_form": round(sum(team["form_index"] for team in MOCK_TEAMS) / len(MOCK_TEAMS), 2),
                "average_predicted_score": round(
                    sum(match["predicted_score"] for match in MOCK_MATCHES if match["predicted_score"]) / len(MOCK_MATCHES),
                    2,
                ),
                "status_breakdown": {"scheduled": len(MOCK_MATCHES)},
            }
        response = AnalyticsResponse(
            generated_at=datetime.now(timezone.utc),
            prediction_targets=[
                "batting_friendly",
                "spin_friendly",
                "pace_friendly",
                "dew_impact",
                "toss_advantage",
            ],
            **metrics,
        )
        if self.cache:
            await self.cache.set_json(cache_key, response.model_dump(), ttl_seconds=300)
        return response
