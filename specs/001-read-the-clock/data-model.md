# Data Model: Read the Clock

**Date**: 2026-06-15
**Feature**: [spec.md](spec.md) | **Plan**: [plan.md](plan.md)

---

## Overview

All data is ephemeral. The backend holds session state in memory for the duration of a
game session. No data is written to disk or a database. The frontend stores only the
`sessionId` string in localStorage for resume-on-return support.

---

## Backend Models

### ClockTime

Represents a single displayed time on the analog clock.

| Field | Type | Constraints |
|-------|------|-------------|
| `hour` | `int` | 1–12 inclusive |
| `minute` | `int` | Must be a multiple of 5: {0, 5, 10, ..., 55} |

**Validation rule**: `minute % 5 == 0` and `0 ≤ minute ≤ 55`.

**Display format**: `"{hour}h{minute:02d}"` → `"3h15"`, `"7h00"`, `"11h30"`.

---

### Exercise

Represents a single question presented to the child. Created fresh for each exercise.

| Field | Type | Constraints |
|-------|------|-------------|
| `clock_time` | `ClockTime` | See above |
| `answers` | `list[str]` | Exactly 4 items; display-format strings; all distinct |
| `correct_index` | `int` | 0–3; index into `answers` that is the correct answer |
| `attempt` | `int` | 1 (first attempt) or 2 (retry after first wrong answer) |

**Invariants**:
- `answers[correct_index]` == formatted `clock_time`.
- All four answer strings are distinct.
- `attempt` starts at 1; incremented to 2 on first wrong answer; exercise ends after 2.

---

### GameSession

Represents the full state of an active game. One instance per `sessionId`.

| Field | Type | Constraints / Notes |
|-------|------|----------------------|
| `id` | `str` | UUID v4; generated at session start |
| `language` | `str` | `"fr"` or `"es"` |
| `state` | `GameState` | See enum below |
| `correct_count` | `int` | 0–10; incremented on each correct answer |
| `total_score` | `int` | 0–100; `correct_count × 10` |
| `exercise_number` | `int` | 1–10; current exercise index (1-based) |
| `difficulty_phase` | `int` | 1, 2, or 3; derived from `exercise_number` |
| `current_exercise` | `Exercise \| None` | `None` between exercises or on game-over/victory |
| `joke_pool` | `list[str]` | Shuffled joke list for selected language (min 10) |
| `joke_index` | `int` | Current pointer into `joke_pool`; resets on exhaustion |
| `created_at` | `datetime` | UTC timestamp; used for future session TTL eviction |

**GameState enum**: `"playing"` | `"game_over"` | `"victory"`

**Derived field rule**:
```
difficulty_phase = 1 if exercise_number <= 3
                   else 2 if exercise_number <= 6
                   else 3
```

**Victory condition**: `correct_count == 10` → state transitions to `"victory"`.

**Game-over condition**: second wrong answer on any single exercise → state transitions
to `"game_over"`.

---

### Joke (static content, not a DB entity)

Jokes are pre-written plain strings in `backend/app/core/content/jokes_fr.py` and
`jokes_es.py`. They are loaded once at startup.

| Field | Type | Notes |
|-------|------|-------|
| `text` | `str` | Full joke: setup + punchline in one string |
| `language` | `str` | `"fr"` or `"es"` — inferred from the file |

**Minimum pool size**: 10 per language. Recommended: 15–20 for variety in multi-session play.

---

## API Request / Response Schemas

### StartGameRequest

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `language` | `str` | ✅ | `"fr"` or `"es"` |

### StartGameResponse

| Field | Type | Notes |
|-------|------|-------|
| `session_id` | `str` | UUID; client stores in localStorage |

---

### QuestionResponse

| Field | Type | Notes |
|-------|------|-------|
| `hour` | `int` | 1–12 |
| `minute` | `int` | Multiple of 5 |
| `answers` | `list[str]` | 4 display-format strings in random order |
| `exercise_number` | `int` | 1–10 (for progress display) |
| `difficulty_phase` | `int` | 1, 2, or 3 |

---

### SubmitAnswerRequest

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `session_id` | `str` | ✅ | UUID from start |
| `selected_answer` | `str` | ✅ | One of the 4 answer strings |

### SubmitAnswerResponse

| Field | Type | Always present | Notes |
|-------|------|----------------|-------|
| `correct` | `bool` | ✅ | |
| `outcome` | `str` | ✅ | `"correct"` \| `"retry"` \| `"game_over"` \| `"victory"` |
| `score` | `int` | ✅ | Current total score after this answer |
| `correct_count` | `int` | ✅ | |
| `joke` | `str \| null` | Only when `outcome == "correct"` | Text for TTS |
| `final_score` | `int \| null` | Only when `outcome` is `"game_over"` or `"victory"` | |

**Outcome semantics**:
- `"correct"` — answer correct; next `GET /api/game/question` fetches next exercise.
- `"retry"` — first wrong answer; same exercise, `attempt` is now 2.
- `"game_over"` — second wrong answer; session state = `"game_over"`; show final score.
- `"victory"` — 10th correct answer; session state = `"victory"`; show victory screen.

---

### GameStateResponse (for session recovery)

| Field | Type | Notes |
|-------|------|-------|
| `state` | `str` | `"playing"` \| `"game_over"` \| `"victory"` |
| `score` | `int` | |
| `correct_count` | `int` | |
| `exercise_number` | `int` | |
| `difficulty_phase` | `int` | |
| `language` | `str` | |
| `current_exercise` | `QuestionResponse \| null` | Re-delivers the active exercise |

---

## Frontend State

The frontend holds a React Context (`GameContext`) with the following shape:

| Field | Type | Notes |
|-------|------|-------|
| `sessionId` | `string \| null` | Stored in localStorage |
| `language` | `"fr" \| "es"` | Set on language selection screen |
| `gameState` | `"idle" \| "playing" \| "feedback" \| "game_over" \| "victory"` | UI state machine |
| `currentQuestion` | `QuestionResponse \| null` | Active exercise data from backend |
| `score` | `number` | Mirrors backend score |
| `correctCount` | `number` | 0–10 |
| `exerciseNumber` | `number` | 1–10 |
| `muted` | `boolean` | Persisted in localStorage |
| `lastOutcome` | `"correct" \| "retry" \| "game_over" \| "victory" \| null` | Drives overlay display |

**Frontend state machine transitions**:
```
idle          → playing     (language selected, session started)
playing       → feedback    (answer submitted; any outcome)
feedback      → playing     (celebration/encouragement animation complete → next question)
feedback      → game_over   (outcome == "game_over")
feedback      → victory     (outcome == "victory")
game_over     → idle        (restart button tapped)
victory       → idle        (restart button tapped)
```

---

## Entity Relationships

```
GameSession 1──1 Exercise (current_exercise, nullable)
Exercise    1──1 ClockTime
Exercise    1──4 Answer (strings, embedded in answers list)
GameSession 1──N Joke (joke_pool, ordered list for current session)
```
