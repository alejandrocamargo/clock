import { useState } from 'react'
import styles from './AnswerGrid.module.css'

export default function AnswerGrid({ answers, onSelect, disabled = false }) {
  const [tapped, setTapped] = useState(false)

  function handleSelect(answer) {
    if (tapped || disabled) return
    setTapped(true)
    onSelect(answer)
  }

  function handleKeyDown(e, answer) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleSelect(answer)
    }
  }

  return (
    <div className={styles.grid} role="group" aria-label="Choose the correct time">
      {answers.map((answer) => (
        <button
          key={answer}
          className={styles.card}
          onClick={() => handleSelect(answer)}
          onKeyDown={(e) => handleKeyDown(e, answer)}
          disabled={tapped || disabled}
          aria-pressed={false}
          type="button"
        >
          {answer}
        </button>
      ))}
    </div>
  )
}
