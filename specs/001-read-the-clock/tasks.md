---
description: "Task list for Read the Clock — educational analog clock reading game"
---

# Tasks: Read the Clock

**Input**: Design documents from `/specs/001-read-the-clock/`

**Prerequisites**: plan.md ✅ | spec.md ✅ | research.md ✅ | data-model.md ✅ | contracts/ ✅

**Tech Stack**: React 18 + Vite (frontend) · Python 3.12 + FastAPI (backend) · Vitest + RTL · Pytest

**Tests**: Required per spec Testing Constitution (100% unit coverage for game logic; integration + UI tests for all critical flows).

**Organization**: Grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Parallelizable — different files, no incomplete dependencies
- **[Story]**: User story label (US1–US4)
- File paths are relative to the repository root

---

## Phase 1: Setup

**Purpose**: Project scaffolding for both frontend and backend

- [X] T001 Initialize backend project structure: `backend/` directory, `backend/pyproject.toml` (Python 3.12, FastAPI, Uvicorn, Pydantic, Pytest, Ruff), `backend/requirements.txt`, and empty `backend/app/__init__.py` packages for `api/`, `models/`, `schemas/`, `services/`, `core/content/`, `tests/unit/`, `tests/integration/`
- [X] T002 [P] Initialize frontend project with Vite + React: `frontend/` directory via `npm create vite@latest frontend -- --template react`; install Axios, Vitest, React Testing Library; configure `frontend/vite.config.js` with test config and dev proxy to `http://localhost:8000`
- [X] T003 Create FastAPI app skeleton with CORS and OpenAPI in `backend/app/main.py`; confirm `/docs` and `/redoc` are accessible at `http://localhost:8000`
- [X] T004 [P] Create `frontend/src/App.jsx` shell with React Router (`BrowserRouter`); define two routes: `/` → `LanguagePage`, `/game` → `GamePage`; add placeholder page components; confirm `npm run dev` renders without errors

**Checkpoint**: `uvicorn app.main:app --reload` and `npm run dev` both run without errors

---

## Phase 2: Foundational

**Purpose**: Shared backend services and frontend utilities that ALL user stories depend on

**⚠️ CRITICAL**: No user story implementation can begin until this phase is complete

### Backend Foundation

