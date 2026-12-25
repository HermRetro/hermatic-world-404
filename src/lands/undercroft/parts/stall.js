import { still } from '../../kit/paint/decor.js'
import { ink, wood, iron } from '../furniture/piece.js'
import { size } from '../../kit/tiles.js'

// What stands in the old street at one hour and not at the other. All of it is seen in four tones only.
const R = Math.round
const pale = '#e8e2d0'

/** Whether she is where a box would be. */
const within = (h, box) =>
  h.x + 8 > box.left && h.x - 8 < box.right && h.y > box.top && h.y - 34 < box.bottom

// It takes its place only when nobody is there, and lets out whoever is.
const kind = {
  always: true,
  layer: 1,
  start(it, w) {
    it.up = w.meets(it) ? 1 : 0
    it.solid = it.up === 1
  },
  step(it, w, dt) {
    it.solid = w.meets(it) && !within(w.hero, outline(it))
    const goal = it.solid ? 1 : 0
    if (it.up === goal) return
    it.up = w.reduced ? goal : Math.max(0, Math.min(1, it.up + (goal ? dt : -dt) / it.pace))
    if (it.up === goal && w.hero.old) w.noise(it.sound, it.x, it.y)
  },
  box: (it) => (it.solid ? outline(it) : null),
  paint: (it, b) => it.shows(b, R(it.x), R(it.y), it.up),
}
const outline = (it) => ({
  left: it.x - it.w / 2,
  top: it.y - it.h,
  right: it.x + it.w / 2,
  bottom: it.y,
})

const bolts = ['#8a4a5b', '#cfc5d2', '#5d5680', '#ed965b', '#2b2549', '#a9a0bd', '#694459']
const table = still(76, 34, ({ d }) => {
  // Bolts of cloth, one beside the other, and a length of it over the edge.
  for (const [n, tone] of bolts.entries()) {
    d(ink, 7 + n * 9, 0, 9, 13)
    d(tone, 8 + n * 9, 1 + (n % 3), 7, 12)
    d(pale, 8 + n * 9, 1 + (n % 3), 7)
  }
  d(ink, 2, 12, 72, 7)
  d(wood[3], 3, 13, 70, 5)
  d(pale, 3, 13, 70, 1)
  d(ink, 4, 19, 68, 15)
  d(wood[1], 5, 19, 66, 14)
  for (let u = 9; u < 70; u += 8) d(wood[2], u, 19, 3, 14)
  d(ink, 27, 12, 20, 18)
  d('#cfc5d2', 28, 13, 18, 16)
  for (let v = 16; v < 28; v += 4) d('#8a4a5b', 28, v, 18)
})
const awning = still(84, 24, ({ d }) => {
  for (let u = 0; u < 84; u++) {
    const stripe = Math.floor(u / 12) % 2
    const end = 17 + R(4 * Math.sin((((u % 12) + 0.5) / 12) * Math.PI))
    d(ink, u, 0, 1, end + 1)
    d(stripe ? pale : '#8a4a5b', u, 1, 1, end - 1)
    if (u % 12 === 0) d(ink, u, 1, 1, end)
  }
})
// A slate for those who cannot wait: after the bell there is a bowl.
const slate = still(32, 19, ({ d }) => {
  d(ink, 0, 0, 32, 19)
  d(wood[2], 1, 1, 30, 17)
  d('#1c1934', 3, 3, 26, 13)
  for (const [v, half] of [1, 2, 2, 3, 3, 4].entries()) d(pale, 9 - half, 4 + v, 2 * half)
  d(pale, 8, 11, 2, 2)
  d(pale, 14, 9, 4)
  d(pale, 16, 8, 1, 3)
  for (const [v, half] of [4, 4, 3, 2].entries()) d(pale, 24 - half, 9 + v, 2 * half)
  d(pale, 22, 5, 1, 2)
  d(pale, 25, 6, 1, 2)
})
const folded = still(66, 12, ({ d }) => {
  d(ink, 0, 4, 66, 8)
  d(wood[2], 1, 5, 64, 6)
  d(pale, 1, 5, 64)
  d(ink, 8, 0, 40, 5)
  for (let u = 9; u < 47; u++) d(Math.floor(u / 6) % 2 ? pale : '#8a4a5b', u, 1, 1, 4)
})

function stallAt({ ctx, d }, x, y, up) {
  if (up < 0.2) return folded(ctx, x, y)
  const roof = y - 32 - R(36 * up)
  for (const u of [-36, 34]) {
    d(ink, x + u - 1, roof, 4, y - roof)
    d(wood[2], x + u, roof, 2, y - roof)
  }
  if (up === 1) table(ctx, x, y)
  awning(ctx, x, roof + 20)
  if (up < 1) return
  // One at each end, for people coming from either side.
  for (const side of [-18, 18]) {
    for (const u of [-10, 10]) d(ink, x + side + u, roof + 18, 1, 9)
    slate(ctx, x + side, roof + 44)
  }
}

/** The stall of the cloth merchant, four squares of the street. It is folded away for supper. */
export const clothStall = (options) => ({
  kind,
  era: 'then',
  w: 4 * size,
  h: 2 * size,
  dx: 1.5 * size,
  pace: 0.7,
  sound: 'cloth',
  shows: stallAt,
  ...options,
})

// A leaf of oak and iron, seen from its edge.
function leaf({ d }, x, y, up, tall) {
  const long = R(tall * up)
  const top = y - tall
  if (long < 3) return
  d(ink, x - 8, top, 16, long)
  d(wood[1], x - 7, top, 14, long - 1)
  d(wood[3], x - 7, top, 2, long - 1)
  d(wood[0], x + 3, top, 1, long - 1)
  for (let v = long - 9; v > 0; v -= 24) {
    d(ink, x - 8, top + v - 1, 16, 7)
    d(iron[2], x - 8, top + v, 16, 5)
    d(iron[4], x - 8, top + v, 16)
    for (const u of [-5, 4]) d(ink, x + u, top + v + 2, 2, 2)
  }
}

/** The leaf of the West Gate: it comes down from the arch for supper, `tall` squares high. */
export const oldGate = ({ tall = 8, ...options }) => ({
  kind,
  era: 'then',
  w: size,
  h: tall * size,
  pace: 1.1,
  sound: 'thud',
  shows: (b, x, y, up) => leaf(b, x, y, up, tall * size),
  ...options,
})

const lampKind = {
  layer: -1,
  paint(it, { d }, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const lit = w.on(it.land, 'supper')
    d(ink, x - 2, y - 52, 5, 52)
    d(iron[2], x - 1, y - 52, 2, 52)
    d(ink, x - 5, y - 4, 11, 4)
    d(iron[3], x - 4, y - 4, 9, 1)
    d(ink, x - 6, y - 66, 13, 15)
    d(lit ? '#ffffff' : '#4a4368', x - 4, y - 64, 9, 11)
    if (lit) {
      // Light one can see in four tones: a few rays.
      for (const [u, v] of [
        [-12, -62],
        [9, -62],
        [-10, -70],
        [8, -70],
        [-10, -52],
        [8, -52],
      ])
        d('#ffffff', x + u, y + v, 3, 2)
    } else d('#2b2549', x, y - 62, 1, 7)
    d(ink, x - 7, y - 68, 15, 3)
    d(ink, x - 3, y - 71, 7, 3)
  },
}
/** A lamp of the old street. Somebody lights them all for supper. */
export const oldLamp = (options) => ({ kind: lampKind, era: 'then', w: 12, h: 70, ...options })
