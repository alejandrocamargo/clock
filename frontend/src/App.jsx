import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LanguagePage from './pages/LanguagePage'
import GamePage from './pages/GamePage'
import { GameProvider } from './context/GameContext'

export default function App() {
  return (
    <BrowserRouter>
      <GameProvider>
        <Routes>
          <Route path="/" element={<LanguagePage />} />
          <Route path="/game" element={<GamePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </GameProvider>
    </BrowserRouter>
  )
}