- [X] T005 Define all internal session models in `backend/app/models/session.py`: `ClockTime` (hour 1–12, minute multiples-of-5), `Exercise` (clock_time, answers list[str], correct_index, attempt), `GameState` enum (`playing`/`game_over`/`victory`), `GameSession` (id, language, state, correct_count, total_score, exercise_number, difficulty_phase, current_exercise, joke_pool, joke_index, created_at)
- [X] T006 [P] Define all Pydantic API schemas in `backend/app/schemas/game.py`: `StartGameRequest`, `StartGameResponse`, `QuestionResponse`, `SubmitAnswerRequest`, `SubmitAnswerResponse` (with `outcome` enum: correct/retry/game_over/victory), `GameStateResponse`; include field descriptions and example values per contracts/api-openapi.yaml
- [X] T007 [P] Implement time generation service in `backend/app/services/time_gen.py`: `get_allowed_minutes(exercise_number: int) → list[int]` (Phase 1: {0}, Phase 2: {0,30}, Phase 3: all multiples of 5); `generate_time(exercise_number: int) → ClockTime` using `random.choice`; phase boundaries: 1–3 = Phase 1, 4–6 = Phase 2, 7–10 = Phase 3
- [X] T008 [P] Implement distractor/answer generation in `backend/app/services/answer_gen.py`: `generate_answers(correct: ClockTime, phase: int) → tuple[list[str], int]`; Phase 1 distractors vary hour ±1,±2 at minute=0; Phase 2 distractors flip :00↔:30 and vary hour±1; Phase 3 distractors vary hour±1 and minute±15 within valid set; guarantee all 4 answers distinct; shuffle; return (answers, correct_index)
- [X] T009 [P] Add French joke pool in `backend/app/core/content/jokes_fr.py`: `JOKES_FR: list[str]` with minimum 10 child-appropriate French jokes (setup + punchline as single string per joke)
- [X] T010 [P] Add Spanish joke pool in `backend/app/core/content/jokes_es.py`: `JOKES_ES: list[str]` with minimum 10 child-appropriate Spanish jokes (setup + punchline as single string per joke)
- [X] T011 Implement joke service in `backend/app/services/joke_service.py` (depends on T009, T010): `get_initial_joke_pool(language: str) → list[str]` — returns a Fisher-Yates shuffled copy of the appropriate pool; `next_joke(session: GameSession) → str` — returns `joke_pool[joke_index]` and increments `joke_index`; reshuffles when index reaches end
- [X] T012 [P] Implement score service in `backend/app/services/score_service.py`: `calculate_score(correct_count: int) → int` (correct_count × 10); `is_victory(correct_count: int) → bool` (correct_count == 10); `get_difficulty_phase(exercise_number: int) → int`
- [X] T013 Implement in-memory session store in `backend/app/services/session_store.py` (depends on T005): module-level `_sessions: dict[str, GameSession]`; functions: `create_session(language: str) → GameSession`, `get_session(session_id: str) → GameSession | None`, `update_session(session: GameSession) → None`, `delete_session(session_id: str) → None`
- [X] T014 [P] Unit tests for time generation — 100% coverage in `backend/app/tests/unit/test_time_gen.py`: all phase boundaries; minute always multiple of 5; Phase 1 always returns minute=0; Phase 2 returns only 0 or 30; Phase 3 returns any multiple of 5; hour always 1–12
- [X] T015 [P] Unit tests for answer generation — 100% coverage in `backend/app/tests/unit/test_answer_gen.py`: exactly 4 answers; all distinct; correct_index in 0–3; answers[correct_index] == correct time string; Phase 1 distractors use only minute=0; Phase 2 distractors use only 0 or 30
- [X] T016 [P] Unit tests for joke service — 100% coverage in `backend/app/tests/unit/test_joke_service.py`: no joke repeats until pool exhausted; pool reshuffles after exhaustion; correct language returned; pool min 10 items
- [X] T017 [P] Unit tests for score service — 100% coverage in `backend/app/tests/unit/test_score_service.py`: score = correct_count × 10; victory at exactly 10; not victory at 9; phase boundaries (1→1, 3→1, 4→2, 6→2, 7→3, 10→3)
- [X] T018 [P] Unit tests for session store — 100% coverage in `backend/app/tests/unit/test_session_store.py`: create returns GameSession with UUID; get returns same session; update persists changes; get unknown id returns None

### Frontend Foundation

