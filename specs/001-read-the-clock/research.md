# Research: Read the Clock

**Date**: 2026-06-15
**Feature**: [spec.md](spec.md) | **Plan**: [plan.md](plan.md)

---

## Decision 1: Voice Synthesis — Web Speech API

**Decision**: Use the browser's built-in `window.speechSynthesis` (Web Speech API)
for all voice output (time announcements, congratulations, jokes, victory phrase).

**Rationale**:
- Matches the spec clarification (on-device TTS, no internet dependency at runtime).
- Available on iOS Safari 7+ and Chrome for Android — both primary tablet targets.
- Zero additional dependencies; no API key; no network call at runtime.
- French (`fr-FR`) and Spanish (`es-ES`) voices are built into iOS and Android devices.

**Key implementation notes**:
- `SpeechSynthesisUtterance` with `lang = 'fr-FR'` or `'es-ES'`.
- iOS/Safari restricts TTS to user-gesture contexts — triggering from an answer tap is safe.
- Long utterances on iOS can be truncated; chain utterances using `utterance.onend` events
  rather than concatenating into one long string. Sequence: time → congratulation → joke,
  each as a separate utterance.
- If the target language voice is absent on a device, the browser falls back to its default
  voice. The game remains fully playable — no error surfaced to the child (visual feedback
  continues normally).
- `useSpeech.js` hook must expose: `speak(text, lang)`, `stop()`, and `isSpeaking` state.
  It must also listen to `visibilitychange` and restart interrupted speech on page resume.

**Alternatives considered**:
- Pre-recorded voice actor audio: highest quality, but requires producing 144+ time
  announcements (12 hours × 12 phases) plus jokes in two languages — significant content
  production cost for a first iteration.
- Cloud TTS API (Google/Amazon): natural voice quality, but adds a runtime internet
  dependency, a billable API call per exercise, and a new external service to maintain.

---

## Decision 2: Analog Clock Rendering — SVG + CSS Transforms

**Decision**: Render the clock as an inline SVG component with hour and minute hands
positioned via CSS `transform: rotate(Xdeg)` driven by React props.

**Rationale**:
- SVG scales perfectly to any tablet resolution with no blur or pixel artifacts.
- CSS `transition` on the `rotate` property provides smooth hand-sweep animations at
  zero runtime cost.
- No external library needed — a `<circle>`, `<line>` (or `<rect>`) per hand,
  twelve `<text>` elements for numbers.
- Fully accessible: the clock can include an `aria-label` and a `<title>` element
  describing the displayed time for screen readers.

**Hand angle calculations** (`clockMath.js`):
- Minute hand: `minuteAngle = (minute / 60) * 360` degrees from 12 o'clock.
- Hour hand: `hourAngle = ((hour % 12) / 12) * 360 + (minute / 60) * 30` degrees.
  (The hour hand moves continuously, not just on the hour.)
- Both angles applied as `transform-origin: center` CSS rotation.

**Alternatives considered**:
- Canvas: more complex painting logic, harder to make accessible, no CSS transitions.
- Third-party clock library: adds a dependency for something straightforwardly buildable.

---

## Decision 3: Backend Session Storage — In-Memory Python Dict

**Decision**: Store all active sessions in a module-level Python dictionary
(`dict[str, GameSession]`) keyed by a UUID session ID. No external cache or database.

**Rationale**:
- This is a single-player educational game. Concurrent users are expected to be few
  (household use). A dict is sufficient and adds zero infrastructure overhead.
- Sessions are short-lived (10 exercises ≈ 5–15 minutes). Memory consumption is negligible.
- Keeps deployment simple: one FastAPI process, no Redis sidecar.

**Session lifetime**: Sessions are not automatically expired in v1; a simple background
task can evict sessions older than 2 hours if needed. Server restart clears all sessions —
the frontend detects a missing session via a 404 on `/api/game/state` and restarts the game.

**Alternatives considered**:
- Redis: overkill for current scale; adds deployment complexity.
- SQLite: persistent but unnecessary given the no-persistence requirement (FR-026a).

---

## Decision 4: Background / Resume Handling — Page Visibility API + localStorage

**Decision**: Detect backgrounding via the browser's Page Visibility API
(`document.visibilitychange` event). Store `sessionId` in `localStorage` on every state
change. On resume (page becomes visible), call `GET /api/game/state` to re-hydrate the
current exercise and session state.

**Rationale**:
- On tablets, browsers suspend but rarely kill the page tab on backgrounding.
  In-memory React state is typically preserved. The sessionId in localStorage covers the
  rare case where the tab is reloaded or the browser restarts.
- This is consistent with the spec clarification: resume in place — score, correct count,
  exercise, and difficulty phase all preserved.

**Implementation in `useGame.js`**:
1. On every state update, write `{ sessionId }` to `localStorage.setItem('clockSession', ...)`.
2. On mount, check `localStorage` for an existing sessionId; if present, call
   `GET /api/game/state` to restore session.
