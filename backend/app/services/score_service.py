from app.services.time_gen import get_difficulty_phase


def calculate_score(correct_count: int) -> int:
    return correct_count * 10


def is_victory(correct_count: int) -> bool:
    return correct_count == 10
