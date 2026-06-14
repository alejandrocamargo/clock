import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import React from 'react'
import { GameProvider } from '../context/GameContext'
import { useSpeech } from './useSpeech'

function wrapper({ children }) {
  return React.createElement(GameProvider, null, children)
}

describe('useSpeech — BCP-47 mapping', () => {
  let utterances = []
  let cancelCalled = false

  beforeEach(() => {
    utterances = []
    cancelCalled = false

    global.SpeechSynthesisUtterance = class {
      constructor(text) {
        this.text = text
        this.lang = ''
        this.onend = null
        this.onerror = null
      }
    }

    global.window.speechSynthesis = {
      speak: vi.fn((u) => {
        utterances.push(u)
        setTimeout(() => u.onend?.(), 5)
      }),
      cancel: vi.fn(() => { cancelCalled = true }),
    }
  })

  afterEach(() => {
    delete global.window.speechSynthesis
    vi.restoreAllMocks()
  })

  it('maps language "fr" to BCP-47 "fr-FR"', () => {
    const { result } = renderHook(() => useSpeech(), { wrapper })
    act(() => result.current.speak('Bonjour'))
    expect(utterances[0].lang).toBe('fr-FR')
  })

  it('speak() calls speechSynthesis.speak once', () => {
    const { result } = renderHook(() => useSpeech(), { wrapper })
    act(() => result.current.speak('Bonjour'))
    expect(global.window.speechSynthesis.speak).toHaveBeenCalledTimes(1)
  })

  it('speakSequence() calls cancel before speaking', () => {
    const { result } = renderHook(() => useSpeech(), { wrapper })
    act(() => result.current.speakSequence(['text1']))
    expect(cancelCalled).toBe(true)
  })
})

describe('useSpeech — TTS fallback when speechSynthesis unavailable', () => {
  beforeEach(() => {
    delete global.window.speechSynthesis
  })

  it('speak() silently no-ops when speechSynthesis is undefined', () => {
    expect(() => {
      const { result } = renderHook(() => useSpeech(), { wrapper })
      act(() => result.current.speak('test'))
    }).not.toThrow()
  })

  it('speakSequence() resolves without error when TTS unavailable', () => {
    expect(() => {
      const { result } = renderHook(() => useSpeech(), { wrapper })
      act(() => result.current.speakSequence(['text1', 'text2']))
    }).not.toThrow()
  })

  it('isSpeaking stays false when TTS unavailable', () => {
    const { result } = renderHook(() => useSpeech(), { wrapper })
    act(() => result.current.speak('test'))
    expect(result.current.isSpeaking).toBe(false)
  })

  it('stop() does not throw when speechSynthesis is undefined', () => {
    expect(() => {
      const { result } = renderHook(() => useSpeech(), { wrapper })
      act(() => result.current.stop())
    }).not.toThrow()
  })
})
