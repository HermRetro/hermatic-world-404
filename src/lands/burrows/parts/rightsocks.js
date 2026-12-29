import { ink } from '../../../art/brush.js'

const R = Math.round
const apart = 15
const wools = [
  ['#a04a68', '#d07a80'],
  ['#56685a', '#b3ab70'],
  ['#c57351', '#ffcc87'],
  ['#4a6b7c', '#7fb6bd'],
  ['#e8a95e', '#fff3bb'],
  ['#6b5a8a', '#c9b3c0'],
]

const placeOf = (it, n) => {
  const row = n % 2
  const x = it.x - it.w / 2 + 8 + apart * (n >> 1) + 7 * row
  return { x, y: it.y - 34 + 15 * row }
}
const nearest = (it, h) => {
  const n = Math.round((h.x - (it.x - it.w / 2 + 8)) / apart) * 2
  return Math.max(0, Math.min(it.count - 2, n))
}

const kind = {
  reach: 0,
  start(it) {
    it.at = Array(it.count).fill(-99)
    it.next = 0
  },
  // The kettle, the horn and the odd sock interrupt the two long lines.
  prompt: (it,w) => it.land.things.some(one => (one.name==='sock-kettle'||one.name==='horned'||one.name==='last-sock') &&
       Math.abs(w.hero.x - one.x) < one.w/2+(one.reach??one.kind.reach??14)) ? null : 'Touch',
  use(it, w, h) {
    // The upper one and the lower one by turns, so that all of them get their puff.
    const n = nearest(it, h) + (it.next++ % 2)
    it.at[n] = w.time
    const { x, y } = placeOf(it, n)
    w.noise('puff', x, y + 6, { soft: true, pitch: 0.8 + (n % 5) * 0.14 })
    w.puff({ x, y: y + 9, wide: 4, count: 7, vx: h.dir * 16, vy: -12, spread: 18, life: 1.1, gravity: 26, colors: ['#c9b3a8', '#f3e0bb', wools[n % 6][1]] }) // prettier-ignore
    return 'operate'
  },
  paint(it, b, w) {
    // Two lines with pegs, from a nail to a nail to a nail.
    const left = R(it.x - it.w / 2)
    for (const row of [0, 1])
      for (let u = 0; u < it.w; u += 4) {
        const sag = R(2.4 * Math.sin(((u % 60) / 60) * Math.PI))
        b.d('#8d5a4c', left + u, R(it.y) - 37 + 15 * row + sag, 4, 1)
        if (u % 60 === 0) b.d(ink, left + u - 1, R(it.y) - 39 + 15 * row, 3, 3)
      }
    for (let n = 0; n < it.count; n++) {
      const { x, y } = placeOf(it, n)
      const age = w.time - it.at[n]
      const sway = w.reduced || age > 1.4 ? 0 : R(3 * Math.sin(age * 9) * (1 - age / 1.4))
      sock(b, R(x), R(y), wools[(n * 5) % 6], sway, 7 + ((n * 7) % 3))
    }
  },
}

/** All of them for the right foot. */
function sock(b, x, y, wools, sway, tall) {
  const [wool, light] = wools
  b.d('#ffcc87', x - 1, y - 2, 2, 4)
  b.d(ink, x - 3, y, 7, 5)
  b.d(light, x - 2, y + 1, 5, 2)
  b.d(ink, x - 3 + (sway >> 1), y + 4, 7, tall - 2)
  b.d(wool, x - 2 + (sway >> 1), y + 3, 5, tall - 2)
  b.d(ink, x - 3 + sway, y + tall, 11, 6)
  b.d(wool, x - 2 + sway, y + tall, 9, 4)
  b.d(light, x + 5 + sway, y + tall, 2, 4)
}

/** Forty socks on two lines along a corridor, `count` of them. What they have lost by their stay in a root is dust. */
/** @param {{ count?: number, [more: string]: any }} [options] */
export const rightSocks = ({ count = 40, ...more } = {}) => ({
  kind,
  count,
  w: apart * (count >> 1) + 8,
  h: 40,
  ...more,
})
