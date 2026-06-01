from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Annotated

from app.core.config import get_settings
from app.services.strategy_service import StrategyService
from app.utils.dependencies import get_strategy_service

settings = get_settings()
router = APIRouter(prefix=settings.api_v1_prefix, tags=["AI Strategy Chatbot"])

class ChatbotRequest(BaseModel):
    query: str

class ChatbotResponse(BaseModel):
    reply: str
    suggestions: list[str]

@router.post("/chatbot/query", response_model=ChatbotResponse)
async def query_chatbot(
    payload: ChatbotRequest,
    strategy_service: Annotated[StrategyService, Depends(get_strategy_service)]
) -> ChatbotResponse:
    query = payload.query.lower()
    
    # Run a strategy query to feed context to the AI coach
    try:
        # Construct a StrategyRequest-compatible dict payload
        from app.schemas.strategy import StrategyRequest
        req = StrategyRequest(
            home_team_id=1,
            away_team_id=2,
            stadium_id=1,
            toss_winner_team_id=1,
            toss_decision="Bowl" if "dew" in query or "bowl" in query or "humidity" in query else "Bat",
            match_type="T20"
        )
        strat = await strategy_service.generate_recommendations(req)
    except Exception:
        strat = None

    reply = ""
    suggestions = [
        "What is the best bowling combination for high humidity?",
        "Should we bat or bowl first at Wankhede?",
        "What is the powerplay strategy on a spin-friendly pitch?",
        "How does dew affect death overs bowling?"
    ]

    if "hello" in query or "hi " in query or "hey" in query:
        reply = "Hello! I am PitchVision Coach, your AI Cricket Strategy Assistant. Ask me anything about pitch analytics, toss strategy, or bowling splits!"
    elif "bat" in query or "bowl" in query or "toss" in query:
        if strat:
            rec_innings = "Bat First" if strat.recommended_innings == "bat_first" else "Bowl First"
            reply = f"Under the analyzed conditions for {strat.venue.stadium_name}, the optimal toss decision is **{rec_innings}**.\n\n**Strategic Rationale:** {strat.toss_strategy}\n\n**Powerplay advice:** {strat.powerplay_strategy}"
        else:
            reply = "In general, batting first is recommended on dry, hard surfaces to set scoreboard pressure. Bowl first if high humidity (above 70%) projects severe dew impact in the second innings."
    elif "pace" in query or "spin" in query or "bowling" in query:
        if strat:
            reply = f"Based on our venue models, the ideal bowling composition is **{strat.ideal_bowling_composition.pace_percentage}% pace and {strat.ideal_bowling_composition.spin_percentage}% spin**.\n\n**Key combination recommendation:** {strat.ideal_bowling_composition.ideal_combination}\n\n**Death overs strategy:** {strat.death_overs_strategy}"
        else:
            reply = "Pace-heavy attacks (3-4 fast bowlers) are favored on grassy green tops with overcast conditions. Spin-heavy attacks (2-3 specialists) dominate on dry, dusty surfaces with cracks above 2mm."
    elif "dew" in query or "humidity" in query or "rain" in query:
        if strat:
            mitigation_text = strat.risk_analysis[0].mitigation if strat.risk_analysis else "Prepare dry ball routines."
            reply = f"Our weather engine projects dew pressure. **Dew Handling Tactics:** {strat.dew_handling_tactics}\n\n**Risk mitigation:** {mitigation_text}"
        else:
            reply = "High humidity (above 70%) triggers significant dew impact, slicking the outfield and making spin control extremely difficult. Teams should front-load spinners and prepare towel routines."
    else:
        reply = "I've analyzed the current match parameters. In a T20 match at Wankhede Stadium, scoreboard pressure is highly effective. If batting first, target a par score of 185, and prepare dry-ball routines for the second innings to counter the projected 68% humidity dew risk."
        
    return ChatbotResponse(reply=reply, suggestions=suggestions)
