import { useEffect } from 'react'
import { useGameContext } from '../../context/GameContext'
import { useGame } from '../../hooks/useGame'
import { useSpeech } from '../../hooks/useSpeech'
import { useSound } from '../../hooks/useSound'
import { formatTimeForSpeech } from '../../utils/clockMath'
import AnalogClock from '../../components/AnalogClock'
import AnswerGrid from '../../components/AnswerGrid'
import ScoreBoard from '../../components/ScoreBoard'
import MuteButton from '../../components/MuteButton'
import CelebrationOverlay from '../../components/overlays/CelebrationOverlay'
import EncouragementOverlay from '../../components/overlays/EncouragementOverlay'
import FunnyPoopOverlay from '../../components/overlays/FunnyPoopOverlay'
import VictoryScreen from '../../components/overlays/VictoryScreen'
import { fr } from '../../i18n/fr'
import { es } from '../../i18n/es'
import styles from './GamePage.module.css'

export default function GamePage() {
  const { gameState, currentQuestion, language, score } = useGameContext()
  const { submitAnswer, nextQuestion, resetGame, dismissRetry } = useGame()
  const { speakSequence, speak } = useSpeech()
  const { playSound } = useSound()
  const strings = language === 'es' ? es : fr

  async function handleAnswer(selectedAnswer) {
    const result = await submitAnswer(selectedAnswer)
    if (!result) return

    if (result.outcome === 'correct' || result.outcome === 'victory') {
      playSound('correct')
      if (currentQuestion) {
        const timeStr = formatTimeForSpeech(currentQuestion.hour, currentQuestion.minute, language)
        const congrats = strings.success.congrats[Math.floor(Math.random() * strings.success.congrats.length)]
        speakSequence([timeStr, congrats, result.joke].filter(Boolean))
      }
      if (result.outcome === 'victory') {
        playSound('celebration')
      }
    }
  }

  function handleCelebrationDone() {
    nextQuestion()
  }

  if (!currentQuestion && gameState === 'playing') {
    return <div className={styles.loading}>Chargement...</div>
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <ScoreBoard strings={strings} />
        <MuteButton strings={strings} />
      </header>

      <main className={styles.main}>
        {currentQuestion && (
          <>
            <div className={styles.clockArea}>
              <AnalogClock hour={currentQuestion.hour} minute={currentQuestion.minute} />
            </div>
            <div className={styles.answerArea}>
              <AnswerGrid
                key={currentQuestion.exercise_number}
                answers={currentQuestion.answers}
                onSelect={handleAnswer}
                disabled={gameState !== 'playing'}
              />
            </div>
          </>
        )}
      </main>

      {gameState === 'feedback' && (
        <CelebrationOverlay onDone={handleCelebrationDone} />
      )}
      {gameState === 'retry' && (
        <EncouragementOverlay strings={strings} onDone={dismissRetry} />
      )}
      {gameState === 'game_over' && (
        <FunnyPoopOverlay score={score} strings={strings} onRestart={resetGame} />
      )}
      {gameState === 'victory' && (
        <VictoryScreen score={score} strings={strings} onRestart={resetGame} language={language} />
      )}
    </div>
  )
}
