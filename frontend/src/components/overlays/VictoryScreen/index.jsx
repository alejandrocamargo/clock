import { useEffect } from 'react'
import { useSound } from '../../../hooks/useSound'
import { useSpeech } from '../../../hooks/useSpeech'
import MascotDisplay from '../../MascotDisplay'
import styles from './VictoryScreen.module.css'

export default function VictoryScreen({ score, strings, onRestart }) {
  const { playSound } = useSound()
  const { speak } = useSpeech()
  const victoryPhrase = strings?.victory?.message ?? "Félicitations ! Tu sais lire l'heure !"

  useEffect(() => {
    playSound('victory')
    speak(victoryPhrase)
  }, [])

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-live="assertive" aria-label="Victory!">
      <div className={styles.fireworks} aria-hidden="true" />
      <div className={styles.content}>
        <div className={styles.mascots} aria-hidden="true">
          <MascotDisplay mascot="monkey" state="celebrating" />
        </div>
        <h1 className={styles.title}>{victoryPhrase}</h1>
        <p className={styles.score}>{score} / 100</p>
        <button className={styles.restart} onClick={onRestart} type="button">
          {strings?.victory?.restart ?? 'Rejouer !'}
        </button>
      </div>
    </div>
  )
}
