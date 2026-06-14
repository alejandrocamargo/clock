import { useState, useRef } from 'react'
import { useGameContext } from '../context/GameContext'

const BCP47 = { fr: 'fr-FR', es: 'es-ES' }

function isSpeechAvailable() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function useSpeech() {
  const { language } = useGameContext()
  const [isSpeaking, setIsSpeaking] = useState(false)
  const lastSequenceRef = useRef([])

  function makeUtterance(text) {
    const u = new SpeechSynthesisUtterance(text)
    u.lang = BCP47[language] || 'fr-FR'
    return u
  }

  function stop() {
    if (!isSpeechAvailable()) return
    window.speechSynthesis.cancel()
    setIsSpeaking(false)
  }

  function speakSequence(texts) {
    if (!isSpeechAvailable() || !texts.length) return
    lastSequenceRef.current = texts
    window.speechSynthesis.cancel()
    setIsSpeaking(true)

    const speak_next = (index) => {
      if (index >= texts.length) {
        setIsSpeaking(false)
        return
      }
      const u = makeUtterance(texts[index])
      u.onend = () => speak_next(index + 1)
      u.onerror = () => speak_next(index + 1)
      window.speechSynthesis.speak(u)
    }

    speak_next(0)
  }

  function speak(text) {
    speakSequence([text])
  }

  function resumeLastSequence() {
    if (lastSequenceRef.current.length > 0) {
      speakSequence(lastSequenceRef.current)
    }
  }

  return { speak, speakSequence, stop, isSpeaking, resumeLastSequence }
}
