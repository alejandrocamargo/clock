import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import VictoryScreen from './index'

const mockPlaySound = vi.fn()
const mockSpeak = vi.fn()

vi.mock('../../../hooks/useSound', () => ({
  useSound: () => ({ playSound: mockPlaySound, muted: false, toggleMute: vi.fn() }),
}))

vi.mock('../../../hooks/useSpeech', () => ({
  useSpeech: () => ({ speak: mockSpeak, speakSequence: vi.fn(), stop: vi.fn(), isSpeaking: false }),
}))

vi.mock('../../MascotDisplay', () => ({
  default: ({ mascot }) => <div data-testid={`mascot-${mascot}`} />,
}))

const frStrings = {
  victory: { message: "Félicitations ! Tu sais lire l'heure !", restart: 'Rejouer !' },
  game: { score: 'Score' },
}

describe('VictoryScreen', () => {
  it('renders monkey mascot', () => {
    const { getByTestId } = render(<VictoryScreen score={100} strings={frStrings} onRestart={vi.fn()} />)
    expect(getByTestId('mascot-monkey')).toBeTruthy()
  })

  it('displays the score', () => {
    render(<VictoryScreen score={100} strings={frStrings} onRestart={vi.fn()} />)
    expect(screen.getByText(/100/)).toBeTruthy()
  })

  it('displays the victory phrase', () => {
    render(<VictoryScreen score={100} strings={frStrings} onRestart={vi.fn()} />)
    expect(screen.getByText(/Félicitations/)).toBeTruthy()
  })

  it('displays restart button', () => {
    render(<VictoryScreen score={100} strings={frStrings} onRestart={vi.fn()} />)
    expect(screen.getByRole('button', { name: /rejouer/i })).toBeTruthy()
  })

  it('calls onRestart when restart button is clicked', () => {
    const onRestart = vi.fn()
    render(<VictoryScreen score={100} strings={frStrings} onRestart={onRestart} />)
    fireEvent.click(screen.getByRole('button', { name: /rejouer/i }))
    expect(onRestart).toHaveBeenCalled()
  })

  it('plays victory sound on mount', () => {
    mockPlaySound.mockClear()
    render(<VictoryScreen score={100} strings={frStrings} onRestart={vi.fn()} />)
    expect(mockPlaySound).toHaveBeenCalledWith('victory')
  })

  it('calls speak with the victory phrase on mount', () => {
    mockSpeak.mockClear()
    render(<VictoryScreen score={100} strings={frStrings} onRestart={vi.fn()} />)
    expect(mockSpeak).toHaveBeenCalledWith("Félicitations ! Tu sais lire l'heure !")
  })

  it('has dialog role', () => {
    const { container } = render(<VictoryScreen score={100} strings={frStrings} onRestart={vi.fn()} />)
    expect(container.querySelector('[role="dialog"]')).toBeTruthy()
  })
})
