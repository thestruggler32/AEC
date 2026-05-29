from datetime import datetime

from pydantic import BaseModel, EmailStr

from app.models.user import UserRole


class AdminUserResponse(BaseModel):
    id: int
    email: EmailStr
    full_name: str
    role: UserRole
    is_active: bool
    created_at: datetime


class AdminOverviewResponse(BaseModel):
    generated_at: datetime
    user_count: int
    active_user_count: int
    admin_count: int
    analyst_count: int
    registered_today: int
