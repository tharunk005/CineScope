from datetime import datetime

from pydantic import BaseModel

from app.schemas.movie import Movie


class WatchlistItem(BaseModel):
    movie: Movie
    added_at: datetime
