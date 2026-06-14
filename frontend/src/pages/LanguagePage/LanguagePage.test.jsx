import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import LanguagePage from './index'
import { GameProvider } from '../../context/GameContext'

const mockStartGame = vi.fn()
vi.mock('../../hooks/useGame', () => ({
  useGame: () => ({ startGame: mockStartGame, submitAnswer: vi.fn(), nextQuestion: vi.fn(), resetGame: vi.fn() }),
}))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return { ...actual, useNavigate: () => mockNavigate }
})

function renderPage() {
  return render(
    <MemoryRouter>
      <GameProvider>
        <LanguagePage />
      </GameProvider>
    </MemoryRouter>
  )
}

describe('LanguagePage', () => {
  it('renders two language options', () => {
    renderPage()
    expect(screen.getByText('Français')).toBeTruthy()
    expect(screen.getByText('Español')).toBeTruthy()
  })

  it('clicking Español calls startGame with "es"', async () => {
    mockStartGame.mockResolvedValue(undefined)
    renderPage()
    fireEvent.click(screen.getByText('Español'))
    expect(mockStartGame).toHaveBeenCalledWith('es')
  })

  it('clicking Français calls startGame with "fr"', () => {
    mockStartGame.mockResolvedValue(undefined)
    renderPage()
    fireEvent.click(screen.getByText('Français'))
    expect(mockStartGame).toHaveBeenCalledWith('fr')
  })

  it('renders flag emojis for both options', () => {
    renderPage()
    expect(screen.getByText('🇫🇷')).toBeTruthy()
    expect(screen.getByText('🇪🇸')).toBeTruthy()
  })
})
