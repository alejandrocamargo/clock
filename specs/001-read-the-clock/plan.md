# Implementation Plan: Read the Clock

**Branch**: `001-read-the-clock` | **Date**: 2026-06-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-read-the-clock/spec.md`

## Summary

Educational analog clock reading game for children aged ~7, implemented as a React +
FastAPI web application. The frontend renders an animated SVG clock and four answer choice
cards; the backend manages ephemeral session state, generates times with progressive
difficulty (Phase 1: full hours → Phase 2: half-hours → Phase 3: all 5-minute multiples),
validates answers, and delivers language-specific jokes. Voice synthesis is handled by the
browser's Web Speech API (SpeechSynthesis). No user data is collected or persisted; session
state is ephemeral in-memory server state, recoverable via sessionId stored in localStorage.

## Technical Context

**Language/Version**:
- Frontend: JavaScript ES2022+, React 18+, Vite
- Backend: Python 3.12+

**Primary Dependencies**:
- Frontend: React, Vite, Axios, React Testing Library, Vitest
- Backend: FastAPI, Uvicorn, Pydantic, Pytest

**Storage**: None — no database. Session state held in-memory on the backend (Python dict
keyed by UUID). Session survives app backgrounding but is lost on server restart (acceptable
for a short-session children's game).

**Testing**:
- Frontend: Vitest + React Testing Library; 90% minimum coverage, 100% for game logic
- Backend: Pytest; 90% minimum coverage, 100% for game rules

**Target Platform**: Tablet browsers — iPad Safari, Chrome on Android; landscape; min 1024×768

**Project Type**: Web application (React SPA + FastAPI REST backend)

**Performance Goals**:
- Initial page load < 3 s on tablet (4G or Wi-Fi)
- API responses < 200 ms p95
- Voice feedback starts ≤ 1 s after correct answer tap

**Constraints**:
- No user data collected or persisted (FR-026a)
- Session state preserved across backgrounding via sessionId in localStorage + backend state
- Voice output via browser Web Speech API — no external TTS API
- Sound effects via HTML5 Audio (pre-recorded MP3/OGG assets bundled with frontend)
- Fully functional without internet once page is loaded (voice and sound are local)

**Scale/Scope**: Single-player; 10 exercises per session; no accounts; no multi-tenancy

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Result |
|-----------|------|--------|
| I. Child-First Design | All screens understandable in seconds; large tap targets; no jargon | ✅ Pass |
| II. Fun Before Friction | Every exercise includes playful elements; no test-like UX | ✅ Pass |
| III. Visual & Colorful | Animations on every feedback state; SVG clock; bright palette | ✅ Pass |
| IV. Animal-Centered | Monkey mascot for celebration; Turtle for encouragement | ✅ Pass |
| V. Drag-and-Drop First | Large tap targets are an approved touch interaction (no forms/menus) | ✅ Pass |
| VI. Music & Sound | Web Speech API voice + 4 sound effects + mute control; no scary sounds | ✅ Pass |
| VII. Motivation | Encouraging phrases spec'd; "Wrong!" and "Failed" prohibited | ✅ Pass |
| Educational Standards | Progressive Phase 1→2→3 difficulty per spec clarification | ✅ Pass |
| Testing Constitution | 100% unit coverage game logic; integration + UI tests mandatory | ✅ Pass |
| Safety Rules | No shaming; comedic fart is age-appropriate; no dark patterns | ✅ Pass |
| Definition of Done | All 11 DoD items addressed in spec | ✅ Pass |

**Post-Phase-1 re-check**: See Phase 1 section below.

## Project Structure

### Documentation (this feature)

```text
specs/001-read-the-clock/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   ├── api-openapi.yaml
│   └── web-speech-contract.md
└── tasks.md             # Phase 2 output (/speckit-tasks — not created here)
```

### Source Code (repository root)

```text
frontend/
├── public/
│   └── sounds/
│       ├── correct.mp3
│       ├── celebration.mp3
│       ├── fart.mp3
│       └── victory.mp3
├── src/
│   ├── assets/
│   │   └── mascots/           # Monkey, Turtle SVG/PNG sprites
│   ├── components/
│   │   ├── AnalogClock/       # SVG clock face + animated hands
│   │   ├── AnswerGrid/        # 4 large tap cards
│   │   ├── ScoreBoard/        # score + exercise progress (N of 10)
│   │   ├── MascotDisplay/     # Animal mascot with animation states
│   │   ├── MuteButton/        # Global audio mute toggle
│   │   └── overlays/
│   │       ├── CelebrationOverlay/  # confetti + monkey
│   │       ├── EncouragementOverlay/ # gentle animation + turtle
│   │       ├── FunnyPoopOverlay/    # fart + poop cartoon
│   │       └── VictoryScreen/       # fireworks + dancing animals
│   ├── pages/
│   │   ├── LanguagePage/      # language selector before game
│   │   └── GamePage/          # main game loop
│   ├── hooks/
│   │   ├── useGame.js         # game state machine + API calls
│   │   ├── useSpeech.js       # Web Speech API wrapper (fr/es TTS)
│   │   └── useSound.js        # HTML5 Audio sound effect player
│   ├── services/
│   │   └── api.js             # Axios client for backend REST API
│   ├── context/
│   │   └── GameContext.jsx    # React Context for global game state
│   ├── i18n/
│   │   ├── fr.js              # French UI strings
│   │   └── es.js              # Spanish UI strings
│   ├── styles/
│   ├── utils/
│   │   └── clockMath.js       # hand angle calculations from hour/minute
│   └── App.jsx
├── package.json
└── vite.config.js

