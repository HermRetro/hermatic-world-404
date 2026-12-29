import { emit } from '../../../lighting/lights.js'
import { cream, ink } from '../../../art/brush.js'
import { vessel } from '../../kit/parts/water/vessel.js'
import { leftOf, size, topOf } from '../../kit/tiles.js'
import { write } from '../../kit/text/write.js'
import { prints } from '../texts.js'
import { faces, goldfish } from '../look/goldfish.js'
import { submerged } from './sheet.js'

// The moon is a bucket, and a very large one. It hangs on one end of a chain and a basket on the other: what
// goes down in the one brings the other up. `land.state.hoist` is how far that has gone, 0 with the moon low
// over its reef and 1 with the basket beside the pier.
const R = Math.round
// Brighter than any other water: it is lit from within.
const bright = { skin: '#fff3bb', glint: '#fff3bb', shallow: '#ffc98a', deep: '#dd8160' }
/** Squares from one end of the way to the other. */
export const way = 29
const pace = 90 / (way * size)
const wait = 0.5
const iron = ['#171a34', '#33304f', '#565079', '#ffcc87']
/** Where the chain runs over wheels under the ceiling: column and the row whose lower edge they hang from. */
const wheels = [
  [65, 8],
  [73, 8],
  [85, 8],
]

const x = (land, col) => leftOf(land.col0) + col * size
const y = (land, row) => topOf(land.row0) + row * size
const gone = (land) => R((land.state.hoist ?? 0) * way * size)

export function links(b, u, from, to, tones = ['#1d2440', '#8f4d63', '#ed965b']) {
  b.d(tones[0], u - 1, from, 3, to - from)
  for (let v = from - (from % 6); v < to; v += 6) {
    if (v < from) continue
    b.d(tones[1], u - 1, v, 3, 3)
    b.d(tones[2], u - 1, v, 1, 2)
  }
}

/** Two of stone and she, and it goes; with less it only gives a little, and far below the moon stirs. */
const enough = 3
const sag = 0.013
const most = pace * way * size

/** What lies on it, without whatever has fallen up against that from below. */
function burden(it, w) {
  let sum = w.load(it)
  for (const one of w.awake)
    if (one.turned && one.under && w.rests(one.under, it)) sum -= one.weight ?? 1
  const print = w.gear.tools.pocket.print
  if (print?.side < 0 && w.rests(print.floor, it)) sum--
  return Math.max(0, sum)
}

const bearing = {
  always: true,
  layer: 6,
  start(it, w) {
    it.still = 0
    it.y = it.homeY + gone(it.land)
    it.speed = it.run = 0
    it.bound = null
  },
  box: (it) => ({ left: it.x - 40, right: it.x + 40, top: R(it.y), bottom: R(it.y) + 6, ledge: true }),
  step(it, w, dt) {
    const { state } = it.land
    const load = burden(it, w)
    it.weightOn = Math.min(enough, load)
    const goal = load >= enough ? 1 : Math.min(load, enough - 1) * sag
    const part = state.hoist ?? 0
    if (goal !== it.goal) {
      it.goal = goal
      it.still = 0
    }
    if (goal === part) return void (it.speed = 0)
    it.still += dt
    const far = (goal - part) * way * size
    // Giving way it does at once; before a long way it thinks.
    const long = Math.abs(far) > 3 * sag * way * size
    if (long && it.still < wait) return void (it.speed = 0)
    if (long && !it.speed) w.call('creak', it.x, it.y, it, 300)
    // It sets off slowly and arrives slowly, as whatever hangs on the other end is heavy.
    const top = Math.min(long ? most : 40, Math.sqrt(2 * 60 * Math.abs(far)) + 5)
    const want = Math.sign(far) * top
    it.speed += Math.max(-110 * dt, Math.min(110 * dt, want - it.speed))
    const px = Math.abs(it.speed * dt) >= Math.abs(far) ? far : it.speed * dt
    const next = px === far ? goal : part + px / (way * size)
    if (!w.glide(it, it.homeX, it.homeY + next * way * size)) return void (it.speed = 0)
    state.hoist = next
    it.run += Math.abs(px)
    if (it.run > 26) {
      it.run = 0
      w.noise('chain', it.x, it.y, { volume: 0.5 })
    }
    if (next === 1 || next === 0) w.call('clank', it.x, it.y, it, 260)
  },
  landed(it, w, body, speed) {
    if (speed > 90) w.noise('creak', it.x, it.y)
  },
  paint(it, b, w) {
    const { land } = it
    const top = R(it.y)
    links(b, it.x - 34, y(land, 9), top - 26)
    links(b, it.x + 34, y(land, 9), top - 26)
    for (const s of [-1, 1]) {
      // Two hooks take the boards by their ends.
      b.line(iron[0], it.x + s * 34, top - 26, it.x + s * 38, top, 3)
      b.line(iron[2], it.x + s * 34, top - 26, it.x + s * 38, top, 1)
    }
    b.d(ink, it.x - 41, top - 1, 82, 9)
    for (let n = 0; n < 5; n++) {
      const u = it.x - 40 + n * 16
      b.d('#7a3357', u, top, 15, 7)
      b.d('#b34a5f', u, top, 15, 3)
      // Worn into each board: a stone, and two small feet.
      b.d('#552746', u + 3, top + 4, 5, 2)
      b.d('#552746', u + 10, top + 4, 1, 2)
      b.d('#552746', u + 12, top + 4, 1, 2)
    }
    b.d('#ffcc87', it.x - 40, top, 80, 1)
    // Brass rollers and the stops under the two stones.
    for (let u = -32; u <= 26; u += 5) {
      b.d(iron[0], it.x + u, top, 3, 3)
      b.d(iron[3], it.x + u, top + 1, 2, 1)
    }
    for (const u of [-34, -14]) b.d(iron[2], it.x + u, top - 2, 3, 4)
    // A rail on the right only.
    b.d(iron[0], it.x + 36, top - 24, 4, 24)
    b.d(iron[2], it.x + 37, top - 24, 1, 24)
    // Three brass slots in the rail. One lights under her feet, two under a stone.
    for (let n = 0; n < enough; n++) {
      const v = top - 6 - n * 7
      b.d(ink, it.x + 34, v - 1, 8, 6)
      b.d(iron[2], it.x + 35, v, 6, 4)
      b.d(n < it.weightOn ? cream : iron[0], it.x + 36, v + 1, 4, 2)
    }
  },
}

