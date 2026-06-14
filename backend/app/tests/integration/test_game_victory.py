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


async def answer_correctly_once(client, session_id: str):
    await client.get("/api/game/question", params={"session_id": session_id})
    session = session_store.get_session(session_id)
    correct = session.current_exercise.answers[session.current_exercise.correct_index]
    r = await client.post("/api/game/answer", json={"session_id": session_id, "selected_answer": correct})
    return r.json()


@pytest.mark.asyncio
async def test_10th_correct_returns_victory(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        r = await client.post("/api/game/start", json={"language": "fr"})
        session_id = r.json()["session_id"]
        for _ in range(9):
            data = await answer_correctly_once(client, session_id)
            assert data["outcome"] == "correct"
        data = await answer_correctly_once(client, session_id)
    assert data["outcome"] == "victory"
    assert data["final_score"] == 100


@pytest.mark.asyncio
async def test_victory_score_is_100(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        r = await client.post("/api/game/start", json={"language": "fr"})
        session_id = r.json()["session_id"]
        for _ in range(10):
            data = await answer_correctly_once(client, session_id)
    assert data["score"] == 100
    assert data["correct_count"] == 10


@pytest.mark.asyncio
async def test_question_after_victory_returns_409(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        r = await client.post("/api/game/start", json={"language": "fr"})
        session_id = r.json()["session_id"]
        for _ in range(10):
            await answer_correctly_once(client, session_id)
        r = await client.get("/api/game/question", params={"session_id": session_id})
    assert r.status_code == 409
