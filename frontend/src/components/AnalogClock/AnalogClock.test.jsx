import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render } from '@testing-library/react'
import AnalogClock from './index'

vi.mock('../../context/GameContext', () => ({
  useGameContext: () => ({ language: 'fr' }),
}))

describe('AnalogClock', () => {
  it('renders an SVG element', () => {
    const { container } = render(<AnalogClock hour={3} minute={15} />)
    expect(container.querySelector('svg')).toBeTruthy()
  })

  it('has an accessible aria-label describing the time', () => {
    const { container } = render(<AnalogClock hour={3} minute={15} />)
    const svg = container.querySelector('svg')
    expect(svg.getAttribute('aria-label')).toBe('Clock showing 3 hours 15 minutes')
  })

  it('renders all 12 numbers', () => {
    const { container } = render(<AnalogClock hour={12} minute={0} />)
    const texts = container.querySelectorAll('text')
    expect(texts.length).toBe(12)
  })

  it('renders two hand lines (hour + minute)', () => {
    const { container } = render(<AnalogClock hour={6} minute={30} />)
    const lines = container.querySelectorAll('line')
    expect(lines.length).toBe(2)
  })

  it('hour hand has correct rotation transform for 3h00', () => {
    const { container } = render(<AnalogClock hour={3} minute={0} />)
    const lines = container.querySelectorAll('line')
    const hourHand = lines[0]
    expect(hourHand.getAttribute('transform')).toContain('rotate(90')
  })

  it('minute hand has correct rotation transform for 15 minutes', () => {
    const { container } = render(<AnalogClock hour={3} minute={15} />)
    const lines = container.querySelectorAll('line')
    const minuteHand = lines[1]
    expect(minuteHand.getAttribute('transform')).toContain('rotate(90')
  })
})
