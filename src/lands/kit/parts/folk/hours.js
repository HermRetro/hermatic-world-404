import { forecastAt } from '../../../../nature/simulation.js'

/** Whether an hour lies in a stretch of the day, which may go over midnight. */
export const within = (hour, [from, to]) =>
  from <= to ? hour >= from && hour < to : hour >= from || hour < to

// How long an hour lasts, in seconds.
const long = 75

/** Keeps the hour and the weather where somebody is. The sky is asked once a second. */
export function weathered(it, w, dt) {
  const own = w.hour?.()
  if (!w.sky) {
    it.hour = own ?? it.hour
    return
  }
  it.hour = own ?? (it.hour + dt / long) % 24
  if (it.awake && (w.ticks + it.seed) % 60) return
  const sky = forecastAt(w.sky, it.x)
  it.hour = own ?? sky.hour
  it.weather = sky.strength > 0.4 ? sky.weather : 'clear'
}
