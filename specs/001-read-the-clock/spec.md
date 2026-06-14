# Feature Specification: Read the Clock

**Feature Branch**: `001-read-the-clock`

**Created**: 2026-06-14

**Status**: Draft

**Input**: Educational analog clock reading game for children aged ~7 years old

---

## Clarifications

### Session 2026-06-14

- Q: Should difficulty increase progressively during a session? → A: Progressive within session — start with full hours (HH:00), then add half-hours (:30), then all 5-minute multiples as the child advances.
- Q: How should voice content be delivered? → A: On-device TTS (native iOS/Android text-to-speech engine) — no bundled audio assets for voice lines; works fully offline; quality varies by device.
- Q: Does the app collect any user data? → A: No data collected — fully local, no analytics, no crash reporting, no accounts; zero compliance burden.
- Q: When the child returns after backgrounding the app mid-session, what should happen? → A: Resume in place — score, correct count, current exercise, and difficulty phase all preserved on return.
- Q: How should the joke pool behave within a session? → A: Shuffle without repeats — cycle through all jokes in random order; no joke repeats until the pool is exhausted, then reshuffle.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Complete Exercise Flow (Priority: P1)

A child launches the game and is presented with a colorful analog clock showing a random
time. The child reads the clock and selects one of four large answer buttons. If correct,
a happy animal mascot appears with celebration animations, a voice announces the time and
congratulates the child, then tells a funny joke. The child earns 10 points and the next
exercise begins automatically.

**Why this priority**: This is the entire core game loop. Every other story builds on it.

**Independent Test**: Can be fully tested by launching the game (after language selection),
playing one exercise through to a correct answer, and verifying: clock displays, 4 answers
appear, correct answer triggers celebration animation + voice feedback + joke + +10 points,
then a new exercise starts automatically.

**Acceptance Scenarios**:

1. **Given** the game is started, **When** the clock screen appears, **Then** an analog
   clock with numbers 1–12, an hour hand, and a minute hand is displayed, and 4 answer
   buttons are visible — exactly one correct.
2. **Given** the clock shows 3h15, **When** the child taps "3h15", **Then** celebration
   animation plays, the animal mascot appears happy, a voice says "Bravo ! Il est trois
   heures quinze." then tells a funny joke, the score increases by 10, and a new exercise
   starts.
3. **Given** a random time is generated, **When** inspecting the minute value, **Then** the
   minute is always a multiple of 5 (00, 05, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55).
4. **Given** an exercise is active, **When** 4 answer buttons are shown, **Then** exactly
   one matches the displayed clock time and the other three are plausible distractors.

---

### User Story 2 — Failure, Retry, and Fart Moment (Priority: P2)

