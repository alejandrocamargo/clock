import { useEffect } from 'react'
import MascotDisplay from '../../MascotDisplay'
import styles from './CelebrationOverlay.module.css'

export default function CelebrationOverlay({ onDone }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDone?.()
    }, 3000)
    return () => clearTimeout(timer)
  }, [onDone])

  return (
    <div className={styles.overlay} role="status" aria-live="polite">
      <div className={styles.content}>
        <MascotDisplay mascot="monkey" state="celebrating" />
        <div className={styles.stars} aria-hidden="true">⭐⭐⭐</div>
        <div className={styles.confetti} aria-hidden="true" />
      </div>
    </div>
  )
}