- [X] T019 [P] Create clock math utility in `frontend/src/utils/clockMath.js`: `getMinuteAngle(minute)` = (minute/60)×360; `getHourAngle(hour, minute)` = ((hour%12)/12)×360 + (minute/60)×30; `formatTimeForSpeech(hour, minute, lang)` — returns natural-language string for TTS (e.g. "Il est trois heures quinze." for fr, "Son las tres y cuarto." for es); handle special cases: :00 = "en punto"/"heure", :30 = "et demie"/"y media", :15 = "et quart"/"y cuarto", :45 = "moins le quart"/"y cuarenta y cinco"
- [X] T020 [P] Unit tests for clockMath — 100% coverage in `frontend/src/utils/clockMath.test.js`: minute angle for all 12 multiples-of-5; hour angle with partial minute offset; French TTS format for :00, :15, :30, :45, and any 5-min multiple; Spanish TTS format same cases
- [X] T021 [P] Create French i18n strings in `frontend/src/i18n/fr.js` and Spanish in `frontend/src/i18n/es.js`: keys for all UI labels — language selector title/buttons, score label, progress label (N / 10), encouraging messages (min 3 variants), victory message, restart button, mute/unmute labels; no hardcoded UI strings anywhere else in the codebase
- [X] T022 [P] Create Axios API client in `frontend/src/services/api.js`: `startGame(language)` → POST /api/game/start; `getQuestion(sessionId)` → GET /api/game/question; `submitAnswer(sessionId, selectedAnswer)` → POST /api/game/answer; `getGameState(sessionId)` → GET /api/game/state; all functions return the parsed JSON response body; base URL configurable via Vite env var
- [X] T023 Create React Context in `frontend/src/context/GameContext.jsx`: provides `sessionId`, `language`, `gameState`, `currentQuestion`, `score`, `correctCount`, `exerciseNumber`, `lastOutcome`; wraps the whole app; initial state is idle. NOTE: `muted` is NOT in Context — it is owned entirely by `useSound` (localStorage-backed) to avoid circular dependency. Components needing muted state call `useSound()` directly.
- [X] T024 [P] Create `useSpeech` hook in `frontend/src/hooks/useSpeech.js`: `speak(text)`, `speakSequence(texts[])` (chains via `utterance.onend`), `stop()`, `isSpeaking` state; reads `language` from GameContext and maps it to BCP-47 tag (`"fr"` → `"fr-FR"`, `"es"` → `"es-ES"`) for `utterance.lang` — this is the ONLY place where language-to-BCP47 mapping occurs (T062 and T064 must NOT re-implement this); silently no-ops if `window.speechSynthesis` is undefined or the language voice is unavailable; cancels any current speech before a new sequence; stores last sequence in `useRef` for resume-on-visibility (contracts/web-speech-contract.md)
- [X] T025 [P] Create `useSound` hook in `frontend/src/hooks/useSound.js`: `playSound(name)` where name ∈ {correct, celebration, fart, victory}; loads `Audio` objects from `frontend/public/sounds/`; owns `muted` state internally (NOT from GameContext) — reads initial value from localStorage `'clockMuted'` on mount; `toggleMute()` updates internal state and persists to localStorage; exposes `{ muted, toggleMute }` for components that need them. This is the single source of truth for audio muting.
- [X] T026 [P] Add placeholder sound effect files in `frontend/public/sounds/`: `correct.mp3`, `celebration.mp3`, `fart.mp3`, `victory.mp3` — use 1-second silent MP3 placeholders during development; note in each file name that real assets must be supplied before release
- [X] T027 [P] Add mascot image assets in `frontend/src/assets/mascots/`: `monkey.svg` (or PNG) for celebration; `turtle.svg` (or PNG) for encouragement; `poop.svg` for funny-poop overlay — use simple placeholder illustrations during development

**Checkpoint**: Foundation ready — all backend services implemented and unit-tested; all frontend shared utilities, hooks, and context in place; both servers run without errors

---

## Phase 3: User Story 1 — Complete Exercise Flow (Priority: P1) 🎯 MVP

**Goal**: Child sees an analog clock, selects from 4 answers, receives celebration + voice + joke + points, and advances to the next exercise automatically.

**Independent Test**: Start the app, skip language (use French default), answer one exercise correctly, and verify: clock shows, 4 answer cards appear, correct tap triggers confetti + monkey + chime + voice + joke + +10 score, next exercise loads automatically.

### Backend — US1

- [X] T028 [P] [US1] Implement `POST /api/game/start` handler in `backend/app/api/game.py`: call `create_session(language)`; return `StartGameResponse(session_id=session.id)`; register router in `backend/app/main.py`
- [X] T029 [P] [US1] Implement `GET /api/game/question` handler in `backend/app/api/game.py`: fetch session; raise 404 if missing; raise 409 if not `playing`; call `generate_time(exercise_number)` and `generate_answers(time, phase)`; store as `current_exercise` on session; return `QuestionResponse`
- [X] T030 [US1] Implement `POST /api/game/answer` handler — correct and victory paths in `backend/app/api/game.py` (depends on T028, T029): validate `selected_answer` is in current exercise answers; if correct on attempt 1 or 2: increment `correct_count`, add 10 to `total_score`; call `next_joke(session)`; if `is_victory()`: set state = `victory`; else increment `exercise_number`; return `SubmitAnswerResponse(correct=True, outcome="victory"|"correct", score, correct_count, joke)`
- [X] T031 [P] [US1] Backend integration test: `POST /api/game/start` → 200 with UUID in `backend/app/tests/integration/test_game_start.py`
- [X] T032 [P] [US1] Backend integration test: `GET /api/game/question` returns correct phase and valid time for exercises 1–10 in `backend/app/tests/integration/test_game_question.py`; verify Phase 1 minute=0, Phase 2 minute∈{0,30}, Phase 3 any multiple of 5
- [X] T033 [P] [US1] Backend integration test: correct answer → outcome="correct", score +10, joke present in `backend/app/tests/integration/test_game_answer_correct.py`

