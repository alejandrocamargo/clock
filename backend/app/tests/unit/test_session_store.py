import pytest

from app.models.session import GameState
from app.services import session_store


@pytest.fixture(autouse=True)
def clear_sessions():
    session_store.clear_all()
    yield
    session_store.clear_all()


class TestCreateSession:
    def test_returns_game_session(self):
        session = session_store.create_session("fr")
        assert session is not None

    def test_has_uuid_id(self):
        import uuid
        session = session_store.create_session("fr")
        parsed = uuid.UUID(session.id)
        assert str(parsed) == session.id

    def test_language_stored(self):
        session = session_store.create_session("es")
        assert session.language == "es"

    def test_initial_state_playing(self):
        session = session_store.create_session("fr")
        assert session.state == GameState.playing

    def test_initial_score_zero(self):
        session = session_store.create_session("fr")
        assert session.total_score == 0
        assert session.correct_count == 0


class TestGetSession:
    def test_get_returns_same_session(self):
        session = session_store.create_session("fr")
        fetched = session_store.get_session(session.id)
        assert fetched is not None
        assert fetched.id == session.id

    def test_unknown_id_returns_none(self):
        result = session_store.get_session("non-existent-id")
        assert result is None


class TestUpdateSession:
    def test_update_persists_changes(self):
        session = session_store.create_session("fr")
        session.total_score = 50
        session_store.update_session(session)
        fetched = session_store.get_session(session.id)
        assert fetched.total_score == 50


class TestDeleteSession:
    def test_delete_removes_session(self):
        session = session_store.create_session("fr")
        session_store.delete_session(session.id)
        assert session_store.get_session(session.id) is None

    def test_delete_unknown_is_noop(self):
        session_store.delete_session("does-not-exist")
