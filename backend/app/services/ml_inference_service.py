import asyncio
from importlib import import_module
import sys
from pathlib import Path
from typing import Any

from app.core.exceptions import ProcessingError


ML_ROOT = Path(__file__).resolve().parents[2] / "ml"


class MLInferenceService:
    _predictor: Any | None = None
    _lock = asyncio.Lock()

    @classmethod
    def _load_predictor_class(cls) -> Any:
        if str(ML_ROOT) not in sys.path:
            sys.path.append(str(ML_ROOT))
        module = import_module("prediction")
        return module.PitchVisionPredictor

    @classmethod
    async def _get_predictor(cls) -> Any:
        if cls._predictor is None:
            async with cls._lock:
                if cls._predictor is None:
                    predictor_class = await asyncio.to_thread(cls._load_predictor_class)
                    predictor = predictor_class(model_dir=str(ML_ROOT / "models"))
                    await asyncio.to_thread(predictor.load_artifacts)
                    cls._predictor = predictor
        return cls._predictor

    async def predict(self, payload: dict[str, Any]) -> dict[str, Any]:
        try:
            predictor = await self._get_predictor()
            return await asyncio.to_thread(predictor.predict, payload)
        except Exception as exc:
            raise ProcessingError("ML inference failed.", details={"reason": str(exc)}) from exc
