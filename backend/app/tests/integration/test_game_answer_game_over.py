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
    return next(a for i, a in enumerate(ex.answers) if i != ex.correct_index)


@pytest.mark.asyncio
async def test_second_wrong_returns_game_over(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        r = await client.post("/api/game/start", json={"language": "fr"})
        session_id = r.json()["session_id"]
        await client.get("/api/game/question", params={"session_id": session_id})
        wrong = await get_wrong_answer(session_id)
        await client.post("/api/game/answer", json={"session_id": session_id, "selected_answer": wrong})
        wrong2 = await get_wrong_answer(session_id)
        r = await client.post("/api/game/answer", json={"session_id": session_id, "selected_answer": wrong2})
    data = r.json()
    assert data["outcome"] == "game_over"
    assert data["correct"] is False


@pytest.mark.asyncio
async def test_game_over_includes_final_score(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        r = await client.post("/api/game/start", json={"language": "fr"})
        session_id = r.json()["session_id"]
        await client.get("/api/game/question", params={"session_id": session_id})
        wrong = await get_wrong_answer(session_id)
        await client.post("/api/game/answer", json={"session_id": session_id, "selected_answer": wrong})
        wrong2 = await get_wrong_answer(session_id)
        r = await client.post("/api/game/answer", json={"session_id": session_id, "selected_answer": wrong2})
    data = r.json()
    assert data["final_score"] == 0


@pytest.mark.asyncio
async def test_question_after_game_over_returns_409(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        r = await client.post("/api/game/start", json={"language": "fr"})
        session_id = r.json()["session_id"]
        await client.get("/api/game/question", params={"session_id": session_id})
        wrong = await get_wrong_answer(session_id)
        await client.post("/api/game/answer", json={"session_id": session_id, "selected_answer": wrong})
        wrong2 = await get_wrong_answer(session_id)
        await client.post("/api/game/answer", json={"session_id": session_id, "selected_answer": wrong2})
        r = await client.get("/api/game/question", params={"session_id": session_id})
    assert r.status_code == 409
