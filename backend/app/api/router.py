from fastapi import APIRouter

from app.routers import auth, health, movies, watchlist

api_router = APIRouter()

api_router.include_router(health.router)
api_router.include_router(movies.router)
api_router.include_router(watchlist.router)
api_router.include_router(auth.router)