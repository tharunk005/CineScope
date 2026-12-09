from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_list_movies_returns_catalog() -> None:
    response = client.get("/api/movies")

    assert response.status_code == 200
    body = response.json()
    assert len(body) >= 10
    assert {"id", "title", "year", "genres", "poster"} <= set(body[0])


def test_list_movies_filters_by_title() -> None:
    response = client.get("/api/movies", params={"q": "inception"})

    assert response.status_code == 200
    body = response.json()
    assert [movie["id"] for movie in body] == ["inception"]


def test_list_movies_filters_by_genre() -> None:
    response = client.get("/api/movies", params={"genre": "Animation"})

    assert response.status_code == 200
    body = response.json()
    assert body
    assert all("Animation" in movie["genres"] for movie in body)


def test_get_movie_returns_404_for_unknown_id() -> None:
    response = client.get("/api/movies/not-a-real-movie")

    assert response.status_code == 404
    assert response.json()["error"]["code"] == "MOVIE_NOT_FOUND"


def test_cors_allows_local_frontend() -> None:
    response = client.get(
        "/api/movies",
        headers={"Origin": "http://localhost:3000"},
    )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://localhost:3000"
