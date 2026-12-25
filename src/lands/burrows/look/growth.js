import { ink } from '../../../art/brush.js'
import { fittings, growth, sling } from '../../kit/paint/fittings.js'
import { buried } from './buried.js'
import { seams, torn } from './edges.js'

// What grows on the ground and hangs from the roof, by what it grows on.
const R = Math.round
const bark = ['#35203a', '#54303f', '#7b4442', '#a65d4a', '#d08a5c']

/** A root out of the roof, thicker where it begins, with a hair or two. */
function hairs(b, s) {
  if (s.chance() > 0.34) return
  const u = R(s.chance() * 14)
  const long = 10 + s.chance() * 38
  const x = s.x - 8 + u
  const y = s.roof(u) - 3
  const bow = (s.chance() - 0.5) * 12
  const thick = 2 + s.chance() * 3
  for (let j = 0; j < long; j++) {
    const v = j / long
    const w = Math.max(1, R(thick * (1 - v)))
    const at = x + bow * v * v + Math.sin(j * 0.3)
    b.d(ink, at - 1, y + j, w + 2, 1)
    b.d(bark[1], at, y + j, w, 1)
    b.d(j % 5 ? bark[2] : bark[3], at, y + j, 1, 1)
  }
}

/** Short dry grass on earth, moss that stands up on the blanket, nothing on bark or wool. */
function floor(b, s) {
  if (s.stuff === 4) {
    if (s.chance() > 0.75) return
    for (let n = 0; n < 4; n++) {
      const u = R(s.chance() * 15)
      const tall = 1 + s.chance() * 4
      b.d(n % 2 ? '#dcd58c' : '#7d8a63', s.x - 8 + u, s.floor(u) - tall, 1, tall + 1)
    }
    return
  }
  if (s.stuff === 1 && s.chance() < 0.4) b.tuft(s.x, s.floor(8), 4)
}

/**
 * What she climbs is a rope with knots, but the way up to the flap is a root with pegs in it.
 * @param {(s: any) => boolean} pegged
 */
const climbing = (pegged) => (b, s, k) => {
  const { x, y } = s
  if (!pegged(s)) {
    sling(b, x, y, y + 16)
    if (s.row % 3 === 0) {
      b.d(ink, x - 3, y + 4, 6, 5)
      b.d(bark[3], x - 2, y + 5, 4, 3)
      b.d('#ffcc87', x - 2, y + 5, 3, 1)
    }
    if (!s.open(0, -1)) b.d(ink, x - 4, y - 2, 8, 4)
    if (!s.is(0, 1, k.climb) && s.open(0, 1)) b.d('#ffcc87', x - 1, y + 14, 2, 5)
    return
  }
  const bow = (v) => 2 * Math.sin(v * 0.05)
  for (let v = 0; v < 16; v++) {
    const at = R(x + bow(y + v))
    b.d(ink, at - 5, y + v, 10, 1)
    b.d(bark[1], at - 4, y + v, 8, 1)
    b.d(bark[2], at - 4, y + v, 5, 1)
    b.d(bark[3], at - 4, y + v, 1, 1)
  }
  for (const [side, v] of [
    [-1, 3],
    [1, 11],
  ]) {
    const at = R(x + bow(y + v)) + (side < 0 ? -11 : 3)
    b.d(ink, at, y + v - 1, 9, 5)
    b.d(bark[3], at + 1, y + v, 7, 3)
    b.d('#ffcc87', at + 1, y + v, 7, 1)
  }
}

const pegs = (s) => s.col - -205 === 154
const plank = ['#c57351', '#9f514b', '#6d3945']

export const passes = [
  torn,
  seams,
  buried,
  fittings({ plank, vine: climbing(pegs), arms: 4 }),
  growth({ floor, roof: hairs, spikes: 0, roots: 0.12, stones: 0 }),
]
