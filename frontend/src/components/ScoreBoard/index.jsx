import { useGameContext } from '../../context/GameContext'
import styles from './ScoreBoard.module.css'

export default function ScoreBoard({ strings }) {
  const { score, exerciseNumber } = useGameContext()

  return (
    <div className={styles.scoreboard}>
      <div className={styles.score}>
        <span className={styles.label}>{strings?.game?.score ?? 'Score'}</span>
        <span className={styles.value}>{score}</span>
      </div>
      <div className={styles.progress}>
        <span className={styles.label}>{strings?.game?.exercise ?? 'Exercice'}</span>
        <span className={styles.value}>
          {exerciseNumber} {strings?.game?.of ?? '/'} 10
        </span>
      </div>
    </div>
  )
}
