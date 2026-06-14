# Quickstart Validation Guide: Read the Clock

**Date**: 2026-06-15
**Purpose**: Runnable scenarios to validate the feature works end-to-end.
**References**: [data-model.md](data-model.md) | [contracts/api-openapi.yaml](contracts/api-openapi.yaml)

---

## Prerequisites

- Node.js 20+ and npm installed.
- Python 3.12+ and pip installed.
- A tablet or browser with French/Spanish TTS voice installed (iOS Safari or Chrome).

---

## Setup

### Backend

```bash
cd backend
pip install -e ".[dev]"
uvicorn app.main:app --reload --port 8000
```

Verify backend is running:

```bash
curl http://localhost:8000/docs
# Should return Swagger UI HTML
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:5173
```

---

## Validation Scenarios

### Scenario 1 — Happy Path: Full 10-Exercise Winning Session

**Goal**: Verify the complete success flow and victory screen.

**Steps**:

1. Open the app in a tablet browser (landscape).
2. Verify the language selector appears. Select "Français".
3. Verify the game screen shows:
   - An analog clock with numbers 1–12, hour hand, and minute hand.
   - Exactly 4 large answer buttons.
   - Score displaying 0 and progress "1 / 10".
4. Verify the minute displayed is 0 (full hour, Phase 1, exercises 1–3).
5. Tap the correct answer.
6. **Expected**: Celebration animation plays; Monkey mascot appears; voice announces the
   time, then a congratulation, then a joke (if TTS available); score shows +10; next
   exercise loads automatically.
7. Repeat until exercise 4. Verify minutes can now be 0 or 30 (Phase 2).
8. Repeat until exercise 7. Verify any multiple of 5 can appear (Phase 3).
9. Complete all 10 exercises correctly.
10. **Expected**: Victory screen with fireworks, dancing animals, score = 100. Voice says
    "Félicitations ! Tu sais lire l'heure !". Restart button visible.

**API trace**:
```
POST /api/game/start {"language": "fr"} → {"session_id": "..."}
GET  /api/game/question?session_id=...  → {"hour": X, "minute": 0, ...}
POST /api/game/answer  {...}            → {"correct": true, "outcome": "correct", "joke": "..."}
[× 10]
POST /api/game/answer  (10th)          → {"outcome": "victory", "final_score": 100}
```

---

### Scenario 2 — Failure Flow: Two Wrong Answers

**Goal**: Verify the retry mechanic, fart sound, poop character, and game-over screen.

**Steps**:

1. Start a new session in Spanish ("Español").
2. On exercise 1, deliberately tap a wrong answer.
3. **Expected**: Encouraging message appears ("¡Casi!" or equivalent); Turtle mascot with
   gentle animation; no score change; same clock still showing; answer buttons still visible.
4. Tap a different wrong answer (second attempt).
5. **Expected**:
   - Fart sound plays.
   - Friendly cartoon poop character appears with silly animation.
   - Message: "¡Ups! El caca gracioso ganó esta vez!" (Spanish equivalent).
   - Game ends.
   - Screen shows final score (0) and a "Restart" / "Volver a jugar" button.

**API trace**:
```
POST /api/game/start {"language": "es"}
GET  /api/game/question?session_id=...
POST /api/game/answer {"selected_answer": "<wrong1>"} → {"outcome": "retry"}
POST /api/game/answer {"selected_answer": "<wrong2>"} → {"outcome": "game_over", "final_score": 0}
```

---

### Scenario 3 — Retry Success

**Goal**: Verify that a retry correct answer earns full points and continues the game.

**Steps**:

1. Start a session in French.
2. On exercise 1, tap a wrong answer.
3. Verify encouraging message appears (no score deducted).
4. Tap the correct answer on the retry.
5. **Expected**: Full success flow triggers — celebration, +10 points, joke, next exercise.

**API trace**:
```
POST /api/game/answer {"selected_answer": "<wrong>"} → {"outcome": "retry", "score": 0}
POST /api/game/answer {"selected_answer": "<correct>"} → {"outcome": "correct", "score": 10, "joke": "..."}
```

---

### Scenario 4 — Language Switch (Spanish)

**Goal**: Verify all text and voice output change when Spanish is selected.

**Steps**:

