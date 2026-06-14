import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useSound } from './useSound'

let store = {}

const mockLocalStorage = {
  getItem: vi.fn((key) => store[key] ?? null),
  setItem: vi.fn((key, val) => { store[key] = val }),
  removeItem: vi.fn((key) => { delete store[key] }),
  clear: vi.fn(() => { store = {} }),
}

beforeEach(() => {
  store = {}
  mockLocalStorage.getItem.mockClear()
  mockLocalStorage.setItem.mockClear()
  vi.stubGlobal('localStorage', mockLocalStorage)

  vi.stubGlobal('Audio', class {
    constructor() { this.currentTime = 0 }
    play() { return Promise.resolve() }
  })
})

describe('useSound', () => {
  it('muted is false by default', () => {
    const { result } = renderHook(() => useSound())
    expect(result.current.muted).toBe(false)
  })

  it('toggleMute switches muted to true', () => {
    const { result } = renderHook(() => useSound())
    act(() => result.current.toggleMute())
    expect(result.current.muted).toBe(true)
  })

  it('toggleMute persists to localStorage', () => {
    const { result } = renderHook(() => useSound())
    act(() => result.current.toggleMute())
    expect(mockLocalStorage.setItem).toHaveBeenCalledWith('clockMuted', 'true')
  })

  it('reads initial muted state from localStorage', () => {
    store['clockMuted'] = 'true'
    const { result } = renderHook(() => useSound())
    expect(result.current.muted).toBe(true)
  })

  it('toggleMute reverts muted back to false', () => {
    const { result } = renderHook(() => useSound())
    act(() => result.current.toggleMute())
    act(() => result.current.toggleMute())
    expect(result.current.muted).toBe(false)
  })

  it('muted=true persists across re-mount', () => {
    store['clockMuted'] = 'true'
    const { result } = renderHook(() => useSound())
    expect(result.current.muted).toBe(true)
  })

  it('playSound does not throw when muted', () => {
    const { result } = renderHook(() => useSound())
    act(() => result.current.toggleMute())
    expect(() => act(() => result.current.playSound('correct'))).not.toThrow()
  })

  it('playSound does not throw for unknown sound name', () => {
    const { result } = renderHook(() => useSound())
    expect(() => act(() => result.current.playSound('nonexistent'))).not.toThrow()
  })
})
