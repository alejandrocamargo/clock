import uuid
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
async def test_start_game_returns_200(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post("/api/game/start", json={"language": "fr"})
    assert response.status_code == 200


@pytest.mark.asyncio
async def test_start_game_returns_uuid(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post("/api/game/start", json={"language": "fr"})
    data = response.json()
    assert "session_id" in data
    parsed = uuid.UUID(data["session_id"])
    assert str(parsed) == data["session_id"]


@pytest.mark.asyncio
async def test_start_game_spanish(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post("/api/game/start", json={"language": "es"})
    assert response.status_code == 200
    assert "session_id" in response.json()


@pytest.mark.asyncio
async def test_start_game_invalid_language(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post("/api/game/start", json={"language": "de"})
    assert response.status_code == 422
