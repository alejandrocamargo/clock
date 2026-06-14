import { getHourAngle, getMinuteAngle } from '../../utils/clockMath'
import styles from './AnalogClock.module.css'

const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]

function numberPosition(n) {
  const angle = ((n / 12) * 360 - 90) * (Math.PI / 180)
  const r = 38
  return {
    x: 50 + r * Math.cos(angle),
    y: 50 + r * Math.sin(angle),
  }
}

export default function AnalogClock({ hour, minute }) {
  const hourAngle = getHourAngle(hour, minute)
  const minuteAngle = getMinuteAngle(minute)

  return (
    <svg
      viewBox="0 0 100 100"
      className={styles.clock}
      aria-label={`Clock showing ${hour} hours ${minute} minutes`}
      role="img"
    >
      {/* Face */}
      <circle cx="50" cy="50" r="48" fill="white" stroke="#3B82F6" strokeWidth="3" />

      {/* Numbers */}
      {NUMBERS.map((n) => {
        const { x, y } = numberPosition(n)
        return (
          <text
            key={n}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="8"
            fontWeight="bold"
            fill="#1E3A5F"
          >
            {n}
          </text>
        )
      })}

      {/* Hour hand */}
      <line
        x1="50"
        y1="50"
        x2="50"
        y2="22"
        stroke="#1E3A5F"
        strokeWidth="4"
        strokeLinecap="round"
        transform={`rotate(${hourAngle}, 50, 50)`}
        className={styles.hand}
      />

      {/* Minute hand */}
      <line
        x1="50"
        y1="50"
        x2="50"
        y2="14"
        stroke="#3B82F6"
        strokeWidth="3"
        strokeLinecap="round"
        transform={`rotate(${minuteAngle}, 50, 50)`}
        className={styles.hand}
      />

      {/* Center dot */}
      <circle cx="50" cy="50" r="3" fill="#1E3A5F" />
    </svg>
  )
}
