from datetime import datetime

from app.schemas.common import ORMBaseSchema


class StadiumResponse(ORMBaseSchema):
    id: int
    name: str
    city: str
    country: str
    capacity: int
    pitch_type: str
    boundary_size_m: float
    weather_profile: str
    latitude: float | None
    longitude: float | None
    created_at: datetime
    updated_at: datetime
