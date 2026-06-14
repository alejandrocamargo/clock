import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import FunnyPoopOverlay from './index'

const mockPlaySound = vi.fn()
vi.mock('../../../hooks/useSound', () => ({
  useSound: () => ({ playSound: mockPlaySound, muted: false, toggleMute: vi.fn() }),
}))

vi.mock('../../MascotDisplay', () => ({
  default: ({ mascot }) => <div data-testid={`mascot-${mascot}`} />,
}))

const frStrings = {
  failure: { message: 'Oups ! Le caca rigolo a gagné cette fois !' },
  game: { score: 'Score', restart: 'Recommencer' },
}

describe('FunnyPoopOverlay', () => {
  it('renders poop mascot', () => {
    const { getByTestId } = render(<FunnyPoopOverlay score={0} strings={frStrings} onRestart={vi.fn()} />)
    expect(getByTestId('mascot-poop')).toBeTruthy()
  })

  it('displays the failure message', () => {
    render(<FunnyPoopOverlay score={0} strings={frStrings} onRestart={vi.fn()} />)
    expect(screen.getByText('Oups ! Le caca rigolo a gagné cette fois !')).toBeTruthy()
  })

  it('displays the final score', () => {
    render(<FunnyPoopOverlay score={30} strings={frStrings} onRestart={vi.fn()} />)
    expect(screen.getByText(/30/)).toBeTruthy()
  })

  it('displays a restart button', () => {
    render(<FunnyPoopOverlay score={0} strings={frStrings} onRestart={vi.fn()} />)
    expect(screen.getByRole('button', { name: /recommencer/i })).toBeTruthy()
  })

  it('calls onRestart when restart button is clicked', () => {
    const onRestart = vi.fn()
    render(<FunnyPoopOverlay score={0} strings={frStrings} onRestart={onRestart} />)
    fireEvent.click(screen.getByRole('button', { name: /recommencer/i }))
    expect(onRestart).toHaveBeenCalled()
  })

  it('plays fart sound on mount', () => {
    mockPlaySound.mockClear()
    render(<FunnyPoopOverlay score={0} strings={frStrings} onRestart={vi.fn()} />)
    expect(mockPlaySound).toHaveBeenCalledWith('fart')
  })

  it('has dialog role', () => {
    const { container } = render(<FunnyPoopOverlay score={0} strings={frStrings} onRestart={vi.fn()} />)
    expect(container.querySelector('[role="dialog"]')).toBeTruthy()
  })
})
