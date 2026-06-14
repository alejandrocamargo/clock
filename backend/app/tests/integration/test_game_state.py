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


@pytest.mark.asyncio
async def test_state_returns_session_data(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        r = await client.post("/api/game/start", json={"language": "fr"})
        session_id = r.json()["session_id"]
        await client.get("/api/game/question", params={"session_id": session_id})
        r = await client.get("/api/game/state", params={"session_id": session_id})
    data = r.json()
    assert data["state"] == "playing"
    assert data["score"] == 0
    assert data["language"] == "fr"
    assert data["current_exercise"] is not None


@pytest.mark.asyncio
async def test_state_includes_current_exercise(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        r = await client.post("/api/game/start", json={"language": "fr"})
        session_id = r.json()["session_id"]
        await client.get("/api/game/question", params={"session_id": session_id})
        r = await client.get("/api/game/state", params={"session_id": session_id})
    exercise = r.json()["current_exercise"]
    assert "hour" in exercise and "minute" in exercise and "answers" in exercise


@pytest.mark.asyncio
async def test_state_unknown_session_returns_404(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        r = await client.get("/api/game/state", params={"session_id": "nonexistent"})
    assert r.status_code == 404
