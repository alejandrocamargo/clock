from fastapi import APIRouter, HTTPException

from app.models.session import GameState
from app.schemas.game import (
    GameStateResponse,
    QuestionResponse,
    StartGameRequest,
    StartGameResponse,
    SubmitAnswerRequest,
    SubmitAnswerResponse,
)
from app.services import session_store
from app.services.answer_gen import generate_answers
from app.services.joke_service import next_joke
from app.services.score_service import calculate_score, is_victory
from app.services.time_gen import generate_time, get_difficulty_phase

router = APIRouter(prefix="/api/game", tags=["game"])


@router.post("/start", response_model=StartGameResponse)
async def start_game(request: StartGameRequest):
    session = session_store.create_session(request.language)
    return StartGameResponse(session_id=session.id)


@router.get("/question", response_model=QuestionResponse)
async def get_question(session_id: str):
    session = session_store.get_session(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")
    if session.state != GameState.playing:
        raise HTTPException(status_code=409, detail=f"Game is not in playing state: {session.state}")

    phase = get_difficulty_phase(session.exercise_number)
    clock_time = generate_time(session.exercise_number)
    answers, correct_index = generate_answers(clock_time, phase)

    from app.models.session import Exercise
    session.current_exercise = Exercise(
        clock_time=clock_time,
        answers=answers,
        correct_index=correct_index,
        attempt=1,
    )
    session.difficulty_phase = phase
    session_store.update_session(session)

    return QuestionResponse(
        hour=clock_time.hour,
        minute=clock_time.minute,
        answers=answers,
        exercise_number=session.exercise_number,
        difficulty_phase=phase,
    )


@router.post("/answer", response_model=SubmitAnswerResponse)
async def submit_answer(request: SubmitAnswerRequest):
    session = session_store.get_session(request.session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")
    if session.state in (GameState.game_over, GameState.victory):
        raise HTTPException(status_code=409, detail="Game is already over")
    if session.current_exercise is None:
        raise HTTPException(status_code=409, detail="No active exercise — call GET /api/game/question first")

    exercise = session.current_exercise
    if request.selected_answer not in exercise.answers:
        raise HTTPException(status_code=400, detail="Invalid answer: not one of the presented options")

    correct_str = exercise.answers[exercise.correct_index]
    is_correct = request.selected_answer == correct_str

    if is_correct:
        session.correct_count += 1
        session.total_score = calculate_score(session.correct_count)
        joke = next_joke(session)
        session.current_exercise = None

        if is_victory(session.correct_count):
            session.state = GameState.victory
            session_store.update_session(session)
            return SubmitAnswerResponse(
                correct=True,
                outcome="victory",
                score=session.total_score,
                correct_count=session.correct_count,
                joke=joke,
                final_score=session.total_score,
            )

        session.exercise_number += 1
        session_store.update_session(session)
        return SubmitAnswerResponse(
            correct=True,
            outcome="correct",
            score=session.total_score,
            correct_count=session.correct_count,
            joke=joke,
            final_score=None,
        )

    # Wrong answer
    if exercise.attempt == 1:
        exercise.attempt = 2
        session_store.update_session(session)
        return SubmitAnswerResponse(
            correct=False,
            outcome="retry",
            score=session.total_score,
            correct_count=session.correct_count,
            joke=None,
            final_score=None,
        )

    # Second wrong answer — game over
    session.state = GameState.game_over
    session.current_exercise = None
    session_store.update_session(session)
    return SubmitAnswerResponse(
        correct=False,
        outcome="game_over",
        score=session.total_score,
        correct_count=session.correct_count,
        joke=None,
        final_score=session.total_score,
    )


@router.get("/state", response_model=GameStateResponse)
async def get_game_state(session_id: str):
    session = session_store.get_session(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")

    current_exercise = None
    if session.current_exercise is not None:
        ex = session.current_exercise
        current_exercise = QuestionResponse(
            hour=ex.clock_time.hour,
            minute=ex.clock_time.minute,
            answers=ex.answers,
            exercise_number=session.exercise_number,
            difficulty_phase=session.difficulty_phase,
        )

    return GameStateResponse(
        state=session.state.value,
        score=session.total_score,
        correct_count=session.correct_count,
        exercise_number=session.exercise_number,
        difficulty_phase=session.difficulty_phase,
        language=session.language,
        current_exercise=current_exercise,
    )
