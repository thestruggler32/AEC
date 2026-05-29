import hashlib
from datetime import date, datetime, timezone

import httpx
from sqlalchemy.exc import SQLAlchemyError

from app.core.cache import RedisCache
from app.core.config import get_settings
from app.core.mock_data import get_mock_stadium
from app.core.exceptions import NotFoundError
from app.repositories.stadium_repository import StadiumRepository
from app.schemas.weather import WeatherResponse


class WeatherService:
    def __init__(self, stadium_repository: StadiumRepository, cache: RedisCache | None = None) -> None:
        self.stadium_repository = stadium_repository
        self.cache = cache
        self.settings = get_settings()

    async def get_weather(
        self,
        target_date: date,
        stadium_id: int | None = None,
        city: str | None = None,
    ) -> WeatherResponse:
        location = city
        latitude = None
        longitude = None

        if stadium_id is not None:
            try:
                stadium = await self.stadium_repository.get_by_id(stadium_id)
            except SQLAlchemyError:
                stadium = None
            if stadium is None:
                stadium = get_mock_stadium(stadium_id)
            if stadium is None:
                raise NotFoundError("Stadium not found.")
            if isinstance(stadium, dict):
                location = f"{stadium['name']}, {stadium['city']}"
                latitude = stadium["latitude"]
                longitude = stadium["longitude"]
            else:
                location = f"{stadium.name}, {stadium.city}"
                latitude = stadium.latitude
                longitude = stadium.longitude

        if not location:
            raise NotFoundError("Either stadium_id or city must be supplied.")

        cache_key = f"weather:{location}:{target_date.isoformat()}"
        if self.cache:
            cached = await self.cache.get_json(cache_key)
            if cached is not None:
                return WeatherResponse.model_validate(cached)

        if self.settings.weather_provider == "open-meteo" and latitude is not None and longitude is not None:
            weather = await self._fetch_open_meteo(location, latitude, longitude, target_date)
        else:
            weather = self._generate_mock_weather(location, target_date)

        if self.cache:
            await self.cache.set_json(cache_key, weather.model_dump(), ttl_seconds=900)
        return weather

    async def _fetch_open_meteo(
        self,
        location: str,
        latitude: float,
        longitude: float,
        target_date: date,
    ) -> WeatherResponse:
        params = {
            "latitude": latitude,
            "longitude": longitude,
            "daily": "temperature_2m_max,relative_humidity_2m_mean,precipitation_probability_max,wind_speed_10m_max",
            "timezone": "auto",
            "start_date": target_date.isoformat(),
            "end_date": target_date.isoformat(),
        }
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(self.settings.weather_api_base_url, params=params)
            response.raise_for_status()
            payload = response.json()

        daily = payload.get("daily", {})
        rain_probability = float((daily.get("precipitation_probability_max") or [0])[0])
        condition = "Rain likely" if rain_probability > 60 else "Clear" if rain_probability < 20 else "Cloudy"
        return WeatherResponse(
            location=location,
            for_date=target_date,
            source="open-meteo",
            temperature_c=float((daily.get("temperature_2m_max") or [0])[0]),
            humidity_pct=float((daily.get("relative_humidity_2m_mean") or [0])[0]),
            rain_probability_pct=rain_probability,
            wind_speed_kph=float((daily.get("wind_speed_10m_max") or [0])[0]),
            condition=condition,
            generated_at=datetime.now(timezone.utc),
        )

    def _generate_mock_weather(self, location: str, target_date: date) -> WeatherResponse:
        digest = hashlib.sha256(f"{location}|{target_date.isoformat()}".encode("utf-8")).hexdigest()
        seed = int(digest[:10], 16)
        temperature = 21 + ((seed % 140) / 10)
        humidity = 45 + ((seed // 3) % 45)
        rain_probability = (seed // 11) % 100
        wind_speed = 8 + ((seed // 7) % 28)
        condition = "Clear"
        if rain_probability >= 65:
            condition = "Rain likely"
        elif rain_probability >= 30:
            condition = "Partly cloudy"

        return WeatherResponse(
            location=location,
            for_date=target_date,
            source="mock",
            temperature_c=round(float(temperature), 1),
            humidity_pct=round(float(humidity), 1),
            rain_probability_pct=round(float(rain_probability), 1),
            wind_speed_kph=round(float(wind_speed), 1),
            condition=condition,
            generated_at=datetime.now(timezone.utc),
        )
