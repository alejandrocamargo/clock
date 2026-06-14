import pytest

from app.models.session import GameSession
from app.services.joke_service import get_initial_joke_pool, next_joke
from app.core.content.jokes_fr import JOKES_FR
from app.core.content.jokes_es import JOKES_ES


def make_session(language: str) -> GameSession:
    pool = get_initial_joke_pool(language)
    return GameSession.create(language=language, joke_pool=pool)


class TestGetInitialJokePool:
    def test_french_pool_min_10(self):
        pool = get_initial_joke_pool("fr")
        assert len(pool) >= 10

    def test_spanish_pool_min_10(self):
        pool = get_initial_joke_pool("es")
        assert len(pool) >= 10

    def test_french_pool_same_content_as_source(self):
        pool = get_initial_joke_pool("fr")
        assert set(pool) == set(JOKES_FR)

    def test_spanish_pool_same_content_as_source(self):
        pool = get_initial_joke_pool("es")
        assert set(pool) == set(JOKES_ES)

    def test_returns_shuffled_copy(self):
        pool1 = get_initial_joke_pool("fr")
        pool2 = get_initial_joke_pool("fr")
        assert set(pool1) == set(pool2)


class TestNextJoke:
    def test_returns_string(self):
        session = make_session("fr")
        joke = next_joke(session)
        assert isinstance(joke, str)
        assert len(joke) > 0

    def test_no_repeats_until_pool_exhausted(self):
        session = make_session("fr")
        seen: set[str] = set()
        pool_size = len(session.joke_pool)
        for _ in range(pool_size):
            j = next_joke(session)
            assert j not in seen, f"Joke repeated before pool exhausted: {j}"
            seen.add(j)

    def test_reshuffles_after_exhaustion(self):
        session = make_session("fr")
        pool_size = len(session.joke_pool)
        for _ in range(pool_size):
            next_joke(session)
        assert session.joke_index == pool_size
        joke = next_joke(session)
        assert isinstance(joke, str)
        assert session.joke_index == 1

    def test_correct_language_fr(self):
        session = make_session("fr")
        jokes_seen = [next_joke(session) for _ in range(len(JOKES_FR))]
        assert set(jokes_seen) == set(JOKES_FR)

    def test_correct_language_es(self):
        session = make_session("es")
        jokes_seen = [next_joke(session) for _ in range(len(JOKES_ES))]
        assert set(jokes_seen) == set(JOKES_ES)
