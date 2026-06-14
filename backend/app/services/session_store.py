from app.models.session import GameSession, GameState
from app.services.joke_service import get_initial_joke_pool

_sessions: dict[str, GameSession] = {}


def create_session(language: str) -> GameSession:
    session = GameSession.create(
        language=language,
        joke_pool=get_initial_joke_pool(language),
    )
    _sessions[session.id] = session
    return session


def get_session(session_id: str) -> GameSession | None:
    return _sessions.get(session_id)


def update_session(session: GameSession) -> None:
    _sessions[session.id] = session


def delete_session(session_id: str) -> None:
    _sessions.pop(session_id, None)


def clear_all() -> None:
    """Test helper — clears all sessions."""
    _sessions.clear()
