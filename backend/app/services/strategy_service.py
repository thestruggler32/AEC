from datetime import date

from sqlalchemy.exc import SQLAlchemyError

from app.core.mock_data import MOCK_MATCHES, get_mock_stadium, get_mock_team
from app.core.exceptions import NotFoundError
from app.models.match import Match
from app.repositories.match_repository import MatchRepository
from app.repositories.stadium_repository import StadiumRepository
from app.repositories.team_repository import TeamRepository
from app.schemas.prediction import PredictionRequest
from app.schemas.strategy import (
    BowlingComposition,
    ExplainabilityFactor,
    RiskAnalysisItem,
    StrategyCardMetric,
    StrategyRecommendationCard,
    StrategyRequest,
    StrategyResponse,
    TacticalInsight,
    TeamContext,
    VenueContext,
)
from app.services.prediction_service import PredictionService
from app.services.weather_service import WeatherService


class StrategyService:
    def __init__(
        self,
        team_repository: TeamRepository,
        stadium_repository: StadiumRepository,
        match_repository: MatchRepository,
        prediction_service: PredictionService,
        weather_service: WeatherService,
    ) -> None:
        self.team_repository = team_repository
        self.stadium_repository = stadium_repository
        self.match_repository = match_repository
        self.prediction_service = prediction_service
        self.weather_service = weather_service

    async def generate_recommendations(self, payload: StrategyRequest) -> StrategyResponse:
        home_team = await self._get_team(payload.home_team_id)
        away_team = await self._get_team(payload.away_team_id)
        stadium = await self._get_stadium(payload.stadium_id)
        venue_matches = await self._get_venue_matches(payload.stadium_id)
        weather = await self.weather_service.get_weather(
            target_date=payload.target_date or date.today(),
            stadium_id=payload.stadium_id,
        )

        derived_request = self._build_prediction_request(payload, home_team, away_team, stadium, weather, venue_matches)
        pitch_prediction = await self.prediction_service.predict_pitch(derived_request)
        score_prediction = await self.prediction_service.predict_score(derived_request)

        factors = pitch_prediction.factors
        batting_prob = factors["batting_friendly"].probability
        spin_prob = factors["spin_friendly"].probability
        pace_prob = factors["pace_friendly"].probability
        dew_prob = factors["dew_impact"].probability
        toss_prob = factors["toss_advantage"].probability

        bat_first_score = (
            0.47
            + (batting_prob - 0.5) * 0.35
            + max((home_team["form_index"] - away_team["form_index"]) / 100, 0) * 0.1
            + (0.05 if (payload.avg_first_innings_score or 0) > 180 else 0)
            - max((dew_prob - 0.55), 0) * 0.25
        )
        bowl_first_score = (
            0.45
            + max((dew_prob - 0.5), 0) * 0.4
            + max((weather.humidity_pct - 68) / 100, 0) * 0.18
            + max((weather.rain_probability_pct - 30) / 100, 0) * 0.12
            + (0.05 if payload.toss_decision == "Bowl" else 0)
        )
        recommended_innings = "bat_first" if bat_first_score >= bowl_first_score else "bowl_first"
        innings_text = "Bat first and control scoreboard pressure." if recommended_innings == "bat_first" else "Bowl first and optimize the chase."

        pace_percentage = round(min(max(42 + (pace_prob - spin_prob) * 55 + (derived_request.grass_coverage - 12) * 0.5, 25), 75))
        spin_percentage = 100 - pace_percentage
        bowling_mix = BowlingComposition(
            pace_percentage=pace_percentage,
            spin_percentage=spin_percentage,
            ideal_combination=f"Open with {pace_percentage}% pace workload, then pivot to {spin_percentage}% spin through overs 7-15.",
        )

        powerplay_strategy = self._build_powerplay_strategy(
            recommended_innings,
            batting_prob,
            pace_percentage,
            derived_request,
        )
        death_overs_strategy = self._build_death_strategy(dew_prob, score_prediction.projected_score, recommended_innings)
        dew_handling_tactics = self._build_dew_tactics(dew_prob, weather.humidity_pct, payload.toss_decision)

        confidence_score = round(
            min(
                0.96,
                0.58
                + abs(batting_prob - 0.5) * 0.18
                + abs(pace_prob - spin_prob) * 0.12
                + max(len(venue_matches), 1) * 0.02,
            ),
            2,
        )

        venue_context = self._build_venue_context(stadium, venue_matches, pace_percentage, spin_percentage, derived_request.avg_first_innings_score)
        home_context = self._build_team_context(home_team, stadium["name"], venue_matches)
        away_context = self._build_team_context(away_team, stadium["name"], venue_matches)

        tactical_insights = [
            TacticalInsight(
                title="Innings call",
                detail=innings_text,
                category="innings",
            ),
            TacticalInsight(
                title="Bowling balance",
                detail=bowling_mix.ideal_combination,
                category="bowling",
            ),
            TacticalInsight(
                title="Powerplay plan",
                detail=powerplay_strategy,
                category="powerplay",
            ),
            TacticalInsight(
                title="Death overs plan",
                detail=death_overs_strategy,
                category="death",
            ),
            TacticalInsight(
                title="Dew management",
                detail=dew_handling_tactics,
                category="dew",
            ),
            TacticalInsight(
                title="Venue pattern",
                detail=f"{stadium['name']} projects a first-innings baseline near {derived_request.avg_first_innings_score:.0f} with {pace_percentage}% pace utility.",
                category="venue",
            ),
        ]

        risk_analysis = self._build_risks(weather.rain_probability_pct, dew_prob, toss_prob, home_team, away_team)
        explainability = [
            ExplainabilityFactor(
                factor="Pitch behavior",
                impact="positive" if batting_prob >= 0.55 else "neutral",
                evidence=pitch_prediction.surface_summary,
                influence_score=round(batting_prob, 2),
            ),
            ExplainabilityFactor(
                factor="Weather and dew",
                impact="negative" if dew_prob >= 0.6 else "neutral",
                evidence=f"Humidity {weather.humidity_pct:.0f}% with dew probability {dew_prob:.2f}.",
                influence_score=round(dew_prob, 2),
            ),
            ExplainabilityFactor(
                factor="Team strength delta",
                impact="positive" if home_team["form_index"] >= away_team["form_index"] else "negative",
                evidence=f"Form index spread {home_team['form_index']:.1f} vs {away_team['form_index']:.1f}.",
                influence_score=round(abs(home_team["form_index"] - away_team["form_index"]) / 100, 2),
            ),
            ExplainabilityFactor(
                factor="Historical venue baseline",
                impact="positive" if derived_request.avg_first_innings_score >= 175 else "neutral",
                evidence=f"Venue scoring baseline {derived_request.avg_first_innings_score:.0f} at {stadium['name']}.",
                influence_score=round(min(derived_request.avg_first_innings_score / 250, 1), 2),
            ),
        ]

        cards = [
            StrategyRecommendationCard(
                title="Toss Recommendation",
                headline="Bat first" if recommended_innings == "bat_first" else "Bowl first",
                recommendation=innings_text,
                emphasis="positive" if recommended_innings == "bat_first" else "warning",
                confidence=confidence_score,
                metrics=[
                    StrategyCardMetric(label="Projected score", value=str(score_prediction.projected_score)),
                    StrategyCardMetric(label="Dew probability", value=f"{dew_prob * 100:.0f}%"),
                ],
            ),
            StrategyRecommendationCard(
                title="Bowling Composition",
                headline=f"{pace_percentage}% pace / {spin_percentage}% spin",
                recommendation=bowling_mix.ideal_combination,
                emphasis="info",
                confidence=round(max(pace_prob, spin_prob), 2),
                metrics=[
                    StrategyCardMetric(label="Pace bias", value=f"{pace_prob * 100:.0f}%"),
                    StrategyCardMetric(label="Spin bias", value=f"{spin_prob * 100:.0f}%"),
                ],
            ),
            StrategyRecommendationCard(
                title="Powerplay Strategy",
                headline="Front-load the leverage overs",
                recommendation=powerplay_strategy,
                emphasis="neutral",
                confidence=round((batting_prob + pace_prob) / 2, 2),
                metrics=[
                    StrategyCardMetric(label="Boundary size", value=f"{derived_request.boundary_dimension:.0f}m"),
                    StrategyCardMetric(label="Pitch hardness", value=f"{derived_request.pitch_hardness:.1f}/10"),
                ],
            ),
            StrategyRecommendationCard(
                title="Death Overs Tactics",
                headline="Plan for the late innings swing",
                recommendation=death_overs_strategy,
                emphasis="warning" if dew_prob > 0.58 else "neutral",
                confidence=round((dew_prob + toss_prob) / 2, 2),
                metrics=[
                    StrategyCardMetric(label="Late dew", value=f"{dew_prob * 100:.0f}%"),
                    StrategyCardMetric(label="Toss leverage", value=f"{toss_prob * 100:.0f}%"),
                ],
            ),
        ]

        return StrategyResponse(
            confidence_score=confidence_score,
            recommended_innings=recommended_innings,
            toss_strategy=innings_text,
            ideal_bowling_composition=bowling_mix,
            powerplay_strategy=powerplay_strategy,
            death_overs_strategy=death_overs_strategy,
            dew_handling_tactics=dew_handling_tactics,
            tactical_insights=tactical_insights,
            risk_analysis=risk_analysis,
            recommendation_cards=cards,
            explainability=explainability,
            home_team=home_context,
            away_team=away_context,
            venue=venue_context,
            weather=weather,
            pitch_prediction=pitch_prediction,
            score_prediction=score_prediction,
        )

    async def _get_team(self, team_id: int) -> dict:
        try:
            team = await self.team_repository.get_by_id(team_id)
        except SQLAlchemyError:
            team = None
        if team is not None:
            return {
                "id": team.id,
                "name": team.name,
                "short_name": team.short_name,
                "ranking": team.ranking,
                "form_index": team.form_index,
                "home_ground": team.home_ground,
            }
        mock_team = get_mock_team(team_id)
        if mock_team is None:
            raise NotFoundError("Requested team was not found.")
        return mock_team

    async def _get_stadium(self, stadium_id: int) -> dict:
        try:
            stadium = await self.stadium_repository.get_by_id(stadium_id)
        except SQLAlchemyError:
            stadium = None
        if stadium is not None:
            return {
                "id": stadium.id,
                "name": stadium.name,
                "city": stadium.city,
                "country": stadium.country,
                "capacity": stadium.capacity,
                "pitch_type": stadium.pitch_type,
                "boundary_size_m": stadium.boundary_size_m,
                "weather_profile": stadium.weather_profile,
                "latitude": stadium.latitude,
                "longitude": stadium.longitude,
            }
        mock_stadium = get_mock_stadium(stadium_id)
        if mock_stadium is None:
            raise NotFoundError("Requested stadium was not found.")
        return mock_stadium

    async def _get_venue_matches(self, stadium_id: int) -> list[dict]:
        try:
            matches = await self.match_repository.list_by_stadium(stadium_id)
            return [self._serialize_match(match) for match in matches]
        except SQLAlchemyError:
            return [match for match in MOCK_MATCHES if match["stadium_id"] == stadium_id]

    def _serialize_match(self, match: Match) -> dict:
        return {
            "id": match.id,
            "match_type": match.match_type,
            "status": match.status,
            "scheduled_at": match.scheduled_at,
            "predicted_score": match.predicted_score,
            "weather_summary": match.weather_summary,
            "stadium_id": match.stadium_id,
            "home_team_id": match.home_team_id,
            "away_team_id": match.away_team_id,
            "home_team": match.home_team.name,
            "away_team": match.away_team.name,
            "stadium": match.stadium.name,
        }

    def _build_prediction_request(
        self,
        payload: StrategyRequest,
        home_team: dict,
        away_team: dict,
        stadium: dict,
        weather,
        venue_matches: list[dict],
    ) -> PredictionRequest:
        derived_avg_score = payload.avg_first_innings_score or self._estimate_average_score(venue_matches, payload.match_type)
        grass_coverage = payload.grass_coverage if payload.grass_coverage is not None else self._estimate_grass_cover(stadium["pitch_type"])
        pitch_hardness = payload.pitch_hardness if payload.pitch_hardness is not None else self._estimate_pitch_hardness(stadium["pitch_type"])
        boundary_dimension = payload.boundary_dimension or stadium["boundary_size_m"]
        team_history_rating = round((home_team["form_index"] + away_team["form_index"]) / 2, 2)

        return PredictionRequest(
            venue=stadium["name"],
            temperature=payload.temperature if payload.temperature is not None else weather.temperature_c,
            humidity=payload.humidity if payload.humidity is not None else weather.humidity_pct,
            grass_coverage=grass_coverage,
            pitch_hardness=pitch_hardness,
            match_type=payload.match_type,
            team_history_rating=team_history_rating,
            toss_decision=payload.toss_decision,
            boundary_dimension=boundary_dimension,
            weather_conditions=payload.weather_conditions or weather.condition,
            avg_first_innings_score=derived_avg_score,
        )

    def _estimate_average_score(self, venue_matches: list[dict], match_type: str) -> float:
        known_scores = [float(match["predicted_score"]) for match in venue_matches if match.get("predicted_score")]
        if known_scores:
            return round(sum(known_scores) / len(known_scores), 1)
        defaults = {"T20": 178.0, "ODI": 287.0, "TEST": 342.0}
        return defaults.get(match_type, 180.0)

    def _estimate_grass_cover(self, pitch_type: str) -> float:
        mapping = {
            "batting-friendly": 12.0,
            "spin-friendly": 8.0,
            "high-scoring": 10.0,
            "balanced": 15.0,
        }
        return mapping.get(pitch_type, 14.0)

    def _estimate_pitch_hardness(self, pitch_type: str) -> float:
        mapping = {
            "batting-friendly": 8.2,
            "spin-friendly": 6.4,
            "high-scoring": 8.5,
            "balanced": 7.2,
        }
        return mapping.get(pitch_type, 7.0)

    def _build_powerplay_strategy(self, recommended_innings: str, batting_prob: float, pace_percentage: int, payload: PredictionRequest) -> str:
        if recommended_innings == "bat_first":
            aggression = "target 52-58 without overexposing the third seamer" if batting_prob > 0.6 else "start at 45-50 and preserve wickets for overs 8-14"
            return (
                f"If batting first, {aggression}. Use the first two overs to test square boundaries at {payload.boundary_dimension:.0f}m, "
                f"then consolidate against the first spin change."
            )
        return (
            f"If bowling first, attack with {pace_percentage}% pace in the first six overs. Keep a slip for two overs, bowl hard lengths into the splice, "
            f"and save one matchup spinner for the final over of the powerplay."
        )

    def _build_death_strategy(self, dew_prob: float, projected_score: int, recommended_innings: str) -> str:
        if recommended_innings == "bat_first":
            return (
                f"Treat overs 16-20 as a launch window toward {projected_score}+ by lining up the short side and preserving hitters for the last three overs. "
                f"Expect reduced grip after sunset if dew probability stays above {dew_prob:.0%}."
            )
        return (
            f"At the death, use cross-seam yorkers and hold one over of spin only if the ball stays dry. Keep deep square and long-off in play while defending {projected_score} or lower."
        )

    def _build_dew_tactics(self, dew_prob: float, humidity: float, toss_decision: str) -> str:
        if dew_prob >= 0.62 or humidity >= 75:
            return (
                f"Dew risk is elevated. Rotate towels aggressively, warm up a second ball management plan, and prioritize skiddy seamers in the chase. "
                f"If the toss call is {toss_decision.lower()}, revisit grip-heavy slower balls after over 14."
            )
        return "Dew impact looks manageable. Keep one spinner attacking the stumps late and use pace-off only as a surprise variation."

    def _build_team_context(self, team: dict, stadium_name: str, venue_matches: list[dict]) -> TeamContext:
        involved_matches = [
            match
            for match in venue_matches
            if match["home_team_id"] == team["id"] or match["away_team_id"] == team["id"]
        ]
        note = (
            f"{len(involved_matches)} recent venue samples at {stadium_name}; form index {team['form_index']:.1f}."
            if involved_matches
            else f"No recent venue sample at {stadium_name}; leaning on season form index {team['form_index']:.1f}."
        )
        return TeamContext(
            id=team["id"],
            name=team["name"],
            short_name=team["short_name"],
            ranking=team["ranking"],
            form_index=team["form_index"],
            venue_history_note=note,
        )

    def _build_venue_context(self, stadium: dict, venue_matches: list[dict], pace_percentage: int, spin_percentage: int, average_score: float) -> VenueContext:
        batting_first_bias = round(min(max((average_score - 170) / 40 + 0.5, 0.35), 0.78), 2)
        return VenueContext(
            stadium_id=stadium["id"],
            stadium_name=stadium["name"],
            city=stadium["city"],
            historical_average_score=round(average_score, 1),
            batting_first_bias=batting_first_bias,
            pace_bias=round(pace_percentage / 100, 2),
            spin_bias=round(spin_percentage / 100, 2),
        )

    def _build_risks(self, rain_probability: float, dew_prob: float, toss_prob: float, home_team: dict, away_team: dict) -> list[RiskAnalysisItem]:
        risks = [
            RiskAnalysisItem(
                title="Weather interruption",
                severity="high" if rain_probability >= 55 else "medium" if rain_probability >= 30 else "low",
                detail=f"Rain probability sits at {rain_probability:.0f}%. Tactical tempo may need DLS-aware acceleration.",
                mitigation="Front-load scoring options and keep chase recalibration ready after the eighth over.",
            ),
            RiskAnalysisItem(
                title="Dew volatility",
                severity="high" if dew_prob >= 0.66 else "medium" if dew_prob >= 0.52 else "low",
                detail=f"Dew probability is {dew_prob:.0%}, which can flatten lengths and reduce turn late.",
                mitigation="Prepare dry-ball fielding routines and reserve skid-based death bowling options.",
            ),
            RiskAnalysisItem(
                title="Toss dependency",
                severity="medium" if toss_prob >= 0.55 else "low",
                detail=f"ML toss leverage is {toss_prob:.0%}, so match control may swing on the initial decision.",
                mitigation="Build mirrored plans for both innings before the toss so the side can switch instantly.",
            ),
            RiskAnalysisItem(
                title="Form compression",
                severity="medium" if abs(home_team["form_index"] - away_team["form_index"]) <= 5 else "low",
                detail=f"Form spread is {abs(home_team['form_index'] - away_team['form_index']):.1f}, keeping the matchup live deep into the game.",
                mitigation="Use matchup specialists earlier instead of saving all trump cards for the death overs.",
            ),
        ]
        return risks
