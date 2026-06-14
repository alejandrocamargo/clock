import { useEffect } from 'react'
import MascotDisplay from '../../MascotDisplay'
import styles from './EncouragementOverlay.module.css'

export default function EncouragementOverlay({ strings, onDone }) {
  const messages = strings?.encouragement ?? ['Presque !', 'Essaie encore !']
  const message = messages[Math.floor(Math.random() * messages.length)]

  useEffect(() => {
    const timer = setTimeout(() => {
      onDone?.()
    }, 1500)
    return () => clearTimeout(timer)
  }, [onDone])

  return (
    <div className={styles.overlay} role="status" aria-live="polite">
      <div className={styles.content}>
        <MascotDisplay mascot="turtle" state="encouraging" />
        <p className={styles.message}>{message}</p>
      </div>
    </div>
  )
}