/** Stands with its boards level with the upper edge of row `row`; five squares wide. */
export const basket = ({ col, row, land, ...more }) => ({
  id: 'basket',
  kind: bearing,
  x: land.at[0] + (col + 0.5) * size,
  y: land.at[1] + row * size,
  w: 84,
  h: 40,
  ...more,
})

// Fish that live in it, seen from the side.
const fish = [
  [18, -30, 9, 1],
  [40, 22, -7, -1],
  [55, -52, 6, 1],
  [30, 50, 8, -1],
]

const hoop = {
  always: true,
  layer: 3,
  start(it) {
    it.y = it.homeY - gone(it.land)
  },
  box(it) {
    // Two rims to stand on, on either side of either.
    const [a, z] = [R(it.y) - 8, R(it.y) + 8]
    return [
      { left: it.x - 120, right: it.x - 89, top: a, bottom: z },
      { left: it.x + 89, right: it.x + 120, top: a, bottom: z },
    ]
  },
  step(it, w, dt) {
    w.glide(it, it.homeX, it.homeY - gone(it.land))
    faces(it, w, dt)
  },
  paint(it, b, w, t) {
    const { ctx } = b
    const [cx, cy] = [R(it.x), R(it.y)]
    const r = 88
    for (const [n, tone] of [
      cream,
      '#ffe0a0',
      '#ffcc87',
      '#ffb07a',
      '#f09a6c',
      '#dd8160',
      '#c3695c',
    ].entries()) {
      const from = [0, 12, 26, 41, 56, 69, 79][n]
      for (let v = from; v < ([12, 26, 41, 56, 69, 79][n] ?? r); v++) {
        const half = R(Math.sqrt(r * r - v * v))
        // Bands that meet in a weave of single rows.
        const seam = v === from && n ? 2 : 0
        b.d(tone, cx - half + seam, cy - v - 1, 2 * half - seam, 1)
        b.d(tone, cx - half + seam, cy + v, 2 * half - seam, 1)
      }
    }
    const time = w.reduced ? 0 : t
    goldfish(it, b, w, time, cx, cy)
    for (const [far, v, speed, way] of fish) {
      const u = R(Math.sin(time * 0.02 * speed + far) * (r - 26 - Math.abs(v) * 0.5))
      const s = Math.cos(time * 0.02 * speed + far) * speed > 0 ? 1 : -1
      ctx.globalAlpha = 0.75
      b.d('#a9545a', cx + u - 3, cy + v, 7, 3)
      b.d('#a9545a', cx + u - s * 5, cy + v - 1, 2, 5)
      b.d('#a9545a', cx + u - 1, cy + v + (way > 0 ? -1 : 3), 3, 1)
      ctx.globalAlpha = 1
    }
    submerged(b, w, t, (x, y) => Math.hypot(x - cx, y - cy) < r)
    emit(ctx, cx, cy, 230, 0xffb07a, 0.9)
    emit(ctx, cx, cy, 120, 0xffcc87, 0.6)
  },
}

