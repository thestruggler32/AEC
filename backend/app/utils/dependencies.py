from typing import Annotated

from fastapi import Depends, Request
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.cache import RedisCache
from app.core.config import get_settings
from app.core.database import get_db_session
from app.core.exceptions import AuthenticationError, AuthorizationError
from app.core.security import decode_access_token
from app.models.user import User, UserRole
from app.repositories.analytics_repository import AnalyticsRepository
from app.repositories.match_repository import MatchRepository
from app.repositories.stadium_repository import StadiumRepository
from app.repositories.team_repository import TeamRepository
from app.repositories.user_repository import UserRepository
from app.services.admin_service import AdminService
from app.services.analytics_service import AnalyticsService
from app.services.auth_service import AuthService
from app.services.match_service import MatchService
from app.services.ml_inference_service import MLInferenceService
from app.services.prediction_service import PredictionService
from app.services.stadium_service import StadiumService
from app.services.strategy_service import StrategyService
from app.services.team_service import TeamService
from app.services.weather_service import WeatherService


settings = get_settings()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.api_v1_prefix}/auth/login")
SessionDep = Annotated[AsyncSession, Depends(get_db_session)]


async def get_cache(request: Request) -> RedisCache | None:
    return getattr(request.app.state, "cache", None)


async def get_auth_service(session: SessionDep) -> AuthService:
    return AuthService(session)


async def get_prediction_service() -> PredictionService:
    return PredictionService(MLInferenceService())


async def get_strategy_service(session: SessionDep, cache: Annotated[RedisCache | None, Depends(get_cache)]) -> StrategyService:
    prediction_service = PredictionService(MLInferenceService())
    weather_service = WeatherService(StadiumRepository(session), cache)
    return StrategyService(
        team_repository=TeamRepository(session),
        stadium_repository=StadiumRepository(session),
        match_repository=MatchRepository(session),
        prediction_service=prediction_service,
        weather_service=weather_service,
    )


async def get_stadium_service(session: SessionDep, cache: Annotated[RedisCache | None, Depends(get_cache)]) -> StadiumService:
    return StadiumService(StadiumRepository(session), cache)


async def get_weather_service(session: SessionDep, cache: Annotated[RedisCache | None, Depends(get_cache)]) -> WeatherService:
    return WeatherService(StadiumRepository(session), cache)


async def get_analytics_service(session: SessionDep, cache: Annotated[RedisCache | None, Depends(get_cache)]) -> AnalyticsService:
    return AnalyticsService(AnalyticsRepository(session), cache)


async def get_team_service(session: SessionDep, cache: Annotated[RedisCache | None, Depends(get_cache)]) -> TeamService:
    return TeamService(TeamRepository(session), cache)


async def get_match_service(session: SessionDep) -> MatchService:
    return MatchService(MatchRepository(session))


async def get_admin_service(session: SessionDep) -> AdminService:
    return AdminService(UserRepository(session))


async def get_current_user(
    session: SessionDep,
    token: Annotated[str, Depends(oauth2_scheme)],
) -> User:
    payload = decode_access_token(token)
    email = payload.get("sub")
    if not email:
        raise AuthenticationError("Authentication token is missing the subject.")

    user = await UserRepository(session).get_by_email(email)
    if user is None:
        raise AuthenticationError("User account was not found.")
    if not user.is_active:
        raise AuthenticationError("User account is inactive.")
    return user


async def get_current_admin(user: Annotated[User, Depends(get_current_user)]) -> User:
    if user.role != UserRole.ADMIN:
        raise AuthorizationError("Administrator access is required for this resource.")
    return user
