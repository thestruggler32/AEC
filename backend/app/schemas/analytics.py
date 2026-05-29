from datetime import datetime

from pydantic import BaseModel


class AnalyticsResponse(BaseModel):
    generated_at: datetime
    total_matches: int
    upcoming_matches: int
    total_teams: int
    total_stadiums: int
    total_users: int
    average_team_form: float
    average_predicted_score: float
    status_breakdown: dict[str, int]
    prediction_targets: list[str]
