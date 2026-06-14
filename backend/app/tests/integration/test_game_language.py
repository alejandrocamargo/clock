import pytest
from httpx import AsyncClient, ASGITransport

from app.main import app
from app.core.content.jokes_es import JOKES_ES
from app.core.content.jokes_fr import JOKES_FR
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
async def test_spanish_session_joke_is_spanish(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        r = await client.post("/api/game/start", json={"language": "es"})
        session_id = r.json()["session_id"]
        await client.get("/api/game/question", params={"session_id": session_id})
        session = session_store.get_session(session_id)
        correct = session.current_exercise.answers[session.current_exercise.correct_index]
        r = await client.post("/api/game/answer", json={"session_id": session_id, "selected_answer": correct})
    data = r.json()
    assert data["joke"] in JOKES_ES


@pytest.mark.asyncio
async def test_french_session_joke_is_french(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        r = await client.post("/api/game/start", json={"language": "fr"})
        session_id = r.json()["session_id"]
        await client.get("/api/game/question", params={"session_id": session_id})
        session = session_store.get_session(session_id)
        correct = session.current_exercise.answers[session.current_exercise.correct_index]
        r = await client.post("/api/game/answer", json={"session_id": session_id, "selected_answer": correct})
    data = r.json()
    assert data["joke"] in JOKES_FR


@pytest.mark.asyncio
async def test_state_endpoint_returns_correct_language(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        r = await client.post("/api/game/start", json={"language": "es"})
        session_id = r.json()["session_id"]
        await client.get("/api/game/question", params={"session_id": session_id})
        r = await client.get("/api/game/state", params={"session_id": session_id})
    assert r.json()["language"] == "es"
