import random

from app.models.session import ClockTime

_PHASE_1_MINUTES = [0]
_PHASE_2_MINUTES = [0, 30]
_PHASE_3_MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]


def get_difficulty_phase(exercise_number: int) -> int:
    if exercise_number <= 3:
        return 1
    if exercise_number <= 6:
        return 2
    return 3


def get_allowed_minutes(exercise_number: int) -> list[int]:
    phase = get_difficulty_phase(exercise_number)
    if phase == 1:
        return _PHASE_1_MINUTES
    if phase == 2:
        return _PHASE_2_MINUTES
    return _PHASE_3_MINUTES


def generate_time(exercise_number: int) -> ClockTime:
    hour = random.randint(1, 12)
    minute = random.choice(get_allowed_minutes(exercise_number))
    return ClockTime(hour=hour, minute=minute)
