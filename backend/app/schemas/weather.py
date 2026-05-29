from datetime import date, datetime

from pydantic import BaseModel


class WeatherResponse(BaseModel):
    location: str
    for_date: date
    source: str
    temperature_c: float
    humidity_pct: float
    rain_probability_pct: float
    wind_speed_kph: float
    condition: str
    generated_at: datetime
