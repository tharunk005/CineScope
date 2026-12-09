from typing import Annotated

from fastapi import APIRouter, Depends, Header, Response, status
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppError
from app.database.session import get_db
from app.models.watchlist import WatchlistEntry
from app.routers.movies import MOVIES
from app.schemas.movie import Movie
from app.schemas.watchlist import WatchlistItem

router = APIRouter(prefix="/watchlist", tags=["watchlist"])


def get_client_id(
    x_client_id: Annotated[str | None, Header(alias="X-Client-Id")] = None,
) -> str:
    """Identify the anonymous browser that owns a watchlist."""
    if not x_client_id or len(x_client_id) < 8:
        raise AppError(
            status_code=400,
            code="CLIENT_ID_REQUIRED",
            message="Provide an X-Client-Id header with at least 8 characters.",
        )
    return x_client_id


def find_movie(movie_id: str) -> Movie:
    for movie in MOVIES:
        if movie.id == movie_id:
            return movie

    raise AppError(
        status_code=404,
        code="MOVIE_NOT_FOUND",
        message="That movie does not exist in the catalog.",
    )


@router.get("", response_model=list[WatchlistItem])
async def list_watchlist(
    client_id: Annotated[str, Depends(get_client_id)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> list[WatchlistItem]:
    result = await db.execute(
        select(WatchlistEntry)
        .where(WatchlistEntry.client_id == client_id)
        .order_by(WatchlistEntry.created_at.desc())
    )
    entries = result.scalars().all()

    items: list[WatchlistItem] = []
    for entry in entries:
        try:
            movie = find_movie(entry.movie_id)
        except AppError:
            # The catalog changed and no longer contains this movie.
            continue
        items.append(WatchlistItem(movie=movie, added_at=entry.created_at))

    return items


@router.post("/{movie_id}", response_model=WatchlistItem, status_code=201)
async def add_to_watchlist(
    movie_id: str,
    client_id: Annotated[str, Depends(get_client_id)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> WatchlistItem:
    movie = find_movie(movie_id)

    existing = await db.scalar(
        select(WatchlistEntry).where(
            WatchlistEntry.client_id == client_id,
            WatchlistEntry.movie_id == movie_id,
        )
    )
    if existing:
        return WatchlistItem(movie=movie, added_at=existing.created_at)

    entry = WatchlistEntry(client_id=client_id, movie_id=movie_id)
    db.add(entry)
    await db.flush()
    await db.refresh(entry)

    return WatchlistItem(movie=movie, added_at=entry.created_at)


@router.delete("/{movie_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_from_watchlist(
    movie_id: str,
    client_id: Annotated[str, Depends(get_client_id)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Response:
    await db.execute(
        delete(WatchlistEntry).where(
            WatchlistEntry.client_id == client_id,
            WatchlistEntry.movie_id == movie_id,
        )
    )
    return Response(status_code=status.HTTP_204_NO_CONTENT)
