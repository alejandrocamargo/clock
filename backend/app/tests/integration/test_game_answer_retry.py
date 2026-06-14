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


async def get_wrong_answer(session_id: str) -> str:
    session = session_store.get_session(session_id)
    ex = session.current_exercise
    wrong = next(a for i, a in enumerate(ex.answers) if i != ex.correct_index)
    return wrong


@pytest.mark.asyncio
async def test_first_wrong_returns_retry(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        r = await client.post("/api/game/start", json={"language": "fr"})
        session_id = r.json()["session_id"]
        await client.get("/api/game/question", params={"session_id": session_id})
        wrong = await get_wrong_answer(session_id)
        r = await client.post("/api/game/answer", json={"session_id": session_id, "selected_answer": wrong})
    data = r.json()
    assert data["outcome"] == "retry"
    assert data["correct"] is False


@pytest.mark.asyncio
async def test_retry_has_no_joke(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        r = await client.post("/api/game/start", json={"language": "fr"})
        session_id = r.json()["session_id"]
        await client.get("/api/game/question", params={"session_id": session_id})
        wrong = await get_wrong_answer(session_id)
        r = await client.post("/api/game/answer", json={"session_id": session_id, "selected_answer": wrong})
    assert r.json()["joke"] is None


@pytest.mark.asyncio
async def test_retry_score_unchanged(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        r = await client.post("/api/game/start", json={"language": "fr"})
        session_id = r.json()["session_id"]
        await client.get("/api/game/question", params={"session_id": session_id})
        wrong = await get_wrong_answer(session_id)
        r = await client.post("/api/game/answer", json={"session_id": session_id, "selected_answer": wrong})
    assert r.json()["score"] == 0