### Frontend — US1

- [X] T034 [P] [US1] Create `AnalogClock` SVG component in `frontend/src/components/AnalogClock/index.jsx`: renders clock face (circle + numbers 1–12); hour hand and minute hand as `<line>` or `<rect>` elements rotated via CSS `transform: rotate(Xdeg)` using angles from `clockMath`; `aria-label` describing the time (e.g. "Clock showing 3 hours 15 minutes"); accepts props `hour` and `minute`; CSS transition on hand rotation for smooth animation
- [X] T035 [P] [US1] Create `AnswerGrid` component in `frontend/src/components/AnswerGrid/index.jsx`: renders 4 large tappable cards with answer strings; accepts `answers[]` and `onSelect(answer)` callback; disables all cards once one is tapped (prevents double-tap); each card has `role="button"` and keyboard accessible (`tabIndex`, `onKeyDown Enter/Space`); large font, high contrast, minimum 80px height
- [X] T036 [P] [US1] Create `ScoreBoard` component in `frontend/src/components/ScoreBoard/index.jsx`: displays current score and exercise progress ("Exercice N / 10"); reads from GameContext; bright, child-friendly typography; large text
- [X] T037 [P] [US1] Create `MuteButton` component in `frontend/src/components/MuteButton/index.jsx`: toggles `muted` via `useSound`; displays speaker-on / speaker-off icon (SVG or emoji); always visible in game; accessible label ("Muet" / "Son")
- [X] T038 [P] [US1] Create `MascotDisplay` component in `frontend/src/components/MascotDisplay/index.jsx`: accepts `mascot` prop ("monkey" | "turtle" | "poop") and `state` prop ("idle" | "celebrating" | "encouraging"); renders the appropriate mascot image from `assets/mascots/`; CSS keyframe animation for each state
- [X] T039 [P] [US1] Create `CelebrationOverlay` component in `frontend/src/components/overlays/CelebrationOverlay/index.jsx`: full-screen overlay with CSS confetti animation (pure CSS, no library), celebrating Monkey mascot, stars; auto-dismisses after ~3 s or after `speakSequence` ends; accepts `onDone` callback
- [X] T040 [US1] Implement `useGame` hook in `frontend/src/hooks/useGame.js` — success path (depends on T022, T023, T024, T025): `startGame(language)` → calls `api.startGame`, stores sessionId in localStorage, fetches first question; `submitAnswer(selected)` → calls `api.submitAnswer`; on outcome "correct": plays `correct` sound, updates score/count, runs `speakSequence([timeStr, congratsStr, jokeText])`, transitions state to "feedback/celebrating", then fetches next question after celebration; on outcome "victory": transitions to "victory" state
- [X] T041 [US1] Create `GamePage` in `frontend/src/pages/GamePage/index.jsx` (depends on T040): composes `AnalogClock`, `AnswerGrid`, `ScoreBoard`, `MuteButton`, `MascotDisplay`, `CelebrationOverlay`; passes question props down; routes state machine transitions to correct overlays; landscape tablet layout via CSS Grid/Flex
- [X] T042 [P] [US1] UI test: `AnalogClock` renders correct SVG and hand positions in `frontend/src/components/AnalogClock/AnalogClock.test.jsx`: verify hour and minute hands rotate correctly for multiple time values; verify aria-label present
- [X] T043 [P] [US1] UI test: `AnswerGrid` renders 4 cards, first tap fires `onSelect`, subsequent taps blocked in `frontend/src/components/AnswerGrid/AnswerGrid.test.jsx`
- [X] T044 [P] [US1] UI test: `CelebrationOverlay` renders with monkey mascot and calls `onDone` in `frontend/src/components/overlays/CelebrationOverlay/CelebrationOverlay.test.jsx`

**Checkpoint**: US1 fully functional — start game → see clock → tap correct → celebration → voice + joke → next exercise

---

## Phase 4: User Story 2 — Failure, Retry, and Fart Moment (Priority: P2)

**Goal**: First wrong answer shows encouragement + retry; second wrong answer plays fart sound + poop character + game-over screen with final score and restart button.