backend/
├── app/
│   ├── api/
│   │   └── game.py            # /api/game/* route handlers
│   ├── models/
│   │   └── session.py         # Internal session state model
│   ├── schemas/
│   │   └── game.py            # Request/response Pydantic schemas
│   ├── services/
│   │   ├── session_store.py   # In-memory session dict (UUID → GameSession)
│   │   ├── time_gen.py        # Random time generation by phase
│   │   ├── answer_gen.py      # Distractor generation by phase
│   │   ├── joke_service.py    # Joke pool + shuffle-without-repeat
│   │   └── score_service.py   # Score calculation + victory detection
│   ├── core/
│   │   ├── config.py
│   │   └── content/
│   │       ├── jokes_fr.py    # Minimum 10 French jokes (plain text)
│   │       └── jokes_es.py    # Minimum 10 Spanish jokes (plain text)
│   ├── tests/
│   │   ├── unit/
│   │   └── integration/
│   └── main.py
├── requirements.txt
└── pyproject.toml
```

**Structure Decision**: Web application split. Frontend is a static React SPA (Vite);
backend is a FastAPI service. Both live at the repository root under `frontend/` and
`backend/`. No monorepo tooling required at this scale.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|--------------------------------------|
| Client/server split (two deployable units) | User-specified architecture | Pure frontend (all logic in React) would be simpler and work fully offline; backend retained for API-first design, game logic separation from UI, and future persistence flexibility |

## Phase 0 Research

See [research.md](research.md).

Key decisions resolved:
- Web Speech API (SpeechSynthesis) confirmed for French/Spanish on iOS Safari and Chrome for Android
- SVG with CSS transforms chosen for animated clock hand rendering
- In-memory Python dict sufficient for session storage at this scale (no Redis needed)
- Page Visibility API handles background/resume detection on frontend
- HTML5 Audio (pre-recorded MP3) for sound effects; Web Speech API for all voice lines
- Difficulty phase boundaries: exercises 1–3 = Phase 1, 4–6 = Phase 2, 7–10 = Phase 3

## Phase 1 Design

See [data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md).

**Post-Phase-1 Constitution Re-check**:

| Check | Result |
|-------|--------|
| Large tap cards meet Drag-and-Drop First (touch interaction) | ✅ |
| No data persisted — session store is in-memory only (FR-026a) | ✅ |
| Session recovery via localStorage sessionId + GET /api/game/state | ✅ |
| Web Speech API fallback = visual-only when TTS unavailable | ✅ |
| Sound effects are pre-recorded MP3, age-appropriate, behind mute toggle | ✅ |
| Phase boundaries (1–3, 4–6, 7–10) give natural progressive difficulty ramp | ✅ |