1. Start a session in Spanish.
2. Play one exercise to a correct answer.
3. **Expected**:
   - All UI labels are in Spanish.
   - Voice announces the time in Spanish (if TTS available).
   - Joke is in Spanish.
4. Play one exercise to a double failure.
5. **Expected**: Fart sound + poop + Spanish failure message + Spanish restart button label.

---

### Scenario 5 — Background / Resume

**Goal**: Verify session state is preserved when the app is backgrounded and resumed.

**Steps**:

1. Start a French session.
2. Answer 3 exercises correctly (score = 30, exercise 4 showing).
3. Switch to a different app (background).
4. Return to the browser tab.
5. **Expected**: Exercise 4 is still displayed with the same clock and answers. Score shows 30.

**Under the hood**: Frontend calls `GET /api/game/state?session_id=...` on
`visibilitychange → visible` and re-hydrates React state.

---

### Scenario 6 — Mute Toggle

**Goal**: Verify audio can be muted and un-muted.

**Steps**:

1. Start a French session.
2. Tap the mute button.
3. Answer an exercise correctly.
4. **Expected**: Celebration animation and visual feedback play; no audio output (no TTS,
   no chime).
5. Tap the mute button again (un-mute).
6. Answer another exercise correctly.
7. **Expected**: Voice feedback and chime play normally.

---

### Scenario 7 — Progressive Difficulty Verification

**Goal**: Verify the three difficulty phases produce correct minute values.

**Steps** (or via API directly):

1. Start a session. Verify exercises 1, 2, 3 show minute = 0 (Phase 1).
2. Answer correctly to reach exercise 4. Verify minutes are 0 or 30 (Phase 2).
3. Answer correctly to reach exercise 7. Verify minutes can be any multiple of 5 (Phase 3).

**API verification**:
```bash
# After starting session, call GET /api/game/question repeatedly and verify:
# exercise_number 1-3 → difficulty_phase: 1, minute: 0
# exercise_number 4-6 → difficulty_phase: 2, minute ∈ {0, 30}
# exercise_number 7-10 → difficulty_phase: 3, minute ∈ {0,5,10,15,20,25,30,35,40,45,50,55}
```

---

### Scenario 8 — TTS Unavailability Fallback

**Goal**: Verify the game is fully playable without voice output.

**Steps**:

1. Disable TTS on the device (Settings → Accessibility → Spoken Content → off, or use a
   browser/device without French/Spanish voice installed).
2. Play a full session through success and failure paths.
3. **Expected**: All visual feedback works normally; no error messages; no broken states.

---

## Accessibility Checks

Run after any UI change:

- Tab through the game using keyboard only — all buttons must be reachable and activatable.
- Enable VoiceOver (iOS) or TalkBack (Android) and navigate the game — clock must have a
  readable label describing the time; buttons must have accessible labels.
- Verify the game is fully playable without color alone (no "tap the red button" instructions).

---

## Backend API Smoke Test

```bash
# Start session
SESSION=$(curl -s -X POST http://localhost:8000/api/game/start \
  -H "Content-Type: application/json" \
  -d '{"language": "fr"}' | python3 -c "import sys,json; print(json.load(sys.stdin)['session_id'])")

# Get question
curl -s "http://localhost:8000/api/game/question?session_id=$SESSION" | python3 -m json.tool

# Submit correct answer (replace ANSWER with the correct answer from above response)
curl -s -X POST http://localhost:8000/api/game/answer \
  -H "Content-Type: application/json" \
  -d "{\"session_id\": \"$SESSION\", \"selected_answer\": \"ANSWER\"}" | python3 -m json.tool

# Verify OpenAPI docs are accessible
curl -s http://localhost:8000/openapi.json | python3 -m json.tool | head -20
```

---

## Known Constraints

- **TTS on iOS requires a user gesture**: Speech is triggered from an answer button tap —
  this is safe. Do not trigger TTS from `useEffect` on page load.
- **Server restart clears sessions**: If the backend is restarted mid-session, the frontend
  receives a 404 from `GET /api/game/state` and should transition to the idle/language
  selection screen with a friendly "Let's start again!" message.
- **Mute preference persists**: The mute state is stored in localStorage and survives page
  reloads. This is intentional.