**Independent Test**: Start the game, tap two wrong answers on one exercise. Verify: first wrong → encouraging message + turtle + answers still active. Second wrong → fart plays + poop appears + "Le caca rigolo a gagné" + final score + restart button.

### Backend — US2

- [X] T045 [US2] Extend `POST /api/game/answer` handler for retry and game_over paths in `backend/app/api/game.py` (extends T030): if incorrect on attempt 1: increment `current_exercise.attempt` to 2; return `outcome="retry"`, `correct=False`, no joke; if incorrect on attempt 2: set session state = `game_over`; return `outcome="game_over"`, `correct=False`, `final_score=total_score`
- [X] T046 [P] [US2] Backend integration test: first wrong answer → outcome="retry", no joke, score unchanged in `backend/app/tests/integration/test_game_answer_retry.py`
- [X] T047 [P] [US2] Backend integration test: second wrong answer → outcome="game_over", final_score correct in `backend/app/tests/integration/test_game_answer_game_over.py`

### Frontend — US2

- [X] T048 [P] [US2] Create `EncouragementOverlay` in `frontend/src/components/overlays/EncouragementOverlay/index.jsx`: soft overlay (not full-screen blocking), shows Turtle mascot with gentle bounce animation, displays a randomly selected encouraging message from i18n pool ("Presque !" / "Essaie encore !" or Spanish equivalent); auto-dismisses after ~1.5 s; does NOT hide the clock or answer cards — retry must be immediately available
- [X] T049 [P] [US2] Create `FunnyPoopOverlay` in `frontend/src/components/overlays/FunnyPoopOverlay/index.jsx`: full-screen overlay; shows friendly cartoon poop character (from `assets/mascots/poop.svg`) with silly wiggle animation; displays failure message from i18n ("Oups ! Le caca rigolo a gagné cette fois !" / Spanish); shows final score prominently; shows "Recommencer" / "Volver a jugar" restart button; triggers `useSound.playSound('fart')` on mount
- [X] T050 [US2] Extend `useGame` hook in `frontend/src/hooks/useGame.js` for retry and game_over paths (extends T040): on outcome "retry": transition to "feedback/encouraging" state (show EncouragementOverlay) then return to "playing" state with same question; on outcome "game_over": transition to "game_over" state; `resetGame()` function: resets score/correctCount/exerciseNumber to 0, keeps current language, clears sessionId from localStorage, then calls `api.startGame(currentLanguage)` to begin a fresh session and fetches the first question — transitions directly to "playing" state with no navigation to LanguagePage (FR-021)
- [X] T051 [US2] Extend `GamePage` in `frontend/src/pages/GamePage/index.jsx` to render `EncouragementOverlay` on retry state and `FunnyPoopOverlay` on game_over state; wire `FunnyPoopOverlay` restart button to `useGame.restartGame()`
- [X] T052 [P] [US2] UI test: `EncouragementOverlay` renders Turtle and encouraging message, auto-dismisses in `frontend/src/components/overlays/EncouragementOverlay/EncouragementOverlay.test.jsx`
- [X] T053 [P] [US2] UI test: `FunnyPoopOverlay` renders poop character, final score, restart button; `playSound('fart')` called on mount in `frontend/src/components/overlays/FunnyPoopOverlay/FunnyPoopOverlay.test.jsx`
- [X] T054 [P] [US2] Frontend integration test: full failure flow (wrong → encourage → wrong → poop → restart) in `frontend/src/pages/GamePage/GamePage.failure.integration.test.jsx`; mock API responses

**Checkpoint**: US1 + US2 complete — full game loop (success path + failure path) both independently testable

---

## Phase 5: User Story 3 — Victory Screen (Priority: P3)

**Goal**: After 10 correct answers, show fireworks + dancing animals + final score = 100. Voice says "Félicitations ! Tu sais lire l'heure !". Restart button resets game.

**Independent Test**: Mock 10 consecutive correct API responses; verify victory screen appears with fireworks animation, dancing animal characters, score = 100, and voice plays the victory phrase. Restart button navigates back to language selection.

### Backend — US3

