<!--
## Sync Impact Report

**Version Change**: 0.0.0 (blank template) → 1.0.0 (initial ratification)

**Principles Added** (all new — template was unpopulated):
- I. Child-First Design
- II. Fun Before Friction
- III. Visual and Colorful Experience
- IV. Animal-Centered Learning
- V. Drag-and-Drop First
- VI. Music and Sound Design
- VII. Motivation and Encouragement

**Sections Added**:
- Educational Standards
- Accessibility
- Testing Constitution
- Safety Rules
- Definition of Done

**Sections Removed**:
- [SECTION_2_NAME] / [SECTION_3_NAME] generic placeholders

**Templates Requiring Updates**:
- ✅ `.specify/memory/constitution.md` — written (this file)
- ⚠ `.specify/templates/plan-template.md` — Constitution Check is generic; when generating
  plans reference concrete gates: Child-First, Testing Constitution, Definition of Done,
  Safety Rules
- ⚠ `.specify/templates/tasks-template.md` — Sample tasks use generic categories; real tasks
  MUST include: unit/integration/UI tests, accessibility validation, animal guidance
  integration, educational objective verification, reward system verification

**Deferred Items**:
- None. No placeholders intentionally left.
-->

# Clock Constitution

## Mission

This project exists to help children learn through play, curiosity, creativity, and exploration.

Every feature, design choice, and piece of content MUST support learning while remaining
fun, engaging, and motivating.

The primary audience is **children around 7 years old**.

## Core Principles

### I. Child-First Design

All experiences MUST be understandable by a typical 7-year-old child.

**Requirements**:

- Use simple words and short sentences.
- Avoid technical jargon entirely.
- Explain concepts using examples, stories, animals, characters, and everyday situations.
- Provide positive reinforcement frequently.
- Never make children feel they have failed.

**Success Criteria**: A child MUST be able to understand the purpose of any screen within a
few seconds of seeing it.

### II. Fun Before Friction

Learning MUST feel like an adventure, not a test.

**Requirements**:

- Every learning activity MUST include playful elements.
- Use humor, surprises, rewards, and discoveries.
- Celebrate effort, not only correct answers.
- Encourage experimentation freely.

**Examples of playful elements**: dancing penguins, helpful monkeys, wise owls, silly
dragons, treasure hunts, stickers and badges.

### III. Visual and Colorful Experience

The interface MUST feel alive and welcoming at all times.

**Requirements**:

- Use bright, friendly colors throughout.
- Include illustrations, animations, and visual feedback.
- Prefer visual explanations over large blocks of text.
- Every important action MUST have a visual response.

**UI Guidelines**: large buttons, large touch targets, clear icons, friendly typography,
high contrast, minimal clutter.

### IV. Animal-Centered Learning

Animals MUST be used throughout the experience as guides, helpers, and motivators.

**Personas**:

- Owl = teacher
- Fox = explorer
- Penguin = friend
- Turtle = patient helper
- Monkey = celebration mascot

**Requirements**:

- Animals MUST encourage children at every opportunity.
- Animals MUST NEVER shame or criticize.
- Animal personalities MUST remain consistent across all features.

### V. Drag-and-Drop First

Children learn best by interacting directly with content.

**Preferred interactions**:

- Drag-and-drop
- Sorting
- Matching
- Building
- Rearranging
- Drawing
- Touch interactions

**Avoid**:

- Long forms
- Large text inputs
- Complex menus

**Goal**: Children MUST learn by doing, not by reading instructions.

### VI. Music and Sound Design

Audio MUST support learning and enjoyment without causing distraction or distress.

**Requirements**:

- Use cheerful, age-appropriate music.
- Keep background music gentle and non-distracting.
- Include positive sound effects for achievements.
- Music and sound MUST be mutable by the user at any time.

**Audio style**: playful, friendly, curious, energetic, non-aggressive.

**Prohibited**: loud sounds, scary sounds, stress-inducing countdown music.

### VII. Motivation and Encouragement

Every interaction MUST build confidence and reinforce a growth mindset.

**Encouraged feedback phrases**:

- "Great try!"
- "You're getting stronger!"
- "Awesome thinking!"
- "Let's explore together!"
- "Fantastic effort!"
- "Almost there!"
- "Let's try another way!"
- "Good thinking!"

**Prohibited phrases**: "Wrong!", "You failed.", "Bad answer." — replace with constructive,
warm alternatives in all cases.

## Educational Standards

### Learning Must Be Real

Fun MUST support learning, not replace it.

**Requirements**:

- Every activity MUST have a clearly defined learning objective.
- Educational outcomes MUST be measurable.
- Concepts MUST be introduced progressively (simple → complex).
- Activities SHOULD adapt to the child's current skill level.

**Learning areas covered**: Reading, Writing, Math, Science, Logic, Creativity,
Problem Solving.

## Accessibility

### Every Child Matters

**Requirements**:

- MUST support keyboard navigation.
- MUST support screen readers.
- MUST use readable, age-appropriate fonts.
- MUST NOT rely on color as the only means of conveying information.
- MUST support children with different learning styles.

## Testing Constitution

### Testing Is Mandatory

No feature may be considered done without full automated test coverage.

**Required test types**:

- Unit tests for all business logic.
- Integration tests for all user flows.
- UI tests for all critical interactions.
- Drag-and-drop interactions MUST be tested.
- Educational progression logic MUST be tested.
- Reward systems MUST be tested.
- Audio controls MUST be tested.

**Coverage goals**:

- Minimum unit test coverage: 90%.
- Critical learning flows: 100% coverage.
- No feature may be merged without passing automated tests.

**Test philosophy** — tests MUST verify: correct behavior, child-safe behavior,
accessibility compliance, educational correctness, and motivation/reward systems.

## Safety Rules

**MUST always**:

- Be kind.
- Be encouraging.
- Be age-appropriate.
- Be educational.
- Be accessible.
- Be inclusive.

**MUST NEVER**:

- Shame children.
- Use fear as motivation.
- Include inappropriate content.
- Include dark patterns.
- Create addictive reward loops.
- Encourage unsafe behavior.

## Definition of Done

A feature is complete ONLY when ALL of the following are true:

- Educational goal is clearly defined and met.
- Content is understandable by a 7-year-old.
- Interface is visual and colorful.
- Engaging interactions are included where appropriate.
- Animal guidance is integrated.
- Encouraging feedback is provided throughout.
- Accessibility requirements are met.
- Unit tests pass with ≥90% coverage.
- Integration tests pass for all user flows.
- UI tests pass for all critical interactions.
- All automated checks pass.

If any condition is not met, the feature MUST be improved before release.

## Governance

This constitution supersedes all other development practices. Any guideline, pattern, or
convention that conflicts with this constitution MUST defer to the constitution.

**Amendment procedure**:

1. Propose change with written rationale.
2. Verify the change does not compromise child safety or educational integrity.
3. Update `CONSTITUTION_VERSION` per semantic versioning:
   - MAJOR: removal or redefinition of a principle.
   - MINOR: new principle or section added.
   - PATCH: clarification, wording fix, non-semantic refinement.
4. Update `LAST_AMENDED_DATE` to today's date.
5. Propagate changes to plan, spec, and tasks templates as needed.

**Compliance**: Every PR MUST verify compliance with the Definition of Done. Every feature
review MUST ask: *"Would a curious 7-year-old smile while learning from this?"* If the
answer is not clearly **yes**, the feature MUST be improved before release.

**Version**: 1.0.0 | **Ratified**: 2026-06-14 | **Last Amended**: 2026-06-14
