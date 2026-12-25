import { windAt } from '../kit/parts/currents/winds.js'
import { at } from '../kit/place.js'
import { source } from '../sound/source.js'
import { gustIn } from './parts/wind.js'
import { yOf } from './squares.js'

// Over the crowns the wind has a high voice and in the Street a low one. In the lee it has none, and there one
// hears everything else.
const voice = {
  always: true,
  start: (it) => (it.air = it.gust = 0),
  step(it, w) {
    const h = w.hero
    if (!h) return
    if (w.ticks % 6 === 0) {
      it.air = Math.abs(windAt(w, h.x, h.y - 16)) / 240
      it.lanes ??= it.land.things.filter((one) => one.parts && one.dir)
      it.gust = it.lanes.reduce((most, one) => Math.max(most, gustIn(one, h.x)), 0)
    }
    if (it.air < 0.1) return
    const high = h.y < yOf(16)
    w.hold('wind', {
      id: it.id,
      pitch: (high ? 9 : 0) + 4 * it.gust,
      gain: Math.min(0.75, 0.22 + 0.25 * it.air + 0.25 * it.gust),
    })
  },
}

const hears = (col, row, options) => at(col, row, source({ range: 300, free: true, ...options }))
export const sounds = [
  at(100, 5, { kind: voice, id: 'wind-voice', free: true }),
  // Under the grass somebody breathes, very slowly.
  hears(72, 21, { sound: 'great-breath', every: 10, range: 520, when: '!flown' }),
  hears(52, 73, { sound: 'frog', every: 7.3, range: 420 }),
  hears(101, 51, { sound: 'tock', every: 2, range: 260 }),
  hears(194, 34, { sound: 'fire', every: 1.9, range: 220 }),
  hears(74, 69, { sound: 'steam', every: 9, range: 260 }),
  hears(130, 34, { sound: 'bee', every: 2.4, when: '!bees' }),
  // The two boughs that carry the Street give in thirds.
  hears(64, 38, { sound: 'bough', every: 11, note: 0, range: 420 }),
  hears(166, 38, { sound: 'bough', every: 13, note: 2, range: 420 }),
].flat()
