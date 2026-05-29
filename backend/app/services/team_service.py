from sqlalchemy.exc import SQLAlchemyError

from app.core.mock_data import MOCK_TEAMS
from app.core.cache import RedisCache
from app.repositories.team_repository import TeamRepository
from app.schemas.team import TeamResponse


class TeamService:
    def __init__(self, repository: TeamRepository, cache: RedisCache | None = None) -> None:
        self.repository = repository
        self.cache = cache

    async def list_teams(self, limit: int = 100, offset: int = 0) -> list[TeamResponse]:
        cache_key = f"teams:{limit}:{offset}"
        if self.cache:
            cached = await self.cache.get_json(cache_key)
            if cached is not None:
                return [TeamResponse.model_validate(item) for item in cached]

        try:
            teams = await self.repository.list_all(limit=limit, offset=offset)
            response = [TeamResponse.model_validate(team) for team in teams]
        except SQLAlchemyError:
            response = [TeamResponse.model_validate(team) for team in MOCK_TEAMS[offset : offset + limit]]
        if self.cache:
            await self.cache.set_json(cache_key, [item.model_dump() for item in response], ttl_seconds=300)
        return response
