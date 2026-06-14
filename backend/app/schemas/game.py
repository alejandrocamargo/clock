from typing import Literal

from pydantic import BaseModel, Field


class StartGameRequest(BaseModel):
    language: Literal["fr", "es"] = Field(..., description="Language for all content", examples=["fr"])


class StartGameResponse(BaseModel):
    session_id: str = Field(..., description="UUID; client stores in localStorage")


class QuestionResponse(BaseModel):
    hour: int = Field(..., ge=1, le=12, description="Hour 1–12")
    minute: int = Field(..., description="Multiple of 5 (0–55)")
    answers: list[str] = Field(..., min_length=4, max_length=4, description="4 display-format strings")
    exercise_number: int = Field(..., ge=1, le=10)
    difficulty_phase: int = Field(..., ge=1, le=3)


class SubmitAnswerRequest(BaseModel):
    session_id: str = Field(..., description="UUID from /api/game/start")
    selected_answer: str = Field(..., description="One of the 4 answer strings from QuestionResponse")


class SubmitAnswerResponse(BaseModel):
    correct: bool
    outcome: Literal["correct", "retry", "game_over", "victory"]
    score: int = Field(..., ge=0, le=100)
    correct_count: int = Field(..., ge=0, le=10)
    joke: str | None = Field(None, description="Full joke text for TTS; present only on correct/victory")
    final_score: int | None = Field(None, description="Present only on game_over/victory")


class GameStateResponse(BaseModel):
    state: Literal["playing", "game_over", "victory"]
    score: int
    correct_count: int
    exercise_number: int
    difficulty_phase: int
    language: Literal["fr", "es"]
    current_exercise: QuestionResponse | None = None
