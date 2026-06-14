from __future__ import annotations

import uuid
from datetime import datetime, timezone
from enum import Enum

from pydantic import BaseModel, field_validator


class ClockTime(BaseModel):
    hour: int
    minute: int

    @field_validator("hour")
    @classmethod
    def validate_hour(cls, v: int) -> int:
        if not 1 <= v <= 12:
            raise ValueError(f"hour must be 1–12, got {v}")
        return v

    @field_validator("minute")
    @classmethod
    def validate_minute(cls, v: int) -> int:
        if v % 5 != 0 or not 0 <= v <= 55:
            raise ValueError(f"minute must be a multiple of 5 in 0–55, got {v}")
        return v

    def display(self) -> str:
        return f"{self.hour}h{self.minute:02d}"


class Exercise(BaseModel):
    clock_time: ClockTime
    answers: list[str]
    correct_index: int
    attempt: int = 1


class GameState(str, Enum):
    playing = "playing"
    game_over = "game_over"
    victory = "victory"


class GameSession(BaseModel):
    id: str
    language: str
    state: GameState
    correct_count: int
    total_score: int
    exercise_number: int
    difficulty_phase: int
    current_exercise: Exercise | None
    joke_pool: list[str]
    joke_index: int
    created_at: datetime

    @classmethod
    def create(cls, language: str, joke_pool: list[str]) -> "GameSession":
        return cls(
            id=str(uuid.uuid4()),
            language=language,
            state=GameState.playing,
            correct_count=0,
            total_score=0,
            exercise_number=1,
            difficulty_phase=1,
            current_exercise=None,
            joke_pool=joke_pool,
            joke_index=0,
            created_at=datetime.now(timezone.utc),
        )
