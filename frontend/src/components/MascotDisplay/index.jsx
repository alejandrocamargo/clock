import monkeySrc from '../../assets/mascots/monkey.svg'
import turtleSrc from '../../assets/mascots/turtle.svg'
import poopSrc from '../../assets/mascots/poop.svg'
import styles from './MascotDisplay.module.css'

const MASCOT_IMAGES = {
  monkey: monkeySrc,
  turtle: turtleSrc,
  poop: poopSrc,
}

export default function MascotDisplay({ mascot, state = 'idle' }) {
  const src = MASCOT_IMAGES[mascot]
  if (!src) return null

  return (
    <img
      src={src}
      alt={mascot}
      className={`${styles.mascot} ${styles[state] || ''}`}
      aria-hidden="true"
    />
  )
}