A child selects a wrong answer. The app shows an encouraging animation and message ("Presque !
Essaie encore !") and allows one more attempt. If the child answers correctly on the retry,
they receive success feedback. If the second attempt is also wrong, a funny fart sound plays
and a silly cartoon poop character appears with the message "Oups ! Le caca rigolo a gagné
cette fois !". The game then ends, showing the final score and a restart button.

**Why this priority**: The failure and retry flow is the second most played path — failure
handling defines whether the experience remains encouraging or discouraging.

**Independent Test**: Can be fully tested by deliberately selecting wrong answers twice on
one exercise and verifying: first wrong shows encourage message + retry; second wrong plays
fart sound + shows poop cartoon + game ends with score and restart button.

**Acceptance Scenarios**:

1. **Given** an exercise is active, **When** the child selects a wrong answer, **Then** an
   encouraging message ("Presque !" / "Essaie encore !") and a friendly animation are shown,
   and the 4 answers remain available for one retry.
2. **Given** the child is on their second attempt (retry), **When** they select the correct
   answer, **Then** success flow triggers normally (+10 points, celebration, voice, joke).
3. **Given** the child is on their second attempt (retry), **When** they select a wrong
   answer, **Then** a comedic fart sound plays, a cartoon poop character with a friendly
   face appears with a silly animation, the message "Oups ! Le caca rigolo a gagné cette
   fois !" is shown, and the game ends.
4. **Given** the game has ended after second wrong answer, **When** the end screen is shown,
   **Then** the final score and a clearly labelled restart button are displayed.

---

### User Story 3 — Victory Screen (Priority: P3)

After answering 10 exercises correctly (across the session), the child reaches the victory
screen. Fireworks, dancing animals, and a final score are displayed. A voice synthesis says
"Félicitations ! Tu sais lire l'heure !" The child can then restart the game.

**Why this priority**: Victory is the motivating endpoint of the game; it can be deferred
until the core exercise and failure flows work.

**Independent Test**: Can be fully tested by completing 10 correct answers and verifying:
victory screen appears with fireworks, dancing animals, final score, and voice says the
victory phrase. A restart option is available.

**Acceptance Scenarios**:

1. **Given** the child has answered 9 exercises correctly, **When** they answer the 10th
   correctly, **Then** the victory screen appears instead of a new exercise.
2. **Given** the victory screen is displayed, **Then** fireworks animation, dancing animal
   characters, and the child's final score (max 100) are shown.
3. **Given** the victory screen is displayed, **Then** a voice says "Félicitations ! Tu sais
   lire l'heure !" (or Spanish equivalent when language is Spanish).
4. **Given** the victory screen is displayed, **When** the child taps the restart button,
   **Then** the game resets: score to 0, correct count to 0, current language unchanged,
   and a new exercise begins immediately (no language re-selection screen).

---

### User Story 4 — Language Selection (Priority: P4)

Before the game starts, a language selector is shown offering Français and Español. The
selected language applies to all UI text, voice synthesis, jokes, messages, and answer
labels throughout the entire session.

**Why this priority**: Language selection is a prerequisite feature, but it can be
delivered last since the core game logic is language-independent internally.

**Independent Test**: Can be fully tested by selecting Spanish, then playing one exercise
through success and failure flows, verifying all text and voice output are in Spanish.

**Acceptance Scenarios**:

1. **Given** the app is launched, **Then** a language selector screen appears before the
   game with at least two options: "Français" and "Español".
2. **Given** no previous language choice was made, **Then** French is pre-selected as the
   default.
3. **Given** Spanish is selected, **When** the game runs, **Then** all UI labels, success
   messages, failure messages, jokes, and voice synthesis use Spanish.
4. **Given** French is selected, **When** the game runs, **Then** all UI labels, success
   messages, failure messages, jokes, and voice synthesis use French.

---

### Edge Cases

- What happens if the child taps multiple answer buttons rapidly? Only the first tap is
  registered; subsequent taps before feedback completes are ignored.
- What if the device's on-device TTS engine does not support the selected language (French
  or Spanish)? The app falls back to visual-only feedback (no voice output); the game
  remains fully playable; no error is surfaced to the child.
- What if audio playback fails (device muted at OS level)? Visual feedback alone is
  displayed; the experience remains fully playable without sound.
- What if the device rotates to portrait? The layout adapts gracefully; landscape is
  preferred but portrait is not broken.
- What if the app is backgrounded (notification, home button, parent switches app)? All
  session state is preserved; the child resumes exactly where they left off. Any
  in-progress audio restarts from the beginning on return.
- What if the same time is generated twice consecutively? This is acceptable — random
  generation with no consecutive-duplicate prevention required.
- What if a retry answer is correct — does the child earn points? Yes: +10 points are
  awarded for any correct answer regardless of which attempt.

---

## Requirements *(mandatory)*

### Functional Requirements

**Clock & Exercise**

- **FR-001**: System MUST generate random times using hours 1–12 with minutes determined by
  the current difficulty phase:
  - Phase 1 (early exercises): minutes = 00 only (full hours, e.g. 3h00, 7h00).
  - Phase 2 (mid exercises): minutes ∈ {00, 30} (full and half hours, e.g. 5h30).
  - Phase 3 (later exercises): minutes ∈ {00, 05, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55}.
