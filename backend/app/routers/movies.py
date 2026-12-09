from fastapi import APIRouter

from app.core.exceptions import AppError
from app.schemas.movie import Movie

router = APIRouter(tags=["movies"])

MOVIES: list[Movie] = [
    Movie(
        id="inception",
        title="Inception",
        year=2010,
        runtime=148,
        rating=8.8,
        genres=["Sci-Fi", "Thriller"],
        description=(
            "A thief who steals secrets through dream-sharing gets one final job: "
            "plant an idea in someone's mind."
        ),
        poster="linear-gradient(135deg, #0f2027, #203a43, #2c5364)",
    ),
    Movie(
        id="dark-knight",
        title="The Dark Knight",
        year=2008,
        runtime=152,
        rating=9.0,
        genres=["Action", "Crime", "Drama"],
        description=(
            "Batman faces the Joker, a criminal mastermind who wants to watch the "
            "world burn."
        ),
        poster="linear-gradient(135deg, #1a1a1a, #3d3d3d, #0a0a0a)",
    ),
    Movie(
        id="interstellar",
        title="Interstellar",
        year=2014,
        runtime=169,
        rating=8.7,
        genres=["Sci-Fi", "Drama"],
        description=(
            "A team of explorers travels through a wormhole in search of a new home "
            "for humanity."
        ),
        poster="linear-gradient(135deg, #000428, #004e92, #0b1d3a)",
    ),
    Movie(
        id="parasite",
        title="Parasite",
        year=2019,
        runtime=132,
        rating=8.5,
        genres=["Thriller", "Drama"],
        description=(
            "A poor family schemes to become employed by a wealthy household — with "
            "unexpected results."
        ),
        poster="linear-gradient(135deg, #232526, #414345, #1c1c1c)",
    ),
    Movie(
        id="spirited-away",
        title="Spirited Away",
        year=2001,
        runtime=125,
        rating=8.6,
        genres=["Animation", "Fantasy"],
        description=(
            "A young girl wanders into a world of spirits and must find a way to free "
            "her parents."
        ),
        poster="linear-gradient(135deg, #134e5e, #71b280, #2d6a4f)",
    ),
    Movie(
        id="grand-budapest",
        title="The Grand Budapest Hotel",
        year=2014,
        runtime=99,
        rating=8.1,
        genres=["Comedy", "Drama"],
        description=(
            "A legendary concierge and his lobby boy get tangled in a caper involving "
            "a priceless painting."
        ),
        poster="linear-gradient(135deg, #8e2de2, #4a00e0, #2b1055)",
    ),
    Movie(
        id="mad-max",
        title="Mad Max: Fury Road",
        year=2015,
        runtime=120,
        rating=8.1,
        genres=["Action", "Adventure"],
        description=(
            "In a desert wasteland, Max joins Furiosa in a high-speed escape from a "
            "tyrant's army."
        ),
        poster="linear-gradient(135deg, #bf360c, #e65100, #4e1a06)",
    ),
    Movie(
        id="whiplash",
        title="Whiplash",
        year=2014,
        runtime=106,
        rating=8.5,
        genres=["Drama", "Music"],
        description=(
            "A young drummer pushes himself to the limit under a brutal, demanding "
            "instructor."
        ),
        poster="linear-gradient(135deg, #141e30, #243b55, #0f172a)",
    ),
    Movie(
        id="get-out",
        title="Get Out",
        year=2017,
        runtime=104,
        rating=7.8,
        genres=["Horror", "Thriller"],
        description=(
            "A young man visits his girlfriend's family estate and uncovers a "
            "disturbing secret."
        ),
        poster="linear-gradient(135deg, #1e130c, #4b2e2e, #0d0705)",
    ),
    Movie(
        id="eeaao",
        title="Everything Everywhere All at Once",
        year=2022,
        runtime=139,
        rating=7.8,
        genres=["Sci-Fi", "Comedy", "Action"],
        description=(
            "A laundromat owner discovers she must connect with parallel versions of "
            "herself to save reality."
        ),
        poster="linear-gradient(135deg, #fc466b, #3f5efb, #1a1a40)",
    ),
    Movie(
        id="spider-verse",
        title="Spider-Man: Into the Spider-Verse",
        year=2018,
        runtime=117,
        rating=8.4,
        genres=["Animation", "Action", "Adventure"],
        description=(
            "Miles Morales becomes Spider-Man and teams up with heroes from other "
            "dimensions."
        ),
        poster="linear-gradient(135deg, #e52d27, #0575e6, #1a1a2e)",
    ),
    Movie(
        id="shawshank",
        title="The Shawshank Redemption",
        year=1994,
        runtime=142,
        rating=9.3,
        genres=["Drama"],
        description=(
            "Two imprisoned men build a friendship over decades while holding on to "
            "hope."
        ),
        poster="linear-gradient(135deg, #3e5151, #decba4, #2c3e50)",
    ),
]


@router.get("/movies", response_model=list[Movie])
async def list_movies(
    q: str | None = None,
    genre: str | None = None,
) -> list[Movie]:
    """Return the movie catalog. Optional filters are applied server-side."""
    results = MOVIES

    if q:
        normalized = q.strip().lower()
        results = [movie for movie in results if normalized in movie.title.lower()]

    if genre and genre.lower() != "all":
        results = [
            movie
            for movie in results
            if genre.lower() in (item.lower() for item in movie.genres)
        ]

    return results


@router.get("/movies/{movie_id}", response_model=Movie)
async def get_movie(movie_id: str) -> Movie:
    for movie in MOVIES:
        if movie.id == movie_id:
            return movie

    raise AppError(
        status_code=404,
        code="MOVIE_NOT_FOUND",
        message="That movie does not exist in the catalog.",
    )
