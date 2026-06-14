import pytest

from app.models.session import ClockTime
from app.services.answer_gen import generate_answers


def make_time(hour: int, minute: int) -> ClockTime:
    return ClockTime(hour=hour, minute=minute)


class TestGenerateAnswers:
    def test_exactly_4_answers(self):
        answers, _ = generate_answers(make_time(3, 0), phase=1)
        assert len(answers) == 4

    def test_all_distinct(self):
        for _ in range(20):
            answers, _ = generate_answers(make_time(6, 0), phase=1)
            assert len(set(answers)) == 4

    def test_correct_index_in_range(self):
        for _ in range(20):
            _, idx = generate_answers(make_time(3, 0), phase=1)
            assert 0 <= idx <= 3

    def test_correct_answer_matches_time(self):
        for _ in range(20):
            t = make_time(3, 15)
            answers, idx = generate_answers(t, phase=3)
            assert answers[idx] == "3h15"

    def test_phase_1_distractors_use_minute_zero(self):
        for _ in range(30):
            answers, idx = generate_answers(make_time(5, 0), phase=1)
            for i, a in enumerate(answers):
                _, m = a.split("h")
                assert int(m) == 0, f"Phase 1 distractor has non-zero minute: {a}"

    def test_phase_2_distractors_use_only_0_or_30(self):
        for _ in range(30):
            answers, _ = generate_answers(make_time(5, 0), phase=2)
            for a in answers:
                _, m = a.split("h")
                assert int(m) in {0, 30}, f"Phase 2 distractor has invalid minute: {a}"

    def test_correct_index_varies(self):
        positions = {generate_answers(make_time(3, 0), phase=1)[1] for _ in range(100)}
        assert len(positions) > 1
