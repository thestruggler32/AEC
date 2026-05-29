from datetime import datetime, timezone


NOW = datetime.now(timezone.utc)

MOCK_TEAMS = [
    {
        "id": 1,
        "name": "Mumbai Indians",
        "short_name": "MI",
        "ranking": 1,
        "form_index": 86.4,
        "home_ground": "Wankhede Stadium",
        "created_at": NOW,
        "updated_at": NOW,
    },
    {
        "id": 2,
        "name": "Chennai Super Kings",
        "short_name": "CSK",
        "ranking": 2,
        "form_index": 82.1,
        "home_ground": "M. A. Chidambaram Stadium",
        "created_at": NOW,
        "updated_at": NOW,
    },
    {
        "id": 3,
        "name": "Royal Challengers Bengaluru",
        "short_name": "RCB",
        "ranking": 3,
        "form_index": 79.7,
        "home_ground": "M. Chinnaswamy Stadium",
        "created_at": NOW,
        "updated_at": NOW,
    },
    {
        "id": 4,
        "name": "Kolkata Knight Riders",
        "short_name": "KKR",
        "ranking": 4,
        "form_index": 77.2,
        "home_ground": "Eden Gardens",
        "created_at": NOW,
        "updated_at": NOW,
    },
]

MOCK_STADIUMS = [
    {
        "id": 1,
        "name": "Wankhede Stadium",
        "city": "Mumbai",
        "country": "India",
        "capacity": 33000,
        "pitch_type": "batting-friendly",
        "boundary_size_m": 65.0,
        "weather_profile": "humid coastal",
        "latitude": 18.9389,
        "longitude": 72.8258,
        "created_at": NOW,
        "updated_at": NOW,
    },
    {
        "id": 2,
        "name": "M. A. Chidambaram Stadium",
        "city": "Chennai",
        "country": "India",
        "capacity": 50000,
        "pitch_type": "spin-friendly",
        "boundary_size_m": 68.0,
        "weather_profile": "humid tropical",
        "latitude": 13.0620,
        "longitude": 80.2793,
        "created_at": NOW,
        "updated_at": NOW,
    },
    {
        "id": 3,
        "name": "M. Chinnaswamy Stadium",
        "city": "Bengaluru",
        "country": "India",
        "capacity": 40000,
        "pitch_type": "high-scoring",
        "boundary_size_m": 63.0,
        "weather_profile": "mild elevated",
        "latitude": 12.9788,
        "longitude": 77.5996,
        "created_at": NOW,
        "updated_at": NOW,
    },
]

MOCK_MATCHES = [
    {
        "id": 1,
        "match_type": "T20",
        "status": "scheduled",
        "scheduled_at": datetime(2026, 6, 2, 14, 0, tzinfo=timezone.utc),
        "predicted_score": 186.0,
        "weather_summary": "Warm and humid evening",
        "home_team": "Mumbai Indians",
        "away_team": "Chennai Super Kings",
        "stadium": "Wankhede Stadium",
        "stadium_id": 1,
        "home_team_id": 1,
        "away_team_id": 2,
    },
    {
        "id": 2,
        "match_type": "T20",
        "status": "scheduled",
        "scheduled_at": datetime(2026, 6, 5, 14, 0, tzinfo=timezone.utc),
        "predicted_score": 192.0,
        "weather_summary": "Dry with light breeze",
        "home_team": "Royal Challengers Bengaluru",
        "away_team": "Kolkata Knight Riders",
        "stadium": "M. Chinnaswamy Stadium",
        "stadium_id": 3,
        "home_team_id": 3,
        "away_team_id": 4,
    },
]


def get_mock_team(team_id: int) -> dict | None:
    return next((team for team in MOCK_TEAMS if team["id"] == team_id), None)


def get_mock_stadium(stadium_id: int) -> dict | None:
    return next((stadium for stadium in MOCK_STADIUMS if stadium["id"] == stadium_id), None)