const frame = {
  always: true,
  layer: 7,
  start: hoop.start,
  step(it) {
    it.y = it.homeY - gone(it.land)
  },
  paint(it, b) {
    const { land } = it
    const [cx, cy] = [R(it.x), R(it.y)]
    // The chains go up to their wheels, however far that is, and on to the basket along the ceiling.
    for (const s of [-1, 1]) links(b, cx + s * 64, y(land, 9) + 8, cy - 68)
    for (let n = 0; n < 420; n++) {
      const a = (n * Math.PI * 2) / 420
      const [u, v] = [Math.cos(a), Math.sin(a)]
      b.d(iron[0], cx + u * 93 - 2, cy + v * 93 - 2, 4, 4)
      b.d(iron[1], cx + u * 92 - 1, cy + v * 92 - 1, 3, 3)
    }
    for (let n = 0; n < 420; n++) {
      const a = (n * Math.PI * 2) / 420
      b.d(iron[n % 21 < 2 ? 3 : 2], cx + Math.cos(a) * 91, cy + Math.sin(a) * 91, 1, 1)
    }
    for (const s of [-1, 1]) {
      const left = s < 0 ? cx - 120 : cx + 89
      b.d(iron[0], left - 1, cy - 9, 33, 18)
      b.d(iron[1], left, cy - 8, 31, 16)
      b.d(iron[2], left, cy - 2, 31, 4)
      b.d(iron[3], left, cy - 8, 31, 1)
      b.d(iron[3], left, cy + 7, 31, 1)
      for (const u of [4, 15, 26]) b.d(iron[3], left + u, cy, 2, 1)
    }
    // It is the hoop of a skirt. Which side of it is the right one is not to be seen from the word.
    b.d(iron[1], cx - 17, cy + 87, 34, 11)
    b.d(iron[2], cx - 17, cy + 87, 34, 1)
    write(b, prints.hoop, cx, cy + 89, { align: 'center', font: 'small', color: iron[3] })
  },
}

const wheel = {
  always: true,
  layer: -3,
  paint(it, b, w) {
    const { land } = it
    const turn = (land.state.hoist ?? 0) * way
    const top = y(land, 9)
    // Along the ground of the wood, from wheel to wheel.
    for (let u = x(land, wheels[0][0]); u < x(land, wheels[2][0]); u += 6) {
      b.d('#8f4d63', u, top + 5, 3, 2)
      b.d('#ed965b', u, top + 5, 2, 1)
    }
    for (const [col] of wheels) {
      const u = R(x(land, col) + 5)
      b.d(iron[0], u - 3, top - 3, 6, 14)
      b.disk(iron[0], u, top + 10, 10)
      b.disk(iron[1], u, top + 10, 9)
      b.disk(iron[0], u, top + 10, 6)
      for (let n = 0; n < 4; n++) {
        const a = turn + (n * Math.PI) / 4
        b.line(
          iron[2],
          u - Math.cos(a) * 6,
          top + 10 - Math.sin(a) * 6,
          u + Math.cos(a) * 6,
          top + 10 + Math.sin(a) * 6,
        )
      }
      b.disk(iron[3], u, top + 10, 2)
    }
  },
}

/** The moon with its hoop, its chains and their wheels; `col`, `row` is the square of its middle. */
export function moon({ col, row, land }) {
  const place = {
    x: land.at[0] + (col + 0.5) * size,
    y: land.at[1] + (row + 0.5) * size,
    w: 260,
    h: 200,
  }
  return [
    { id: 'moon-face', kind: hoop, ...place },
    vessel({
      id: 'moon',
      ball: { x: col, y: row, r: 88 },
      two: true,
      tone: bright,
      era: 'now',
      path: (it) => [place.x, place.y - gone(it.land)],
    }),
    { id: 'moon-hoop', kind: frame, ...place, h: 260 },
    {
      id: 'moon-wheels',
      kind: wheel,
      x: land.at[0] + 75 * size,
      y: land.at[1] + 10 * size,
      w: 400,
      h: 60,
    },
  ]
}
