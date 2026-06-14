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


async def start_and_get_question(client, language="fr"):
    r = await client.post("/api/game/start", json={"language": language})
    session_id = r.json()["session_id"]
    q = await client.get("/api/game/question", params={"session_id": session_id})
    return session_id, q.json()


@pytest.mark.asyncio
async def test_correct_answer_returns_outcome_correct(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        session_id, question = await start_and_get_question(client)
        correct = question["answers"][
            session_store.get_session(session_id).current_exercise.correct_index
        ]
        r = await client.post("/api/game/answer", json={"session_id": session_id, "selected_answer": correct})
    data = r.json()
    assert data["outcome"] == "correct"
    assert data["correct"] is True


@pytest.mark.asyncio
async def test_correct_answer_awards_10_points(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        session_id, question = await start_and_get_question(client)
        correct = question["answers"][
            session_store.get_session(session_id).current_exercise.correct_index
        ]
        r = await client.post("/api/game/answer", json={"session_id": session_id, "selected_answer": correct})
    assert r.json()["score"] == 10


@pytest.mark.asyncio
async def test_correct_answer_includes_joke(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        session_id, question = await start_and_get_question(client)
        correct = question["answers"][
            session_store.get_session(session_id).current_exercise.correct_index
        ]
        r = await client.post("/api/game/answer", json={"session_id": session_id, "selected_answer": correct})
    data = r.json()
    assert data["joke"] is not None
    assert len(data["joke"]) > 0


@pytest.mark.asyncio
async def test_invalid_answer_returns_400(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        session_id, _ = await start_and_get_question(client)
        r = await client.post("/api/game/answer", json={"session_id": session_id, "selected_answer": "99h99"})
    assert r.status_code == 400
