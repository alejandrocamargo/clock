import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

const client = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

export function startGame(language) {
  return client.post('/api/game/start', { language }).then((r) => r.data)
}

export function getQuestion(sessionId) {
  return client.get('/api/game/question', { params: { session_id: sessionId } }).then((r) => r.data)
}

export function submitAnswer(sessionId, selectedAnswer) {
  return client
    .post('/api/game/answer', { session_id: sessionId, selected_answer: selectedAnswer })
    .then((r) => r.data)
}

export function getGameState(sessionId) {
  return client.get('/api/game/state', { params: { session_id: sessionId } }).then((r) => r.data)
}