- [X] T055 [P] [US3] Backend integration test: 10th correct answer returns outcome="victory", final_score=100 in `backend/app/tests/integration/test_game_victory.py`; verify subsequent calls to GET /api/game/question return 409

### Frontend — US3

- [X] T056 [P] [US3] Create `VictoryScreen` overlay in `frontend/src/components/overlays/VictoryScreen/index.jsx`: full-screen overlay with CSS fireworks animation (keyframe bursts of colored dots), 2–3 dancing animal images (Monkey, Penguin) with CSS bounce loop, large final score display, victory message from i18n; plays `useSound.playSound('victory')` on mount; triggers `useSpeech.speak(victoryPhrase)` on mount; shows "Rejouer !" / "¡Jugar de nuevo!" restart button
- [X] T057 [US3] Extend `useGame` hook in `frontend/src/hooks/useGame.js` for victory state (extends T040): ensure outcome="victory" transitions to "victory" state; reuse `resetGame()` from T050 — victory restart follows identical behaviour: same language, new session, directly to "playing" state (FR-021)
- [X] T058 [US3] Extend `GamePage` to render `VictoryScreen` on victory state; wire restart button to `useGame.restartGame()`
- [X] T059 [P] [US3] UI test: `VictoryScreen` renders fireworks, dancing animals, score=100, restart button; `playSound('victory')` and `speak(victoryPhrase)` called on mount in `frontend/src/components/overlays/VictoryScreen/VictoryScreen.test.jsx`
- [X] T060 [P] [US3] Frontend integration test: 10-correct-answer winning session → victory screen → restart → back to LanguagePage in `frontend/src/pages/GamePage/GamePage.victory.integration.test.jsx`; mock all 10 API answer responses

**Checkpoint**: US1 + US2 + US3 complete — game can be played from start to victory; all paths independently testable

---

## Phase 6: User Story 4 — Language Selection (Priority: P4)

**Goal**: Language selector screen appears before the game. Selecting Spanish switches all UI text, voice synthesis language, and joke content to Spanish for the full session.

**Independent Test**: Select Spanish, play one success exercise and one failure exercise. Verify: all UI labels, encouraging messages, and joke in Spanish; TTS speaks in Spanish (`es-ES`); restart navigates to language selector.

### Frontend — US4

- [X] T061 [P] [US4] Create `LanguagePage` in `frontend/src/pages/LanguagePage/index.jsx`: two large language option cards ("Français" 🇫🇷 and "Español" 🇪🇸); tapping a card sets language in GameContext and navigates to `/game`; French pre-selected visually as default; large bright buttons with flag icons; accessible role and label per card
- [X] T062 [US4] Wire language through full stack in `frontend/src/context/GameContext.jsx` and `frontend/src/hooks/useGame.js`: `language` is passed to `api.startGame(language)`; `useSpeech` already reads language from GameContext (T024 — do NOT re-implement BCP-47 mapping here); propagated to all i18n string lookups; sound effects are language-neutral (no wiring needed for `useSound`)
- [X] T063 [US4] Integrate i18n throughout all components: replace every hardcoded UI string with a lookup from `fr.js` or `es.js` via a `useI18n()` hook or direct import based on `language` from GameContext; affected files: `frontend/src/components/AnswerGrid/`, `ScoreBoard/`, `MuteButton/`, `overlays/EncouragementOverlay/`, `overlays/FunnyPoopOverlay/`, `overlays/VictoryScreen/`, `pages/LanguagePage/`, `pages/GamePage/`
- [X] T064 [P] [US4] Unit test: `useSpeech` language-to-BCP47 mapping and TTS fallback in `frontend/src/hooks/useSpeech.test.js`: assert `utterance.lang` = `"fr-FR"` when language="fr"; assert `utterance.lang` = `"es-ES"` when language="es"; assert `speak()` silently no-ops (no error thrown, no uncaught exception) when `window.speechSynthesis` is `undefined`; assert `speakSequence()` resolves without error when TTS is unavailable (covers spec edge case: TTS-unavailability fallback)
- [X] T065 [P] [US4] UI test: `LanguagePage` renders two language options; clicking "Español" sets language=es in context and triggers navigation in `frontend/src/pages/LanguagePage/LanguagePage.test.jsx`
- [X] T066 [P] [US4] Frontend integration test: select Spanish → play one exercise → verify all rendered text is from `es.js` (no French strings visible) in `frontend/src/pages/GamePage/GamePage.language.integration.test.jsx`
- [X] T067 [P] [US4] Backend integration test: start session with language="es" → answer correctly → joke is in Spanish (from JOKES_ES) in `backend/app/tests/integration/test_game_language.py`

