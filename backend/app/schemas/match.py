from datetime import datetime

from pydantic import BaseModel


class MatchResponse(BaseModel):
    id: int
    match_type: str
    status: str
    scheduled_at: datetime
    predicted_score: float | None
    weather_summary: str | None
    home_team: str
    away_team: str
    stadium: str
