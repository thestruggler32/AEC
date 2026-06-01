from fastapi import APIRouter

from app.routers import admin, analytics, auth, matches, predict, stadiums, strategy, teams, weather, chatbot


api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(predict.router)
api_router.include_router(strategy.router)
api_router.include_router(stadiums.router)
api_router.include_router(weather.router)
api_router.include_router(analytics.router)
api_router.include_router(teams.router)
api_router.include_router(matches.router)
api_router.include_router(admin.router)
api_router.include_router(chatbot.router)

