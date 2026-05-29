from sqlalchemy import Float, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, TimestampMixin


class Team(TimestampMixin, Base):
    __tablename__ = "teams"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    short_name: Mapped[str] = mapped_column(String(12), unique=True, nullable=False)
    ranking: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    form_index: Mapped[float] = mapped_column(Float, nullable=False, default=50.0)
    home_ground: Mapped[str | None] = mapped_column(String(255), nullable=True)