- **FR-001a**: System MUST advance the difficulty phase automatically as the child progresses
  through the 10-exercise session, starting at Phase 1 and reaching Phase 3 by the final
  exercises. The exact phase boundaries (how many exercises per phase) are a planning
  decision, but progression MUST be continuous and non-reversible within a session.
- **FR-002**: System MUST display an analog clock face with numbers 1–12, an hour hand, and
  a minute hand positioned to match the generated time.
- **FR-003**: System MUST display exactly 4 answer buttons per exercise — one correct and
  three plausible distractors — in random order, with distractors appropriate for the
  current difficulty phase (e.g., Phase 1 distractors vary hours only; Phase 3 distractors
  may vary both hour and minute).
- **FR-004**: System MUST ensure only one answer button per exercise is the correct match
  for the displayed time.

**Success Flow**

- **FR-005**: System MUST play a voice synthesis announcement of the correct time when the
  child selects correctly (e.g., "Il est trois heures quinze.").
- **FR-006**: System MUST play a congratulatory message via voice synthesis after announcing
  the time.
- **FR-007**: System MUST play a short funny joke via TTS after congratulating the child.
  Jokes MUST be drawn from a pre-written pool (minimum 10 jokes per language) using a
  shuffle-without-repeat strategy: jokes are played in random order and no joke repeats
  until every joke in the pool has been played; the pool then reshuffles for the next cycle.
- **FR-008**: System MUST display a celebration animation, happy animal mascot, stars, and
  confetti on correct answer.
- **FR-009**: System MUST award +10 points for each correctly answered exercise.
- **FR-010**: System MUST automatically advance to the next exercise after success feedback
  completes.

**Failure Flow**

- **FR-011**: System MUST display an encouraging message ("Presque !" or equivalent) and a
  friendly animation when the child selects a wrong answer on the first attempt.
- **FR-012**: System MUST allow exactly one retry attempt after a first wrong answer.
- **FR-013**: System MUST play a comedic fart sound when the child answers incorrectly on
  the second attempt.
- **FR-014**: System MUST display a cartoon poop character (friendly face, silly animation)
  after second wrong answer.
