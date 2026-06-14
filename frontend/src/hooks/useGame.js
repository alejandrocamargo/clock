import { useEffect } from 'react'
import { useGameContext } from '../context/GameContext'
import * as api from '../services/api'

const SESSION_KEY = 'clockSession'

export function useGame() {
  const { sessionId, language, setField } = useGameContext()

  async function startGame(lang) {
    const data = await api.startGame(lang)
    const sid = data.session_id
    localStorage.setItem(SESSION_KEY, sid)
    setField({ sessionId: sid, language: lang, score: 0, correctCount: 0, exerciseNumber: 1, lastOutcome: null })
    const question = await api.getQuestion(sid)
    setField({ currentQuestion: question, gameState: 'playing' })
  }

  async function submitAnswer(selectedAnswer) {
    if (!sessionId) return
    const result = await api.submitAnswer(sessionId, selectedAnswer)
    setField({ lastOutcome: result.outcome, score: result.score, correctCount: result.correct_count })

    if (result.outcome === 'correct') {
      setField({ gameState: 'feedback' })
      return { outcome: 'correct', joke: result.joke }
    }
    if (result.outcome === 'victory') {
      setField({ gameState: 'victory' })
      return { outcome: 'victory', joke: result.joke, finalScore: result.final_score }
    }
    if (result.outcome === 'retry') {
      setField({ gameState: 'retry' })
      return { outcome: 'retry' }
    }
    if (result.outcome === 'game_over') {
      setField({ gameState: 'game_over' })
      return { outcome: 'game_over', finalScore: result.final_score }
    }
  }

  async function nextQuestion() {
    if (!sessionId) return
    const question = await api.getQuestion(sessionId)
    setField({ currentQuestion: question, exerciseNumber: question.exercise_number, gameState: 'playing', lastOutcome: null })
  }

  function dismissRetry() {
    setField({ gameState: 'playing' })
  }

  async function resetGame() {
    const currentLang = language
    const data = await api.startGame(currentLang)
    const sid = data.session_id
    localStorage.setItem(SESSION_KEY, sid)
    setField({ sessionId: sid, language: currentLang, score: 0, correctCount: 0, exerciseNumber: 1, lastOutcome: null, gameState: 'playing' })
    const question = await api.getQuestion(sid)
    setField({ currentQuestion: question })
  }

  async function resumeSession() {
    const sid = localStorage.getItem(SESSION_KEY)
    if (!sid) return
    try {
      const state = await api.getGameState(sid)
      setField({
        sessionId: sid,
        language: state.language,
        score: state.score,
        correctCount: state.correct_count,
        exerciseNumber: state.exercise_number,
        currentQuestion: state.current_exercise,
        gameState: state.state,
        lastOutcome: null,
      })
    } catch {
      localStorage.removeItem(SESSION_KEY)
    }
  }

  useEffect(() => {
    function onVisibilityChange() {
      if (document.visibilityState === 'visible' && sessionId) {
        resumeSession()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [sessionId])

  return { startGame, submitAnswer, nextQuestion, resetGame, resumeSession, dismissRetry }
}
