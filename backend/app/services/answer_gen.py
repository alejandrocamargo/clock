import random

from app.models.session import ClockTime

_PHASE_3_MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]


def _format_time(hour: int, minute: int) -> str:
    return f"{hour}h{minute:02d}"


def _clamp_hour(hour: int) -> int:
    if hour < 1:
        return hour + 12
    if hour > 12:
        return hour - 12
    return hour


def _generate_phase1_distractors(correct: ClockTime) -> list[str]:
    candidates: set[str] = set()
    for delta in [-2, -1, 1, 2]:
        h = _clamp_hour(correct.hour + delta)
        candidates.add(_format_time(h, 0))
    candidates.discard(_format_time(correct.hour, correct.minute))
    return list(candidates)


def _generate_phase2_distractors(correct: ClockTime) -> list[str]:
    candidates: set[str] = set()
    alt_minute = 30 if correct.minute == 0 else 0
    for delta in [-1, 0, 1]:
        h = _clamp_hour(correct.hour + delta)
        candidates.add(_format_time(h, alt_minute))
        candidates.add(_format_time(h, correct.minute))
    candidates.discard(_format_time(correct.hour, correct.minute))
    return list(candidates)


def _generate_phase3_distractors(correct: ClockTime) -> list[str]:
    candidates: set[str] = set()
    correct_idx = _PHASE_3_MINUTES.index(correct.minute)
    for m_delta in [-3, -2, -1, 1, 2, 3]:
        m_idx = (correct_idx + m_delta) % len(_PHASE_3_MINUTES)
        m = _PHASE_3_MINUTES[m_idx]
        for h_delta in [-1, 0, 1]:
            h = _clamp_hour(correct.hour + h_delta)
            candidates.add(_format_time(h, m))
    candidates.discard(_format_time(correct.hour, correct.minute))
    return list(candidates)


def generate_answers(correct: ClockTime, phase: int) -> tuple[list[str], int]:
    correct_str = _format_time(correct.hour, correct.minute)

    if phase == 1:
        pool = _generate_phase1_distractors(correct)
    elif phase == 2:
        pool = _generate_phase2_distractors(correct)
    else:
        pool = _generate_phase3_distractors(correct)

    random.shuffle(pool)
    distractors = pool[:3]

    while len(distractors) < 3:
        h = _clamp_hour(correct.hour + len(distractors) + 1)
        candidate = _format_time(h, correct.minute)
        if candidate not in distractors and candidate != correct_str:
            distractors.append(candidate)

    answers = distractors + [correct_str]
    random.shuffle(answers)
    correct_index = answers.index(correct_str)
    return answers, correct_index
