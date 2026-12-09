from pydantic import BaseModel


class Movie(BaseModel):
    id: str
    title: str
    year: int
    runtime: int
    rating: float
    genres: list[str]
    description: str
    poster: str
