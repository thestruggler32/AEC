from datetime import date
from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.prediction import PitchPredictionResponse, ScorePredictionResponse
from app.schemas.weather import WeatherResponse


class StrategyRequest(BaseModel):
    home_team_id: int = Field(ge=1)
    away_team_id: int = Field(ge=1)
    stadium_id: int = Field(ge=1)
    toss_winner_team_id: int = Field(ge=1)
    toss_decision: Literal["Bat", "Bowl"]
    match_type: Literal["T20", "ODI", "TEST"] = "T20"
    target_date: date | None = None

    temperature: float | None = Field(default=None, ge=-10, le=55)
    humidity: float | None = Field(default=None, ge=0, le=100)
    grass_coverage: float | None = Field(default=None, ge=0, le=100)
    pitch_hardness: float | None = Field(default=None, ge=0, le=10)
    boundary_dimension: float | None = Field(default=None, ge=40, le=120)
    weather_conditions: str | None = Field(default=None, min_length=2, max_length=120)
    avg_first_innings_score: float | None = Field(default=None, ge=50, le=500)


class StrategyCardMetric(BaseModel):
    label: str
    value: str


class StrategyRecommendationCard(BaseModel):
    title: str
    headline: str
    recommendation: str
    emphasis: Literal["positive", "warning", "neutral", "info"]
    confidence: float
    metrics: list[StrategyCardMetric]


class TacticalInsight(BaseModel):
    title: str
    detail: str
    category: Literal["innings", "bowling", "powerplay", "death", "dew", "venue"]


class RiskAnalysisItem(BaseModel):
    title: str
    severity: Literal["low", "medium", "high"]
    detail: str
    mitigation: str


class ExplainabilityFactor(BaseModel):
    factor: str
    impact: Literal["positive", "negative", "neutral"]
    evidence: str
    influence_score: float


class BowlingComposition(BaseModel):
    pace_percentage: int
    spin_percentage: int
    ideal_combination: str


class TeamContext(BaseModel):
    id: int
    name: str
    short_name: str
    ranking: int
    form_index: float
    venue_history_note: str


class VenueContext(BaseModel):
    stadium_id: int
    stadium_name: str
    city: str
    historical_average_score: float
    batting_first_bias: float
    pace_bias: float
    spin_bias: float


class StrategyResponse(BaseModel):
    confidence_score: float
    recommended_innings: Literal["bat_first", "bowl_first"]
    toss_strategy: str
    ideal_bowling_composition: BowlingComposition
    powerplay_strategy: str
    death_overs_strategy: str
    dew_handling_tactics: str
    tactical_insights: list[TacticalInsight]
    risk_analysis: list[RiskAnalysisItem]
    recommendation_cards: list[StrategyRecommendationCard]
    explainability: list[ExplainabilityFactor]
    home_team: TeamContext
    away_team: TeamContext
    venue: VenueContext
    weather: WeatherResponse
    pitch_prediction: PitchPredictionResponse
    score_prediction: ScorePredictionResponse
