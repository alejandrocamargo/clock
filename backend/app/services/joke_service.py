import random

from app.core.content.jokes_es import JOKES_ES
from app.core.content.jokes_fr import JOKES_FR
from app.models.session import GameSession


def get_initial_joke_pool(language: str) -> list[str]:
    pool = list(JOKES_FR if language == "fr" else JOKES_ES)
    random.shuffle(pool)
    return pool


def next_joke(session: GameSession) -> str:
    if session.joke_index >= len(session.joke_pool):
        random.shuffle(session.joke_pool)
        session.joke_index = 0
    joke = session.joke_pool[session.joke_index]
    session.joke_index += 1
    return joke