- **FR-015**: System MUST display an end-of-game message (e.g., "Oups ! Le caca rigolo a
  gagné cette fois !") after second wrong answer.
- **FR-016**: System MUST end the game after a second wrong answer and display the final
  score and a restart button.

**Victory**

- **FR-017**: System MUST track the number of correctly answered exercises within a session.
- **FR-018**: System MUST trigger the victory screen when the correct-answer count reaches 10.
- **FR-019**: System MUST display fireworks, dancing animal characters, and the child's
  final score on the victory screen.
- **FR-020**: System MUST play voice synthesis saying "Félicitations ! Tu sais lire
  l'heure !" (or Spanish equivalent) on the victory screen.
- **FR-021**: System MUST provide a restart button on the victory screen that resets score
  and correct-answer count to 0 and begins a new exercise in the same language — without
  returning to the language selector screen.

**Language & Localization**

- **FR-022**: System MUST display a language selector before the game starts.
- **FR-023**: System MUST default to French when no prior language selection exists.
- **FR-024**: System MUST support French and Spanish throughout: all UI text, voice
  synthesis, jokes, answer labels, messages, and feedback strings.
- **FR-025**: System MUST apply the selected language consistently to all content in the
  session.

**Privacy**

- **FR-026b**: System MUST preserve the full session state (score, correct-answer count,
  current exercise, difficulty phase, and selected language) when the app is backgrounded,
  and MUST resume from that exact state when the child returns to the app. Audio playback
  that was interrupted by backgrounding MUST restart from the beginning when resumed.
- **FR-026a**: System MUST NOT collect, transmit, or store any user data — no analytics,
  no crash reporting, no usage tracking, no user accounts. All game state is local and
  ephemeral (lost on app close or restart). No privacy policy, parental consent mechanism,
  or COPPA/GDPR compliance workflow is required as a result.

**Audio & Accessibility**

- **FR-026**: System MUST use the device's native on-device text-to-speech (TTS) engine to
  speak all voice content (time announcements, congratulations, jokes, victory phrase) in
  both French and Spanish. No internet connection is required for voice output. TTS voice
  quality depends on the host device and OS version; this is an accepted tradeoff.
- **FR-027**: System MUST provide mute/unmute control accessible from within the game.
- **FR-028**: System MUST include the following sound effects: correct answer chime,
  celebration fanfare, fart sound, victory fanfare.
- **FR-029**: System MUST support keyboard navigation for all interactive elements.
- **FR-030**: System MUST support screen reader accessibility for all meaningful content.
- **FR-031**: System MUST use high contrast visuals, large fonts, and large touch targets
  (minimum suitable for a 7-year-old finger) across all screens.

**Layout & Platform**

- **FR-032**: System MUST support tablet-sized screens (minimum 1024×768) in landscape
  orientation as the primary layout.
- **FR-033**: System MUST be usable on Apple iPad and Android tablets via touch interaction.

### Key Entities

- **ClockTime**: hour (integer 1–12), minute (integer, multiples of 5: 0–55)
- **Exercise**: displayed time, 4 answer options (one correct, three distractors), current
  attempt number (1 or 2)
- **GameSession**: correct answer count (0–10), total score (0–100), current language
  (French / Spanish), game state (playing / game-over / victory), current difficulty phase
  (Phase 1 / Phase 2 / Phase 3)
- **Joke**: text content per language (French and Spanish), pool of minimum 10 per language;
  session tracks shuffle position to avoid repeats within a cycle
- **AnimalMascot**: identity (owl / fox / penguin / turtle / monkey), animation state
  (idle / celebrating / encouraging)
- **AudioContent**: type (voice-line / sound-effect), language, content reference

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All generated exercises use times where minutes are a multiple of 5 — 100%
  compliance, verified by automated test coverage of the time generation logic.
- **SC-002**: A child can understand the purpose of any screen within a few seconds of
  first viewing it — verified by usability observation with target-age children.
- **SC-003**: Voice feedback begins playing within 1 second of a child selecting a correct
  answer — verified by automated timing tests on the success flow.
- **SC-004**: A complete exercise (clock display → answer selection → feedback → next clock)
  completes within 60 seconds on a standard tablet device.
- **SC-005**: A child who answers 10 exercises correctly earns exactly 100 points and sees
  the victory screen — verified by automated integration test covering the full winning path.
- **SC-006**: Switching the game language from French to Spanish updates 100% of visible
  text and voice output — verified by end-to-end language-switch test.
- **SC-007**: Unit test coverage for time generation, answer generation, scoring, language
  switching, victory detection, and retry logic reaches 100%.
- **SC-008**: All integration, UI, and automated test suites pass before any release.

---

## Assumptions

- The game is a tablet-native application, not a web browser experience.
- Parents or guardians may perform the initial language selection; children may also
  interact with the language selector independently.
- Jokes used in voice synthesis are pre-written text strings curated at development time
  (not dynamically fetched); they are passed as text to the on-device TTS engine at runtime.
- Three distractor answers per exercise are generated by varying the hour by ±1 and/or
  the minute within the currently allowed phase values, ensuring plausible but incorrect
  options that stay within the active difficulty phase constraints.
- A retry correct answer earns +10 points (the spec does not restrict points to first
  attempts only; "Correct Answer: +10 points" applies regardless of attempt number).
- Score and correct-answer count reset to zero on every restart (there is no persistent
  cross-session progress).
- The celebration mascot used for correct answers is the Monkey (celebration mascot per
  constitution); the encouraging mascot for first wrong answer is the Turtle (patient
  helper per constitution).
- Landscape orientation is the primary layout; portrait is supported but not optimized.
- The fart sound and poop character are strictly cartoon/comedic and meet the constitution's
  age-appropriate, non-scary, non-shaming safety requirements.
