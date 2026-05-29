from sqlalchemy import Float, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, TimestampMixin


class Stadium(TimestampMixin, Base):
    __tablename__ = "stadiums"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    city: Mapped[str] = mapped_column(String(120), nullable=False)
    country: Mapped[str] = mapped_column(String(120), nullable=False, default="India")
    capacity: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    pitch_type: Mapped[str] = mapped_column(String(64), nullable=False, default="balanced")
    boundary_size_m: Mapped[float] = mapped_column(Float, nullable=False, default=65.0)
    weather_profile: Mapped[str] = mapped_column(String(120), nullable=False, default="temperate")
    latitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    longitude: Mapped[float | None] = mapped_column(Float, nullable=True)
