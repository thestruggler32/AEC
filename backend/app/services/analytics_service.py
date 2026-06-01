from datetime import datetime, timezone
import json
import os
from sqlalchemy.exc import SQLAlchemyError

from app.core.cache import RedisCache
from app.core.mock_data import MOCK_MATCHES, MOCK_STADIUMS, MOCK_TEAMS
from app.repositories.analytics_repository import AnalyticsRepository
from app.schemas.analytics import AnalyticsResponse

MOCK_BALLS = [
    {
        "over": "14.1",
        "batsman": "Virat Kohli",
        "bowler": "Ravindra Jadeja",
        "event": "Virat Kohli steps down and punches the ball to long-off for a single.",
        "runs": 134,
        "wickets": 3,
        "team_a_prob": 52.0,
        "team_b_prob": 48.0,
        "crack_width_mm": 2.1,
        "moisture_pct": 34.0,
        "uneven_bounce_pct": 12.0,
        "landing_x": 42.0,
        "landing_y": 55.0,
        "landing_zone": "Good Length",
        "ai_commentary": "Jadeja starts round the wicket. The ball grips slightly on this dry pitch. Spin-friendly forecast (38%) is playing out nicely."
    },
    {
        "over": "14.2",
        "batsman": "Glenn Maxwell",
        "bowler": "Ravindra Jadeja",
        "event": "Glenn Maxwell sweeps but hits it straight to square leg. No run.",
        "runs": 134,
        "wickets": 3,
        "team_a_prob": 50.0,
        "team_b_prob": 50.0,
        "crack_width_mm": 2.1,
        "moisture_pct": 34.0,
        "uneven_bounce_pct": 13.0,
        "landing_x": 38.0,
        "landing_y": 62.0,
        "landing_zone": "Good Length",
        "ai_commentary": "Extra turn there! The pitch surface shows slight wear. Match strategy suggests Maxwell needs to target the shorter 63m boundary."
    },
    {
        "over": "14.3",
        "batsman": "Glenn Maxwell",
        "bowler": "Ravindra Jadeja",
        "event": "SIX! Glenn Maxwell reverse-sweeps this over deep backward point for a massive maximum!",
        "runs": 140,
        "wickets": 3,
        "team_a_prob": 58.0,
        "team_b_prob": 42.0,
        "crack_width_mm": 2.2,
        "moisture_pct": 33.5,
        "uneven_bounce_pct": 13.0,
        "landing_x": 40.0,
        "landing_y": 50.0,
        "landing_zone": "Fuller Length",
        "ai_commentary": "Vintage Maxwell! He reads the fuller length and executes the reverse sweep perfectly. Outfield speed is incredibly fast."
    },
    {
        "over": "14.4",
        "batsman": "Glenn Maxwell",
        "bowler": "Ravindra Jadeja",
        "event": "FOUR! Jadeja drifts full, Maxwell hammers it straight past the bowler for consecutive boundaries!",
        "runs": 144,
        "wickets": 3,
        "team_a_prob": 62.0,
        "team_b_prob": 38.0,
        "crack_width_mm": 2.2,
        "moisture_pct": 33.0,
        "uneven_bounce_pct": 13.0,
        "landing_x": 48.0,
        "landing_y": 52.0,
        "landing_zone": "Fuller Length",
        "ai_commentary": "Scoreboard pressure is mounting on CSK! Consecutive boundaries. Par score for batting first here is 185, and RCB is well on track."
    },
    {
        "over": "14.5",
        "batsman": "Glenn Maxwell",
        "bowler": "Ravindra Jadeja",
        "event": "Glenn Maxwell pushes a quicker delivery to cover-point for a quick single.",
        "runs": 145,
        "wickets": 3,
        "team_a_prob": 63.0,
        "team_b_prob": 37.0,
        "crack_width_mm": 2.3,
        "moisture_pct": 32.5,
        "uneven_bounce_pct": 14.0,
        "landing_x": 45.0,
        "landing_y": 48.0,
        "landing_zone": "Good Length",
        "ai_commentary": "Smart rotation of strike. The ball slid on due to the rising humidity (now 68%). Dew might start affecting grip in a few overs."
    },
    {
        "over": "14.6",
        "batsman": "Virat Kohli",
        "bowler": "Ravindra Jadeja",
        "event": "Virat Kohli defends a flatter delivery back to the bowler. End of over 15.",
        "runs": 145,
        "wickets": 3,
        "team_a_prob": 61.0,
        "team_b_prob": 39.0,
        "crack_width_mm": 2.3,
        "moisture_pct": 32.0,
        "uneven_bounce_pct": 14.5,
        "landing_x": 42.0,
        "landing_y": 54.0,
        "landing_zone": "Good Length",
        "ai_commentary": "End of over 15. RCB is 145/3. The projected par score is hovering around 188. Time for CSK to introduce death overs tactics."
    },
    {
        "over": "15.1",
        "batsman": "Glenn Maxwell",
        "bowler": "Matheesha Pathirana",
        "event": "OUT! Glenn Maxwell is clean bowled by a searing, low-dipping Pathirana yorker!",
        "runs": 145,
        "wickets": 4,
        "team_a_prob": 49.0,
        "team_b_prob": 51.0,
        "crack_width_mm": 2.4,
        "moisture_pct": 31.8,
        "uneven_bounce_pct": 16.0,
        "landing_x": 82.0,
        "landing_y": 50.0,
        "landing_zone": "Yorker",
        "ai_commentary": "Pathirana strikes! Absolute bullet at 148 km/h right at the base of off stump. Pace friendly index is high under these lights."
    },
    {
        "over": "15.2",
        "batsman": "Dinesh Karthik",
        "bowler": "Matheesha Pathirana",
        "event": "Dinesh Karthik blocks a searing length ball back to the bowler.",
        "runs": 145,
        "wickets": 4,
        "team_a_prob": 47.0,
        "team_b_prob": 53.0,
        "crack_width_mm": 2.4,
        "moisture_pct": 31.5,
        "uneven_bounce_pct": 17.0,
        "landing_x": 58.0,
        "landing_y": 48.0,
        "landing_zone": "Short Length",
        "ai_commentary": "Karthik gets a warm welcome. A sharp bouncer that rises unexpectedly due to uneven pitch cracks (17% uneven bounce index)."
    },
    {
        "over": "15.3",
        "batsman": "Dinesh Karthik",
        "bowler": "Matheesha Pathirana",
        "event": "FOUR! Dinesh Karthik uses the pace and guides a wider delivery past slip for four!",
        "runs": 149,
        "wickets": 4,
        "team_a_prob": 52.0,
        "team_b_prob": 48.0,
        "crack_width_mm": 2.5,
        "moisture_pct": 31.0,
        "uneven_bounce_pct": 17.5,
        "landing_x": 62.0,
        "landing_y": 38.0,
        "landing_zone": "Good Length",
        "ai_commentary": "Superb execution by Karthik! He opened the face of the bat at the last second. The pace-friendly pitch supports fast outfield boundaries."
    },
    {
        "over": "15.4",
        "batsman": "Dinesh Karthik",
        "bowler": "Matheesha Pathirana",
        "event": "Dinesh Karthik drives a fuller delivery to extra cover for a quick single.",
        "runs": 150,
        "wickets": 4,
        "team_a_prob": 54.0,
        "team_b_prob": 46.0,
        "crack_width_mm": 2.5,
        "moisture_pct": 30.5,
        "uneven_bounce_pct": 18.0,
        "landing_x": 75.0,
        "landing_y": 52.0,
        "landing_zone": "Fuller Length",
        "ai_commentary": "Excellent running between wickets. Brings up the 150 for RCB. Strategy engine indicates death-over yorker mitigation is key."
    },
    {
        "over": "15.5",
        "batsman": "Virat Kohli",
        "bowler": "Matheesha Pathirana",
        "event": "Virat Kohli works a leg-side delivery to deep mid-wicket for two runs.",
        "runs": 152,
        "wickets": 4,
        "team_a_prob": 57.0,
        "team_b_prob": 43.0,
        "crack_width_mm": 2.6,
        "moisture_pct": 30.0,
        "uneven_bounce_pct": 18.5,
        "landing_x": 48.0,
        "landing_y": 58.0,
        "landing_zone": "Good Length",
        "ai_commentary": "Kohli is at 74* now. He's anchoring this innings perfectly. The pitch is starting to flatten under lights, which is a toss advantage."
    },
    {
        "over": "15.6",
        "batsman": "Virat Kohli",
        "bowler": "Matheesha Pathirana",
        "event": "Virat Kohli pushes a slower ball to long-on for a single. End of over 16.",
        "runs": 153,
        "wickets": 4,
        "team_a_prob": 58.0,
        "team_b_prob": 42.0,
        "crack_width_mm": 2.6,
        "moisture_pct": 29.8,
        "uneven_bounce_pct": 19.0,
        "landing_x": 46.0,
        "landing_y": 50.0,
        "landing_zone": "Good Length",
        "ai_commentary": "Pathirana finishes with a clever off-cutter. End of 16 overs, RCB 153/4. Projected par score is now 190. Dew impact is rising."
    }
]


