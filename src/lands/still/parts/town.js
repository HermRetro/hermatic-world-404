import { looks } from '../../kit/parts/folk/index.js'
import { children } from '../../kit/parts/folk/children.js'
import { still } from '../../kit/paint/decor.js'

// The market round the inn, on the old page, on an ordinary day: two stalls, people who wait for the tram and are asked
// not to run, and a boy whose ball comes down again. Everything here goes by the clock of the game.
const R = Math.round
const [ink, dark, wood, face, light, rim] = [
  '#2a2440',
  '#5a3142',
  '#8f4d49',
  '#c57351',
  '#ffcc87',
  '#fff3bb',
]

// ---- the stalls

const booth = still(84, 66, ({ d }) => {
  for (const u of [5, 75]) {
    d(ink, u - 1, 12, 5, 54)
    d(wood, u, 12, 3, 54)
  }
  for (let u = 0; u < 84; u++) {
    const stripe = Math.floor(u / 12) % 2
    const long = 15 + R(2.4 * Math.sin((u / 12) * Math.PI) ** 2)
    d(ink, u, 2, 1, long + 1)
    d(stripe ? rim : face, u, 3, 1, long - 1)
    d(stripe ? light : dark, u, long, 1, 1)
  }
  d(ink, 0, 0, 84, 4)
  d(light, 1, 1, 82, 2)
  d(ink, 2, 41, 80, 7)
  d(face, 3, 42, 78, 5)
  d(rim, 3, 42, 78, 1)
  d(ink, 8, 48, 68, 16)
  d(dark, 9, 48, 66, 15)
  for (let u = 14; u < 72; u += 13) d(wood, u, 49, 2, 13)
})
const wares = [
  // Apples in a heap, and clocks in a row.
  ({ d }, x, y) => {
    for (let v = 0; v < 4; v++)
      for (let u = 0; u < 7 - v; u++) {
        d(ink, x - 26 + u * 8 + v * 4, y - 30 - v * 5, 7, 6)
        d(light, x - 25 + u * 8 + v * 4, y - 29 - v * 5, 5, 4)
      }
  },
  ({ d }, x, y, t) => {
    for (let n = 0; n < 5; n++) {
      const u = x - 28 + n * 13
      d(ink, u, y - 35 - (n % 2) * 3, 11, 11 + (n % 2) * 3)
      d(rim, u + 2, y - 33 - (n % 2) * 3, 7, 7)
      d(ink, u + 5, y - 32 - (n % 2) * 3, 1, 3)
      d(ink, u + 5 + (Math.floor(t) % 2), y - 30 - (n % 2) * 3, 2, 1)
    }
  },
]
const stall = {
  layer: -2,
  paint(it, b, w, time) {
    const t = w.reduced ? 1 : time
    const [x, y] = [R(it.x), R(it.y)]
    // Whoever sells stands behind the board and looks after everybody who goes by.
    const way = Math.sign(w.hero.x - x) || 1
    looks[it.look].show(b.ctx, x, y, { act: 'idle', n: Math.floor(t * 2) % 8, gaze: 0 }, way)
    booth(b.ctx, x, y)
    wares[it.n](b, x, y, t)
  },
}
export const stalls = [
  { kind: stall, era: 'then', id: 'stall-0', n: 0, look: 'gardener', w: 84, h: 66 },
  { kind: stall, era: 'then', id: 'stall-1', n: 1, look: 'mender', w: 84, h: 66 },
]

// ---- those who wait

const waits = {
  layer: -1,
  paint(it, b, w, time) {
    const t = w.reduced ? 0 : time
    // Every now and then all of them move up by half a step, though nothing has come.
    const up = R(3 * Math.min(1, Math.max(0, (t % 9) - 8) * 2))
    const looksOut = (t + it.n * 0.8) % 7 < 1.4
    const p = { act: 'idle', n: Math.floor(t * 2 + it.n) % 8, gaze: looksOut ? 0 : 1, step: 0 }
    looks[it.look].show(b.ctx, R(it.x) + up, R(it.y), p, looksOut ? -1 : 1)
  },
}
export const inLine = ['widow', 'gentleman', 'sailor', 'postman'].map((look, n) => ({
  kind: waits,
  era: 'then',
  id: 'waits-' + n,
  n,
  look,
  w: 20,
  h: 40,
}))

// ---- the boy

const flight = 1.5
const plays = {
  layer: 1,
  paint(it, b, w, time) {
    const u = w.reduced ? 0.4 : (time % flight) / flight
    const [x, y] = [R(it.x), R(it.y)]
    const catches = u < 0.12 || u > 0.9
    children[2].show(b.ctx, x, y, { act: 'work', n: catches ? 0 : 1, gaze: catches ? 0 : -1 }, 1)
    const v = y - 24 - R(4 * 46 * u * (1 - u))
    b.d(ink, x + 8, v - 1, 7, 9)
    b.d(ink, x + 7, v, 9, 7)
    b.d(light, x + 8, v, 7, 7)
    b.d(rim, x + 9, v, 3, 3)
    b.d(face, x + 8, v + 4, 7, 1)
  },
}
export const boy = () => ({ kind: plays, era: 'then', id: 'boy', w: 20, h: 40 })
