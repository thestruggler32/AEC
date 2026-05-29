from sqlalchemy.exc import SQLAlchemyError

from app.core.cache import RedisCache
from app.core.mock_data import MOCK_STADIUMS
from app.repositories.stadium_repository import StadiumRepository
from app.schemas.stadium import StadiumResponse


class StadiumService:
    def __init__(self, repository: StadiumRepository, cache: RedisCache | None = None) -> None:
        self.repository = repository
        self.cache = cache

    async def list_stadiums(self, search: str | None = None, limit: int = 100, offset: int = 0) -> list[StadiumResponse]:
        cache_key = f"stadiums:{search or 'all'}:{limit}:{offset}"
        if self.cache:
            cached = await self.cache.get_json(cache_key)
            if cached is not None:
                return [StadiumResponse.model_validate(item) for item in cached]

        try:
            stadiums = await self.repository.list_all(search=search, limit=limit, offset=offset)
            response = [StadiumResponse.model_validate(stadium) for stadium in stadiums]
        except SQLAlchemyError:
            fallback = MOCK_STADIUMS
            if search:
                search_lower = search.lower()
                fallback = [
                    stadium
                    for stadium in MOCK_STADIUMS
                    if search_lower in stadium["name"].lower()
                    or search_lower in stadium["city"].lower()
                    or search_lower in stadium["pitch_type"].lower()
                ]
            response = [StadiumResponse.model_validate(stadium) for stadium in fallback[offset : offset + limit]]

        if self.cache:
            await self.cache.set_json(cache_key, [item.model_dump() for item in response], ttl_seconds=300)
        return response