class AnalyticsService:
    def __init__(self, repository: AnalyticsRepository, cache: RedisCache | None = None) -> None:
        self.repository = repository
        self.cache = cache

    async def get_summary(self) -> AnalyticsResponse:
        cache_key = "analytics:summary"
        if self.cache:
            cached = await self.cache.get_json(cache_key)
            if cached is not None:
                return AnalyticsResponse.model_validate(cached)

        try:
            metrics = await self.repository.fetch_summary()
        except SQLAlchemyError:
            metrics = {
                "total_matches": len(MOCK_MATCHES),
                "upcoming_matches": len([match for match in MOCK_MATCHES if match["status"] == "scheduled"]),
                "total_teams": len(MOCK_TEAMS),
                "total_stadiums": len(MOCK_STADIUMS),
                "total_users": 0,
                "average_team_form": round(sum(team["form_index"] for team in MOCK_TEAMS) / len(MOCK_TEAMS), 2),
                "average_predicted_score": round(
                    sum(match["predicted_score"] for match in MOCK_MATCHES if match["predicted_score"]) / len(MOCK_MATCHES),
                    2,
                ),
                "status_breakdown": {"scheduled": len(MOCK_MATCHES)},
            }
        response = AnalyticsResponse(
            generated_at=datetime.now(timezone.utc),
            prediction_targets=[
                "batting_friendly",
                "spin_friendly",
                "pace_friendly",
                "dew_impact",
                "toss_advantage",
            ],
            **metrics,
        )
        if self.cache:
            await self.cache.set_json(cache_key, response.model_dump(), ttl_seconds=300)
        return response

    async def get_ml_metrics(self) -> dict:
        # Load model metrics from disk
        metrics_file = os.path.join(
            os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
            "ml",
            "metrics",
            "model_metrics.json"
        )
        try:
            with open(metrics_file, "r") as f:
                return json.load(f)
        except Exception:
            # Fallback if metrics are missing
            return {}

    async def get_live_match_state(self, ball_index: int) -> dict:
        index = ball_index % len(MOCK_BALLS)
        current_ball = MOCK_BALLS[index]
        
        # Build dynamic cumulative balls list up to this index for plotting
        progression = []
        for i in range(index + 1):
            ball = MOCK_BALLS[i]
            progression.append({
                "ball_num": i,
                "over": ball["over"],
                "teamA": ball["team_a_prob"],
                "teamB": ball["team_b_prob"]
            })
            
        return {
            "current_ball": current_ball,
            "progression": progression,
            "match_meta": {
                "home_team": "Royal Challengers Bengaluru",
                "home_short": "RCB",
                "away_team": "Chennai Super Kings",
                "away_short": "CSK",
                "venue": "M. Chinnaswamy Stadium, Bengaluru",
                "status": "LIVE",
                "target_score": 185
            }
        }

