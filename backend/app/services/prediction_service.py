from app.schemas.prediction import FactorPrediction, PitchPredictionResponse, PredictionRequest, ScorePredictionResponse
from app.services.ml_inference_service import MLInferenceService


class PredictionService:
    def __init__(self, inference_service: MLInferenceService) -> None:
        self.inference_service = inference_service

    async def predict_pitch(self, payload: PredictionRequest) -> PitchPredictionResponse:
        raw_predictions = await self.inference_service.predict(payload.model_dump())
        factors = {
            factor: FactorPrediction(
                prediction=value["prediction"],
                probability=round(float(value["probability"]), 4),
                label="favorable" if int(value["prediction"]) == 1 else "neutral",
            )
            for factor, value in raw_predictions.items()
        }
        dominant_traits = [
            factor.replace("_", " ")
            for factor, result in sorted(
                raw_predictions.items(),
                key=lambda item: item[1]["probability"],
                reverse=True,
            )
            if int(result["prediction"]) == 1
        ]
        summary = dominant_traits[0] if dominant_traits else "balanced surface"
        return PitchPredictionResponse(
            dominant_traits=dominant_traits or ["balanced surface"],
            factors=factors,
            surface_summary=f"Projected pitch behavior leans toward {summary}.",
        )

    async def predict_score(self, payload: PredictionRequest) -> ScorePredictionResponse:
        raw_predictions = await self.inference_service.predict(payload.model_dump())
        batting_boost = raw_predictions.get("batting_friendly", {}).get("probability", 0.5)
        dew_penalty = raw_predictions.get("dew_impact", {}).get("probability", 0.3)
        pace_factor = raw_predictions.get("pace_friendly", {}).get("probability", 0.4)
        base_score = payload.avg_first_innings_score

        projected_score = round(
            base_score
            + ((batting_boost - 0.5) * 32)
            + ((pace_factor - 0.5) * 10)
            - ((dew_penalty - 0.5) * 14)
            + ((payload.pitch_hardness - 5) * 1.8)
        )
        projected_score = max(80, min(projected_score, 260))
        confidence = round(
            min(
                0.95,
                0.55
                + abs(batting_boost - 0.5) * 0.3
                + abs(pace_factor - 0.5) * 0.1,
            ),
            2,
        )
        score_range = (max(projected_score - 12, 60), projected_score + 12)
        explanation = (
            f"Base score {base_score:.0f} adjusted by batting probability {batting_boost:.2f}, "
            f"dew impact {dew_penalty:.2f}, and pace factor {pace_factor:.2f}."
        )
        return ScorePredictionResponse(
            projected_score=projected_score,
            par_score_range=score_range,
            confidence=confidence,
            explanation=explanation,
        )
