// The clouds follow the hour as the sky behind them does. Night is always there, dusk lies over it and day over
// that, so what is in front only has to be thinned out.
const ramp = (hour, from, to) => Math.max(0, Math.min(1, (hour - from) / (to - from)))
/** @param {number} hour @param {number[]} times when it begins to come, is there, begins to go, is gone */
const share = (hour, times) => {
  const [wakes, up, sinks, gone] = times
  return hour < 12 ? ramp(hour, wakes, up) : 1 - ramp(hour, sinks, gone)
}

const noon = [6.6, 7.6, 17, 18.2]
const glow = [4.8, 6, 19, 20.4]

export const day = (w) => share(w.hour(), noon)
export const dusk = (w) => (day(w) === 1 ? 0 : share(w.hour(), glow))
export const night = (w) => (day(w) === 1 || dusk(w) === 1 ? 0 : 1)
export const hours = { night, dusk, day }
