"""Initial PitchVision schema.

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-05-29 00:00:00
"""

from datetime import datetime, timezone

from alembic import op
import sqlalchemy as sa


revision = "0001_initial_schema"
down_revision = None
branch_labels = None
depends_on = None


user_role = sa.Enum("admin", "analyst", "user", name="user_role")


def upgrade() -> None:
    user_role.create(op.get_bind(), checkfirst=True)

    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("full_name", sa.String(length=255), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("role", user_role, nullable=False, server_default="user"),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)

    op.create_table(
        "teams",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("short_name", sa.String(length=12), nullable=False),
        sa.Column("ranking", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("form_index", sa.Float(), nullable=False, server_default="50"),
        sa.Column("home_ground", sa.String(length=255), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
        sa.UniqueConstraint("name", name="uq_teams_name"),
        sa.UniqueConstraint("short_name", name="uq_teams_short_name"),
    )

    op.create_table(
        "stadiums",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("city", sa.String(length=120), nullable=False),
        sa.Column("country", sa.String(length=120), nullable=False, server_default="India"),
        sa.Column("capacity", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("pitch_type", sa.String(length=64), nullable=False, server_default="balanced"),
        sa.Column("boundary_size_m", sa.Float(), nullable=False, server_default="65"),
        sa.Column("weather_profile", sa.String(length=120), nullable=False, server_default="temperate"),
        sa.Column("latitude", sa.Float(), nullable=True),
        sa.Column("longitude", sa.Float(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
        sa.UniqueConstraint("name", name="uq_stadiums_name"),
    )

    op.create_table(
        "matches",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("home_team_id", sa.Integer(), sa.ForeignKey("teams.id"), nullable=False),
        sa.Column("away_team_id", sa.Integer(), sa.ForeignKey("teams.id"), nullable=False),
        sa.Column("stadium_id", sa.Integer(), sa.ForeignKey("stadiums.id"), nullable=False),
        sa.Column("match_type", sa.String(length=12), nullable=False),
        sa.Column("status", sa.String(length=24), nullable=False, server_default="scheduled"),
        sa.Column("scheduled_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("predicted_score", sa.Float(), nullable=True),
        sa.Column("weather_summary", sa.String(length=255), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("now()")),
    )

    team_table = sa.table(
        "teams",
        sa.column("name", sa.String),
        sa.column("short_name", sa.String),
        sa.column("ranking", sa.Integer),
        sa.column("form_index", sa.Float),
        sa.column("home_ground", sa.String),
    )
    stadium_table = sa.table(
        "stadiums",
        sa.column("name", sa.String),
        sa.column("city", sa.String),
        sa.column("country", sa.String),
        sa.column("capacity", sa.Integer),
        sa.column("pitch_type", sa.String),
        sa.column("boundary_size_m", sa.Float),
        sa.column("weather_profile", sa.String),
        sa.column("latitude", sa.Float),
        sa.column("longitude", sa.Float),
    )
    match_table = sa.table(
        "matches",
        sa.column("home_team_id", sa.Integer),
        sa.column("away_team_id", sa.Integer),
        sa.column("stadium_id", sa.Integer),
        sa.column("match_type", sa.String),
        sa.column("status", sa.String),
        sa.column("scheduled_at", sa.DateTime(timezone=True)),
        sa.column("predicted_score", sa.Float),
        sa.column("weather_summary", sa.String),
    )

    op.bulk_insert(
        team_table,
        [
            {"name": "Mumbai Indians", "short_name": "MI", "ranking": 1, "form_index": 86.4, "home_ground": "Wankhede Stadium"},
            {"name": "Chennai Super Kings", "short_name": "CSK", "ranking": 2, "form_index": 82.1, "home_ground": "M. A. Chidambaram Stadium"},
            {"name": "Royal Challengers Bengaluru", "short_name": "RCB", "ranking": 3, "form_index": 79.7, "home_ground": "M. Chinnaswamy Stadium"},
            {"name": "Kolkata Knight Riders", "short_name": "KKR", "ranking": 4, "form_index": 77.2, "home_ground": "Eden Gardens"},
        ],
    )

    op.bulk_insert(
        stadium_table,
        [
            {
                "name": "Wankhede Stadium",
                "city": "Mumbai",
                "country": "India",
                "capacity": 33000,
                "pitch_type": "batting-friendly",
                "boundary_size_m": 65.0,
                "weather_profile": "humid coastal",
                "latitude": 18.9389,
                "longitude": 72.8258,
            },
            {
                "name": "M. A. Chidambaram Stadium",
                "city": "Chennai",
                "country": "India",
                "capacity": 50000,
                "pitch_type": "spin-friendly",
                "boundary_size_m": 68.0,
                "weather_profile": "humid tropical",
                "latitude": 13.0620,
                "longitude": 80.2793,
            },
            {
                "name": "M. Chinnaswamy Stadium",
                "city": "Bengaluru",
                "country": "India",
                "capacity": 40000,
                "pitch_type": "high-scoring",
                "boundary_size_m": 63.0,
                "weather_profile": "mild elevated",
                "latitude": 12.9788,
                "longitude": 77.5996,
            },
        ],
    )

    op.bulk_insert(
        match_table,
        [
            {
                "home_team_id": 1,
                "away_team_id": 2,
                "stadium_id": 1,
                "match_type": "T20",
                "status": "scheduled",
                "scheduled_at": datetime(2026, 6, 2, 14, 0, tzinfo=timezone.utc),
                "predicted_score": 186.0,
                "weather_summary": "Warm and humid evening",
            },
            {
                "home_team_id": 3,
                "away_team_id": 4,
                "stadium_id": 3,
                "match_type": "T20",
                "status": "scheduled",
                "scheduled_at": datetime(2026, 6, 5, 14, 0, tzinfo=timezone.utc),
                "predicted_score": 192.0,
                "weather_summary": "Dry with light breeze",
            },
        ],
    )


def downgrade() -> None:
    op.drop_table("matches")
    op.drop_table("stadiums")
    op.drop_table("teams")
    op.drop_index("ix_users_email", table_name="users")
    op.drop_table("users")
    user_role.drop(op.get_bind(), checkfirst=True)
