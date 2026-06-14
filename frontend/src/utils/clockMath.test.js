import { describe, it, expect } from 'vitest'
import { getMinuteAngle, getHourAngle, formatTimeForSpeech } from './clockMath'

describe('getMinuteAngle', () => {
  it('0 minutes = 0 degrees', () => expect(getMinuteAngle(0)).toBe(0))
  it('15 minutes = 90 degrees', () => expect(getMinuteAngle(15)).toBe(90))
  it('30 minutes = 180 degrees', () => expect(getMinuteAngle(30)).toBe(180))
  it('45 minutes = 270 degrees', () => expect(getMinuteAngle(45)).toBe(270))
  it('5 minutes = 30 degrees', () => expect(getMinuteAngle(5)).toBe(30))
  it('10 minutes = 60 degrees', () => expect(getMinuteAngle(10)).toBe(60))
  it('20 minutes = 120 degrees', () => expect(getMinuteAngle(20)).toBe(120))
  it('25 minutes = 150 degrees', () => expect(getMinuteAngle(25)).toBe(150))
  it('35 minutes = 210 degrees', () => expect(getMinuteAngle(35)).toBe(210))
  it('40 minutes = 240 degrees', () => expect(getMinuteAngle(40)).toBe(240))
  it('50 minutes = 300 degrees', () => expect(getMinuteAngle(50)).toBe(300))
  it('55 minutes = 330 degrees', () => expect(getMinuteAngle(55)).toBe(330))
})

describe('getHourAngle', () => {
  it('12h00 = 0 degrees', () => expect(getHourAngle(12, 0)).toBe(0))
  it('3h00 = 90 degrees', () => expect(getHourAngle(3, 0)).toBe(90))
  it('6h00 = 180 degrees', () => expect(getHourAngle(6, 0)).toBe(180))
  it('9h00 = 270 degrees', () => expect(getHourAngle(9, 0)).toBe(270))
  it('3h30 includes 15-degree minute offset', () => {
    expect(getHourAngle(3, 30)).toBe(90 + 15)
  })
  it('6h30 includes 15-degree minute offset', () => {
    expect(getHourAngle(6, 30)).toBeCloseTo(180 + 15)
  })
})

describe('formatTimeForSpeech — French', () => {
  it('3h00', () => expect(formatTimeForSpeech(3, 0, 'fr')).toBe('Il est trois heures.'))
  it('1h00 (singular heure)', () => expect(formatTimeForSpeech(1, 0, 'fr')).toBe('Il est une heure.'))
  it('3h15 = et quart', () => expect(formatTimeForSpeech(3, 15, 'fr')).toBe('Il est trois heures et quart.'))
  it('3h30 = et demie', () => expect(formatTimeForSpeech(3, 30, 'fr')).toBe('Il est trois heures et demie.'))
  it('3h45 = moins le quart', () => expect(formatTimeForSpeech(3, 45, 'fr')).toBe('Il est quatre heures moins le quart.'))
  it('12h45 = une heure moins le quart', () => expect(formatTimeForSpeech(12, 45, 'fr')).toBe('Il est une heure moins le quart.'))
  it('5h20 = cinq heures vingt', () => expect(formatTimeForSpeech(5, 20, 'fr')).toBe('Il est cinq heures 20.'))
  it('7h05 = sept heures 5', () => expect(formatTimeForSpeech(7, 5, 'fr')).toBe('Il est sept heures 5.'))
})

describe('formatTimeForSpeech — Spanish', () => {
  it('1h00 = Es la una en punto', () => expect(formatTimeForSpeech(1, 0, 'es')).toBe('Es la una en punto.'))
  it('3h00 = Son las tres en punto', () => expect(formatTimeForSpeech(3, 0, 'es')).toBe('Son las tres en punto.'))
  it('3h15 = y cuarto', () => expect(formatTimeForSpeech(3, 15, 'es')).toBe('Son las tres y cuarto.'))
  it('3h30 = y media', () => expect(formatTimeForSpeech(3, 30, 'es')).toBe('Son las tres y media.'))
  it('3h45 = menos cuarto', () => expect(formatTimeForSpeech(3, 45, 'es')).toBe('Son las cuatro menos cuarto.'))
  it('12h45 = la una menos cuarto', () => expect(formatTimeForSpeech(12, 45, 'es')).toBe('Es la una menos cuarto.'))
  it('5h20 = veinte', () => expect(formatTimeForSpeech(5, 20, 'es')).toBe('Son las cinco y veinte.'))
  it('2h10 = diez', () => expect(formatTimeForSpeech(2, 10, 'es')).toBe('Son las dos y diez.'))
})
