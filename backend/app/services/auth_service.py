from datetime import timedelta

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.exceptions import AuthenticationError, ConflictError
from app.core.security import create_access_token, hash_password, verify_password
from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.auth import LoginRequest, RegisterRequest


class AuthService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.repository = UserRepository(session)
        self.settings = get_settings()

    async def register(self, payload: RegisterRequest) -> User:
        existing_user = await self.repository.get_by_email(payload.email)
        if existing_user:
            raise ConflictError("An account with this email already exists.")

        user = User(
            email=payload.email,
            full_name=payload.full_name,
            password_hash=hash_password(payload.password),
        )
        await self.repository.create(user)
        await self.session.commit()
        await self.session.refresh(user)
        return user

    async def login(self, payload: LoginRequest) -> tuple[str, User]:
        user = await self.repository.get_by_email(payload.email)
        if user is None or not verify_password(payload.password, user.password_hash):
            raise AuthenticationError("Invalid email or password.")
        if not user.is_active:
            raise AuthenticationError("This account is inactive.")

        token = create_access_token(
            subject=user.email,
            role=user.role.value,
            expires_delta=timedelta(minutes=self.settings.access_token_expire_minutes),
        )
        return token, user
