import { useEffect } from 'react'
import { useSound } from '../../../hooks/useSound'
import MascotDisplay from '../../MascotDisplay'
import styles from './FunnyPoopOverlay.module.css'

export default function FunnyPoopOverlay({ score, strings, onRestart }) {
  const { playSound } = useSound()

  useEffect(() => {
    playSound('fart')
  }, [])

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Game over">
      <div className={styles.content}>
        <MascotDisplay mascot="poop" state="celebrating" />
        <p className={styles.message}>{strings?.failure?.message ?? 'Oups ! Le caca rigolo a gagné cette fois !'}</p>
        <p className={styles.score}>{strings?.game?.score ?? 'Score'}: {score}</p>
        <button className={styles.restart} onClick={onRestart} type="button">
          {strings?.game?.restart ?? 'Recommencer'}
        </button>
      </div>
    </div>
  )
}
