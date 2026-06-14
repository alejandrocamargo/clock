import { useState, useRef } from 'react'

const SOUND_FILES = {
  correct: '/sounds/correct.mp3',
  celebration: '/sounds/celebration.mp3',
  fart: '/sounds/fart.mp3',
  victory: '/sounds/victory.mp3',
}

const STORAGE_KEY = 'clockMuted'

export function useSound() {
  const [muted, setMuted] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true'
    } catch {
      return false
    }
  })

  const audioCache = useRef({})

  function getAudio(name) {
    if (!audioCache.current[name]) {
      audioCache.current[name] = new Audio(SOUND_FILES[name])
    }
    return audioCache.current[name]
  }

  function playSound(name) {
    if (muted) return
    if (!SOUND_FILES[name]) return
    try {
      const audio = getAudio(name)
      audio.currentTime = 0
      audio.play().catch(() => {})
    } catch {
      // silently ignore audio errors
    }
  }

  function toggleMute() {
    setMuted((prev) => {
      const next = !prev
      try {
        localStorage.setItem(STORAGE_KEY, String(next))
      } catch {}
      return next
    })
  }

  return { playSound, muted, toggleMute }
}
