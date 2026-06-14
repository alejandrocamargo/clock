const HOUR_NAMES_FR = {
  1: 'une', 2: 'deux', 3: 'trois', 4: 'quatre', 5: 'cinq', 6: 'six',
  7: 'sept', 8: 'huit', 9: 'neuf', 10: 'dix', 11: 'onze', 12: 'douze',
}

const HOUR_NAMES_ES = {
  1: 'la una', 2: 'las dos', 3: 'las tres', 4: 'las cuatro', 5: 'las cinco',
  6: 'las seis', 7: 'las siete', 8: 'las ocho', 9: 'las nueve', 10: 'las diez',
  11: 'las once', 12: 'las doce',
}

const MINUTE_NAMES_ES = {
  5: 'cinco', 10: 'diez', 15: 'un cuarto', 20: 'veinte', 25: 'veinticinco',
  35: 'treinta y cinco', 40: 'cuarenta', 45: 'cuarenta y cinco', 50: 'cincuenta', 55: 'cincuenta y cinco',
}

export function getMinuteAngle(minute) {
  return (minute / 60) * 360
}

export function getHourAngle(hour, minute) {
  return ((hour % 12) / 12) * 360 + (minute / 60) * 30
}

export function formatTimeForSpeech(hour, minute, lang) {
  if (lang === 'fr') {
    const h = HOUR_NAMES_FR[hour]
    if (minute === 0) return `Il est ${h} heure${hour === 1 ? '' : 's'}.`
    if (minute === 15) return `Il est ${h} heure${hour === 1 ? '' : 's'} et quart.`
    if (minute === 30) return `Il est ${h} heure${hour === 1 ? '' : 's'} et demie.`
    if (minute === 45) {
      const nextHour = (hour % 12) + 1
      const nh = HOUR_NAMES_FR[nextHour]
      return `Il est ${nh} heure${nextHour === 1 ? '' : 's'} moins le quart.`
    }
    return `Il est ${h} heure${hour === 1 ? '' : 's'} ${minute}.`
  }

  // Spanish
  const h = HOUR_NAMES_ES[hour]
  const verb = hour === 1 ? 'Es' : 'Son'
  if (minute === 0) return `${verb} ${h} en punto.`
  if (minute === 15) return `${verb} ${h} y cuarto.`
  if (minute === 30) return `${verb} ${h} y media.`
  if (minute === 45) {
    const nextHour = (hour % 12) + 1
    const nh = HOUR_NAMES_ES[nextHour]
    const nextVerb = nextHour === 1 ? 'Es' : 'Son'
    return `${nextVerb} ${nh} menos cuarto.`
  }
  const m = MINUTE_NAMES_ES[minute] || String(minute)
  return `${verb} ${h} y ${m}.`
}
