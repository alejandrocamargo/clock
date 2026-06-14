import pytest

from app.services.score_service import calculate_score, is_victory
from app.services.time_gen import get_difficulty_phase


class TestCalculateScore:
    def test_zero_correct(self):
        assert calculate_score(0) == 0

    def test_one_correct(self):
        assert calculate_score(1) == 10

    def test_five_correct(self):
        assert calculate_score(5) == 50

    def test_ten_correct(self):
        assert calculate_score(10) == 100


class TestIsVictory:
    def test_victory_at_10(self):
        assert is_victory(10) is True

    def test_not_victory_at_9(self):
        assert is_victory(9) is False

    def test_not_victory_at_0(self):
        assert is_victory(0) is False

    def test_not_victory_at_5(self):
        assert is_victory(5) is False


class TestGetDifficultyPhase:
    def test_exercise_1_phase_1(self):
        assert get_difficulty_phase(1) == 1

    def test_exercise_3_phase_1(self):
        assert get_difficulty_phase(3) == 1

    def test_exercise_4_phase_2(self):
        assert get_difficulty_phase(4) == 2

    def test_exercise_6_phase_2(self):
        assert get_difficulty_phase(6) == 2

    def test_exercise_7_phase_3(self):
        assert get_difficulty_phase(7) == 3

    def test_exercise_10_phase_3(self):
        assert get_difficulty_phase(10) == 3
