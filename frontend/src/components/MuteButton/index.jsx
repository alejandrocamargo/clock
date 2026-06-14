import { useSound } from '../../hooks/useSound'
import styles from './MuteButton.module.css'

export default function MuteButton({ strings }) {
  const { muted, toggleMute } = useSound()
  const label = muted ? (strings?.game?.unmute ?? 'Son') : (strings?.game?.mute ?? 'Muet')

  return (
    <button
      className={styles.btn}
      onClick={toggleMute}
      aria-label={label}
      type="button"
    >
      {muted ? '🔇' : '🔊'}
    </button>
  )
}
