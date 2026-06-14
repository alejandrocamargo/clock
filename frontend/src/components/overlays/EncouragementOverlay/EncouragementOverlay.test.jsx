import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import EncouragementOverlay from './index'

vi.mock('../../MascotDisplay', () => ({
  default: ({ mascot }) => <div data-testid={`mascot-${mascot}`} />,
}))

const frStrings = {
  encouragement: ['Presque !', 'Essaie encore !', 'Tu peux le faire !'],
}

describe('EncouragementOverlay', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('renders turtle mascot', () => {
    const { getByTestId } = render(<EncouragementOverlay strings={frStrings} onDone={vi.fn()} />)
    expect(getByTestId('mascot-turtle')).toBeTruthy()
  })

  it('displays an encouraging message from the pool', () => {
    render(<EncouragementOverlay strings={frStrings} onDone={vi.fn()} />)
    const found = frStrings.encouragement.some((m) => {
      try { return screen.getByText(m) } catch { return false }
    })
    expect(found).toBe(true)
  })

  it('has aria live region set to polite', () => {
    const { container } = render(<EncouragementOverlay strings={frStrings} onDone={vi.fn()} />)
    const el = container.querySelector('[aria-live="polite"]')
    expect(el).toBeTruthy()
  })

  it('calls onDone after 1.5 seconds', () => {
    const onDone = vi.fn()
    render(<EncouragementOverlay strings={frStrings} onDone={onDone} />)
    expect(onDone).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1500)
    expect(onDone).toHaveBeenCalledTimes(1)
  })
})
