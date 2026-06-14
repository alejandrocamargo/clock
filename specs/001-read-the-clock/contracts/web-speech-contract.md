# Web Speech API Contract

**Date**: 2026-06-15
**Feature**: Read the Clock

This document specifies how the frontend uses the browser's `SpeechSynthesis` API for all
voice output. It acts as a contract between `useSpeech.js` and all components that trigger
speech.

---

## Interface: `useSpeech(lang)`

**Input**: `lang` — `"fr"` or `"es"` (matches session language)

**Returns**:

| Property | Type | Description |
|----------|------|-------------|
| `speak(text)` | `(string) → void` | Enqueues a single utterance in the target language |
| `speakSequence(texts)` | `(string[]) → void` | Plays utterances one after another via `onend` chaining |
| `stop()` | `() → void` | Cancels any in-progress or queued speech |
| `isSpeaking` | `boolean` | True while speech is active |

---

## Language Codes

| Game language | BCP 47 tag for SpeechSynthesisUtterance |
|---------------|------------------------------------------|
| `"fr"` | `"fr-FR"` |
| `"es"` | `"es-ES"` |

---

## Trigger Points

| Game event | Speech content | Method |
|------------|----------------|--------|
| Correct answer selected | `"Il est [time]."` then `"[congrats]!"` then `"[joke]"` | `speakSequence([time, congrats, joke])` |
| Victory screen shown | `"Félicitations ! Tu sais lire l'heure !"` (or Spanish) | `speak(victoryPhrase)` |

Encouraging messages on first wrong answer are text-only (visual, no TTS).
Fart sound is a pre-recorded audio file, not TTS.

---

## Time Announcement Format

The `time` utterance must be a natural-language string, not the display format.

| Display format | French TTS string | Spanish TTS string |
|----------------|-------------------|--------------------|
| `"3h00"` | `"Il est trois heures."` | `"Son las tres en punto."` |
| `"3h30"` | `"Il est trois heures et demie."` | `"Son las tres y media."` |
| `"3h15"` | `"Il est trois heures quinze."` | `"Son las tres y cuarto."` |
| `"3h45"` | `"Il est trois heures quarante-cinq."` | `"Son las tres y cuarenta y cinco."` |

**Generation rule**: A `formatTimeForSpeech(hour, minute, lang)` utility in `utils/clockMath.js`
converts `ClockTime` → natural-language string for the selected language. This function
must be 100% unit-tested.

---

## Fallback Behaviour

If `window.speechSynthesis` is undefined or the requested language voice is unavailable:

- `speak()` and `speakSequence()` silently no-op.
- `isSpeaking` remains `false`.
- All visual feedback continues normally.
- No error is surfaced to the child.

---

## iOS Safari Constraints

- `SpeechSynthesis.speak()` MUST only be called within a user gesture handler (e.g., the
  answer button's `onClick`). The correct-answer handler is a safe trigger point.
- Long utterances on iOS may be silently truncated. Use `speakSequence` with separate
  short strings rather than one combined long string.
- Cancelling with `speechSynthesis.cancel()` before a new `speak()` prevents queue buildup
  when the child taps rapidly.

---

## Background / Resume

When the page returns from background (`visibilitychange → visible`):

- If `isSpeaking` was `true` at hide time, call `speakSequence` again with the last sequence.
- `useSpeech.js` must persist the last sequence in a `useRef` for this purpose.
