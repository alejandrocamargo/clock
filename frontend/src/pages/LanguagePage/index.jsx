import { useNavigate } from 'react-router-dom'
import { useGameContext } from '../../context/GameContext'
import { useGame } from '../../hooks/useGame'
import styles from './LanguagePage.module.css'

const LANGUAGES = [
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
]

export default function LanguagePage() {
  const navigate = useNavigate()
  const { language } = useGameContext()
  const { startGame } = useGame()

  async function handleSelect(lang) {
    await startGame(lang)
    navigate('/game')
  }

  function handleKeyDown(e, lang) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleSelect(lang)
    }
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>
        {language === 'es' ? 'Elige tu idioma' : 'Choisissez votre langue'}
      </h1>
      <div className={styles.options}>
        {LANGUAGES.map(({ code, label, flag }) => (
          <button
            key={code}
            className={`${styles.option} ${code === language ? styles.selected : ''}`}
            onClick={() => handleSelect(code)}
            onKeyDown={(e) => handleKeyDown(e, code)}
            aria-label={label}
            type="button"
          >
            <span className={styles.flag}>{flag}</span>
            <span className={styles.label}>{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
