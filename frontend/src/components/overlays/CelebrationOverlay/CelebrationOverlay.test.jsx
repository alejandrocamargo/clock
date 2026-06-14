import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render } from '@testing-library/react'
import CelebrationOverlay from './index'

vi.mock('../../MascotDisplay', () => ({
  default: ({ mascot }) => <div data-testid={`mascot-${mascot}`} />,
}))

describe('CelebrationOverlay', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('renders without crashing', () => {
    const { container } = render(<CelebrationOverlay onDone={vi.fn()} />)
    expect(container.firstChild).toBeTruthy()
  })

  it('renders monkey mascot', () => {
    const { getByTestId } = render(<CelebrationOverlay onDone={vi.fn()} />)
    expect(getByTestId('mascot-monkey')).toBeTruthy()
  })

  it('has aria live region', () => {
    const { container } = render(<CelebrationOverlay onDone={vi.fn()} />)
    const overlay = container.querySelector('[role="status"]')
    expect(overlay).toBeTruthy()
  })

  it('calls onDone after 3 seconds', () => {
    const onDone = vi.fn()
    render(<CelebrationOverlay onDone={onDone} />)
    expect(onDone).not.toHaveBeenCalled()
    vi.advanceTimersByTime(3000)
    expect(onDone).toHaveBeenCalledTimes(1)
  })
})