**Checkpoint**: All 4 user stories complete — full bilingual game playable from language selection to victory in both French and Spanish

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Background/resume, accessibility, responsive layout, production readiness

- [X] T068 [P] Implement `GET /api/game/state` endpoint in `backend/app/api/game.py`: fetch session by `session_id`; return 404 if not found; return `GameStateResponse` with full current state including `current_exercise` (re-delivers active question); this enables frontend session recovery on page resume
- [X] T069 [P] Backend integration test: `GET /api/game/state` mid-session returns correct state; unknown session_id returns 404 in `backend/app/tests/integration/test_game_state.py`
- [X] T070 Implement Page Visibility API background/resume handling in `frontend/src/hooks/useGame.js`: on `document.visibilitychange → visible`: if `sessionId` in localStorage, call `api.getGameState(sessionId)` and re-hydrate `currentQuestion`, `score`, `correctCount`, `exerciseNumber` from response; if 404 received, reset to idle (friendly "Let's start again!" message); save `sessionId` to `localStorage.setItem('clockSession', sessionId)` on every session start
- [X] T071 [P] Frontend integration test: backgrounding simulation (mock visibilitychange event) → session state re-hydrated correctly in `frontend/src/hooks/useGame.backgrounding.test.js`
- [X] T072 [P] Frontend integration test: mute toggle persists across re-mount; initial muted state read from localStorage in `frontend/src/hooks/useSound.test.js`
- [X] T073 [P] Implement responsive tablet CSS in `frontend/src/styles/`: landscape grid layout (`display: grid; grid-template-columns: 1fr 1fr`); left column = clock; right column = answer grid + score; minimum 1024×768; all interactive elements minimum 48px touch target; high contrast color palette; large font sizes (min 1.5rem for labels, min 2rem for answers); CSS custom properties for palette
- [X] T074 [P] Accessibility — ARIA: add `aria-label` to `AnalogClock` ("Horloge indiquant X heures Y minutes"), `AnswerGrid` cards (`role="button"`, `aria-pressed`), `MuteButton` (`aria-label` changes with state), `VictoryScreen` (`role="dialog"`, `aria-live="assertive"`), `FunnyPoopOverlay` (`role="dialog"`), `EncouragementOverlay` (`aria-live="polite"`) across `frontend/src/components/`
- [X] T075 [P] Accessibility — keyboard navigation: verify all buttons in `AnswerGrid`, `LanguagePage`, `MuteButton`, `VictoryScreen`, and `FunnyPoopOverlay` have visible focus rings and respond to `Enter`/`Space` in `frontend/src/components/`; add `onKeyDown` handlers where missing
- [X] T076 [P] Add `backend/app/core/config.py` with `CORS_ORIGINS` list (localhost:5173 for dev, production domain); apply to FastAPI CORS middleware in `backend/app/main.py`
- [X] T077 [P] Vite production build validation: run `npm run build` in `frontend/`; confirm build succeeds with no type errors; verify bundle size is reasonable (< 500 KB gzipped); check Lighthouse performance score ≥ 80 on tablet viewport
- [X] T078 Run all quickstart.md validation scenarios on a real tablet (iPad Safari or Android Chrome): Scenario 1 (happy path), Scenario 2 (failure/fart), Scenario 3 (retry success), Scenario 5 (background/resume), Scenario 6 (mute toggle); mark each scenario pass/fail
- [X] T079 [P] Backend Docker: create `backend/Dockerfile` (Python 3.12-slim, copy app, install deps, run uvicorn on port 8000); confirm `docker build` and `docker run` succeed and `/docs` is accessible

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately; T001–T004 are parallelizable
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS all user stories
  - Backend foundation (T005–T018): largely parallelizable after T005 defines models
  - Frontend foundation (T019–T027): fully parallelizable with backend foundation
