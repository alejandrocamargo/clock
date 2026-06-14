import pytest

from app.services.time_gen import (
    generate_time,
    get_allowed_minutes,
    get_difficulty_phase,
)


class TestGetDifficultyPhase:
    def test_exercise_1_is_phase_1(self):
        assert get_difficulty_phase(1) == 1

    def test_exercise_3_is_phase_1(self):
        assert get_difficulty_phase(3) == 1

    def test_exercise_4_is_phase_2(self):
        assert get_difficulty_phase(4) == 2

    def test_exercise_6_is_phase_2(self):
        assert get_difficulty_phase(6) == 2

    def test_exercise_7_is_phase_3(self):
        assert get_difficulty_phase(7) == 3

    def test_exercise_10_is_phase_3(self):
        assert get_difficulty_phase(10) == 3


class TestGetAllowedMinutes:
    def test_phase_1_only_zero(self):
        assert get_allowed_minutes(1) == [0]
        assert get_allowed_minutes(2) == [0]
        assert get_allowed_minutes(3) == [0]

    def test_phase_2_zero_and_thirty(self):
        assert set(get_allowed_minutes(4)) == {0, 30}
        assert set(get_allowed_minutes(6)) == {0, 30}

    def test_phase_3_all_multiples_of_5(self):
        expected = {0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55}
        assert set(get_allowed_minutes(7)) == expected
        assert set(get_allowed_minutes(10)) == expected


class TestGenerateTime:
    def test_hour_in_range(self):
        for _ in range(100):
            t = generate_time(1)
            assert 1 <= t.hour <= 12

    def test_phase_1_minute_always_zero(self):
        for _ in range(50):
            t = generate_time(1)
            assert t.minute == 0
        for _ in range(50):
            t = generate_time(3)
            assert t.minute == 0

    def test_phase_2_minute_zero_or_thirty(self):
        minutes = {generate_time(4).minute for _ in range(100)}
        assert minutes <= {0, 30}

    def test_phase_3_minute_multiple_of_5(self):
        for _ in range(100):
            t = generate_time(7)
            assert t.minute % 5 == 0
            assert 0 <= t.minute <= 55

    def test_phase_3_covers_variety(self):
        minutes = {generate_time(10).minute for _ in range(200)}
        assert len(minutes) > 1
