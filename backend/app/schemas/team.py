from datetime import datetime

from app.schemas.common import ORMBaseSchema


class TeamResponse(ORMBaseSchema):
    id: int
    name: str
    short_name: str
    ranking: int
    form_index: float
    home_ground: str | None
    created_at: datetime
    updated_at: datetime