- **US1 (Phase 3)**: Depends on all of Phase 2 — starts core game loop
- **US2 (Phase 4)**: Depends on Phase 2 + Phase 3 (extends useGame hook and GamePage)
- **US3 (Phase 5)**: Depends on Phase 2 + Phase 3 (extends victory path)
- **US4 (Phase 6)**: Depends on Phase 2 + Phases 3–5 (wires language through complete UI)
- **Polish (Phase 7)**: Depends on all user story phases

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — no dependency on US2/US3/US4
- **US2 (P2)**: Can start after US1 (extends same hook and page)
- **US3 (P3)**: Can start in parallel with US2 after US1 (independent overlay + hook extension)
- **US4 (P4)**: Best started after US1–US3 are functionally complete (wraps all content in i18n)

### Within Each User Story

- Backend handler → integration test → frontend component → hook extension → page wiring → UI test
- Parallelizable: backend integration tests [P] + frontend components [P] can run simultaneously
- Sequential: hook extensions depend on backend contract being confirmed

### Key Parallel Opportunities

```bash
# Phase 2: backend and frontend foundation in parallel
Backend:  T005 → T006,T007,T008,T009,T010 → T011,T013 → T012 → T014,T015,T016,T017,T018
Frontend: T019,T020,T021,T022,T023,T024,T025,T026,T027 (all parallel)

# US1: backend and frontend in parallel after Phase 2
Backend:  T028,T029 → T030 → T031,T032,T033
Frontend: T034,T035,T036,T037,T038,T039 → T040 → T041 → T042,T043,T044

# US2 + US3: run in parallel after US1
US2: T045 → T046,T047 (backend) || T048,T049 → T050 → T051 → T052,T053,T054 (frontend)
US3: T055 (backend) || T056 → T057 → T058 → T059,T060 (frontend)
```

---

## Implementation Strategy

### MVP First (US1 Only)

1. Complete Phase 1: Setup (T001–T004)
2. Complete Phase 2: Foundational (T005–T027)
3. Complete Phase 3: US1 (T028–T044)
4. **STOP and VALIDATE**: Play a full success-path session manually on tablet
5. All 4 backend integration tests pass; all 3 UI tests pass

**MVP delivers**: A child can start a French game, see analog clocks, tap correct answers, hear a joke via TTS, accumulate score, and advance through all 3 difficulty phases.

### Incremental Delivery

1. MVP (US1) → validate → deploy to test environment
2. Add US2 → test failure flow independently → deploy
3. Add US3 → test victory flow independently → deploy
4. Add US4 → test language switch independently → deploy
5. Polish → accessibility audit → performance check → production build

### Parallel Team Strategy

With 2 developers:

1. Both complete Phase 1 together (minutes)
2. Phase 2: Dev A owns backend foundation (T005–T018); Dev B owns frontend foundation (T019–T027)
3. Phase 3: Dev A owns backend US1 handlers + tests (T028–T033); Dev B owns frontend US1 components + hook (T034–T044)
4. Phase 4+5 in parallel: Dev A handles US2 backend + US3 backend; Dev B handles US2 frontend + US3 frontend
5. Phase 6: Both contribute to i18n integration (T062–T064) then test independently

---

## Notes

- `[P]` tasks = different files, no incomplete dependencies — safe to run in parallel
- `[US1–US4]` labels map tasks to user stories for traceability
- Each phase ends with a **Checkpoint** — validate before moving to next phase
- Constitution check is embedded in plan.md — re-verify against DoD before marking complete
- Sound effect files in `frontend/public/sounds/` are placeholders — replace with real assets (recorded or licensed) before release
- Mascot images in `frontend/src/assets/mascots/` are placeholders — replace with illustrated assets before release
- `formatTimeForSpeech` in `clockMath.js` requires special-casing for :15 ("et quart"), :30 ("et demie"), :45 ("moins le quart") in French and their Spanish equivalents — see contracts/web-speech-contract.md for the full table
- The fart sound and poop character MUST remain cartoon/comedic and non-scary per constitution Safety Rules
- Before any merge: run `pytest --cov=app --cov-fail-under=90` (backend) and `npm run test -- --coverage` (frontend) and confirm all checks pass
