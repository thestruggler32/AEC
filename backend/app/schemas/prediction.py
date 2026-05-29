from typing import Literal

from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):
    venue: str = Field(min_length=2, max_length=255)
    temperature: float = Field(ge=-10, le=55)
    humidity: float = Field(ge=0, le=100)
    grass_coverage: float = Field(ge=0, le=100)
    pitch_hardness: float = Field(ge=0, le=10)
    match_type: Literal["T20", "ODI", "TEST"]
    team_history_rating: float = Field(ge=0, le=100)
    toss_decision: Literal["Bat", "Bowl"]
    boundary_dimension: float = Field(ge=40, le=120)
    weather_conditions: str = Field(min_length=2, max_length=120)
    avg_first_innings_score: float = Field(ge=50, le=500)


class FactorPrediction(BaseModel):
    prediction: int
    probability: float
    label: str


class PitchPredictionResponse(BaseModel):
    dominant_traits: list[str]
    factors: dict[str, FactorPrediction]
    surface_summary: str


class ScorePredictionResponse(BaseModel):
    projected_score: int
    par_score_range: tuple[int, int]
    confidence: float
    explanation: str
