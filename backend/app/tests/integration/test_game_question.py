import pytest
from httpx import AsyncClient, ASGITransport

from app.main import app
from app.services import session_store


@pytest.fixture(autouse=True)
def clear():
    session_store.clear_all()
    yield
    session_store.clear_all()


@pytest.fixture
def transport():
    return ASGITransport(app=app)


async def start_session(client, language="fr"):
    r = await client.post("/api/game/start", json={"language": language})
    return r.json()["session_id"]


@pytest.mark.asyncio
async def test_get_question_returns_200(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        session_id = await start_session(client)
        response = await client.get("/api/game/question", params={"session_id": session_id})
    assert response.status_code == 200


@pytest.mark.asyncio
async def test_question_has_required_fields(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        session_id = await start_session(client)
        response = await client.get("/api/game/question", params={"session_id": session_id})
    data = response.json()
    assert "hour" in data and "minute" in data and "answers" in data
    assert "exercise_number" in data and "difficulty_phase" in data


@pytest.mark.asyncio
async def test_question_exactly_4_answers(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        session_id = await start_session(client)
        response = await client.get("/api/game/question", params={"session_id": session_id})
    assert len(response.json()["answers"]) == 4


@pytest.mark.asyncio
async def test_phase1_minute_always_zero(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        session_id = await start_session(client)
        for _ in range(5):
            r = await client.get("/api/game/question", params={"session_id": session_id})
            data = r.json()
            if data["difficulty_phase"] == 1:
                assert data["minute"] == 0


@pytest.mark.asyncio
async def test_hour_in_range(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        session_id = await start_session(client)
        r = await client.get("/api/game/question", params={"session_id": session_id})
    assert 1 <= r.json()["hour"] <= 12


@pytest.mark.asyncio
async def test_unknown_session_returns_404(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/game/question", params={"session_id": "nonexistent"})
    assert response.status_code == 404
