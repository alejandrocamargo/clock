import { createContext, useContext, useState } from 'react'

const GameContext = createContext(null)

const INITIAL_STATE = {
  sessionId: null,
  language: 'fr',
  gameState: 'idle',
  currentQuestion: null,
  score: 0,
  correctCount: 0,
  exerciseNumber: 1,
  lastOutcome: null,
}

export function GameProvider({ children, initialLanguage }) {
  const [state, setState] = useState(
    initialLanguage ? { ...INITIAL_STATE, language: initialLanguage } : INITIAL_STATE
  )

  function setField(updates) {
    setState((prev) => ({ ...prev, ...updates }))
  }

  function resetState() {
    setState(INITIAL_STATE)
  }

  return (
    <GameContext.Provider value={{ ...state, setField, resetState }}>
      {children}
    </GameContext.Provider>
  )
}

export function useGameContext() {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGameContext must be used within GameProvider')
  return ctx
}

export default GameContext