3. On `visibilitychange → visible`, if `isSpeaking`, restart the last speech utterance.

**Alternatives considered**:
- sessionStorage: cleared when the tab is closed; less resilient than localStorage for
  returning after a browser restart.
- Pure in-memory (no localStorage): fine for normal backgrounding, but loses state on
  tab reload (common on low-memory tablets where iOS Safari reloads inactive tabs).

---

## Decision 5: Sound Effects — HTML5 Audio (Pre-Recorded MP3)

**Decision**: Bundle four pre-recorded sound effect files as static assets in
`frontend/public/sounds/`. Play them via the HTML5 `<audio>` element or `new Audio()`.

**Files**:
| File | Trigger |
|------|---------|
| `correct.mp3` | Correct answer chime (plays immediately on correct tap) |
| `celebration.mp3` | Celebration fanfare (plays during CelebrationOverlay) |
| `fart.mp3` | Comedic fart (plays on second wrong answer) |
| `victory.mp3` | Victory fanfare (plays on VictoryScreen) |

**Rationale**:
- Pre-recorded files give full artistic control over the comedic fart and celebration sounds.
- `new Audio(url).play()` is universally supported and requires no library.
- Files are served as static assets with no network dependency at play time.
- All playback must be gated by the mute state from `useSound.js`.

**`useSound.js` hook**: exposes `playSound(name)` and `{ muted, toggleMute }`.
All `Audio` instances share the same muted state. Mute persists in localStorage so the
child's preference survives a page reload.

**Alternatives considered**:
- Web Audio API: powerful but heavyweight for 4 simple sound effects.
- Howler.js: a library that wraps Web Audio API — unnecessary for this simple use case.

---

## Decision 6: Progressive Difficulty Phase Boundaries

**Decision**: Divide the 10-exercise session into three difficulty phases:

| Phase | Exercises | Allowed minutes | Example times |
|-------|-----------|-----------------|---------------|
| 1 | 1, 2, 3 | {0} | 3h00, 7h00, 11h00 |
| 2 | 4, 5, 6 | {0, 30} | 5h30, 9h00, 2h30 |
| 3 | 7, 8, 9, 10 | {0,5,10,15,20,25,30,35,40,45,50,55} | 3h15, 8h40 |

**Rationale**:
- 3-3-4 distribution gives equal exposure to each level, with Phase 3 (hardest) having
  slightly more exercises to build mastery before victory.
- Phase 1 teaches the hour hand alone, which is the natural starting point for 7-year-olds.
- Phase 2 introduces the half-hour, the most common non-full-hour position children
  encounter in daily life ("half past").
- Phase 3 introduces all 5-minute multiples, completing the learning objective.

**Backend logic** (`time_gen.py`):
- `get_allowed_minutes(exercise_number: int) → list[int]`
- `generate_time(exercise_number: int) → ClockTime`
- Phase determined by: phase = 1 if n ≤ 3 else (2 if n ≤ 6 else 3)

---

## Decision 7: Distractor Answer Generation

**Decision**: Generate three distractors per phase that are plausible but incorrect,
using phase-constrained values only.

**Phase 1** (minutes always 0):
- Vary hour: correct_hour ± 1, ±2, keeping within 1–12 (wrap if needed).
- Example: 3h00 → distractors: 2h00, 4h00, 1h00.

**Phase 2** (minutes: 0 or 30):
- One distractor: same hour, opposite minute (flip 00↔30).
- Two distractors: adjacent hours (hour±1) with the same minute.
- Example: 3h30 → distractors: 3h00, 2h30, 4h30.

**Phase 3** (all 5-minute multiples):
- One distractor: same hour, minute ± 15 (within valid set).
- One distractor: hour − 1, same minute.
- One distractor: hour + 1, same minute.
- All values wrapped within valid ranges (hours 1–12, minutes in set).
- Example: 3h15 → distractors: 3h30, 2h15, 4h15.

**Guarantee**: all four answers (1 correct + 3 distractors) are distinct. If a collision
occurs (e.g., wrap produces a duplicate), regenerate that distractor.

---

## Decision 8: Joke Pool Management

**Decision**: Each `GameSession` holds a shuffled copy of all jokes for the selected
language. A `joke_index` pointer tracks position. When the pointer reaches the end, the
pool reshuffles (Fisher-Yates) before continuing.

**Minimum pool size**: 10 jokes per language (one per exercise in a perfect-score run,
guaranteeing no repeat within a single winning session).

**Joke format** (`jokes_fr.py`, `jokes_es.py`): plain Python list of strings. Each string
is the complete joke text (setup + punchline) to be passed directly to the TTS engine.

**Example** (French):
```python
JOKES_FR = [
    "Pourquoi les poissons détestent l'ordinateur ? Parce qu'ils ont peur du net !",
    "Comment appelle-t-on un chat tombé dans un pot de peinture ? Un chat-peint !",
    # ... 8 more
]
```
