import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { dust, sweep } from '../../kit/parts/movers/machinery.js'

import { cosy, floor, stoveAt, roomy } from '../look/bobroom.js'

// The pendulum of the great clock. Its bob is a house of brass, nine squares across, and somebody lives in it. It
// swings to and fro in four seconds, for ever, and takes no notice of anybody. She rides on its roof, and by the
// chimney she gets in: there stands an armchair that nobody has ever fallen out of. Wound up from inside it goes
// farther to the right than it ought to, five times, and knocks there.
const ink = '#17101c'
const [deep, dark, face, light, rim, cream] = [
  '#5c344a', '#85494a', '#a85c50', '#d07f4f', '#ffcc87', '#fff3bb',
] // prettier-ignore
const R = Math.round
const radius = 72
// The ridge she stands on, half as wide as it is long, and how far above the middle it lies.
const ridge = { half: 56, up: 73 }

const rod = (b, x0, y0, x1, y1, wide) => {
  // It hardly leans, so it is drawn row by row.
  const n = Math.max(1, R(y1 - y0))
  for (let v = 0; v < n; v += 2) {
    const x = R(x0 + ((x1 - x0) * v) / n)
    b.d(ink, x - wide - 1, y0 + v, 2 * wide + 2, 2)
    b.d(face, x - wide, y0 + v, 2 * wide, 2)
    b.d(light, x - wide, y0 + v, 2, 2)
    b.d(rim, x - wide, y0 + v, 1, 2)
  }
}

const house = still(180, 190, ({ d, disk, line }, w, h) => {
  const [cx, cy] = [w / 2, h - radius - 6]
  // Ribs run from the rod over the roof like the wires of a lampshade.
  for (const u of [-62, -34, 34, 62]) {
    line(ink, cx - 1, cy - 112, cx + u - 1, cy - 66 + Math.abs(u) * 0.35, 5)
    line(face, cx, cy - 111, cx + u, cy - 65 + Math.abs(u) * 0.35, 3)
    line(rim, cx, cy - 111, cx + u, cy - 65 + Math.abs(u) * 0.35, 1)
  }
  disk(ink, cx, cy, radius + 2)
  disk(rim, cx, cy, radius)
  disk(light, cx, cy + 1, radius - 1)
  disk(face, cx + 1, cy + 3, radius - 4)
  disk(dark, cx + 4, cy + 9, radius - 12)
  disk(face, cx + 1, cy + 3, radius - 15)
  // Plates, and the rivets that hold them.
  for (const v of [-34, 30]) d(dark, cx - Math.sqrt((radius - 5) ** 2 - v * v), cy + v, 2 * Math.sqrt((radius - 5) ** 2 - v * v), 1) // prettier-ignore
  for (let n = 0; n < 28; n++) {
    const a = (n * Math.PI) / 14 + 0.1
    d(ink, cx + (radius - 7) * Math.cos(a) - 1, cy + (radius - 7) * Math.sin(a) - 1, 4, 4)
    d(rim, cx + (radius - 7) * Math.cos(a) - 1, cy + (radius - 7) * Math.sin(a) - 1, 2, 2)
  }
  // The roof is flat on top, for whoever sweeps the chimney.
  d(ink, cx - ridge.half - 2, cy - ridge.up - 1, 2 * ridge.half + 4, 13)
  d(deep, cx - ridge.half, cy - ridge.up, 2 * ridge.half, 11)
  d(face, cx - ridge.half, cy - ridge.up, 2 * ridge.half, 8)
  d(light, cx - ridge.half, cy - ridge.up, 2 * ridge.half, 4)
  d(cream, cx - ridge.half, cy - ridge.up, 2 * ridge.half, 2)
  for (let u = -ridge.half + 8; u < ridge.half; u += 16) d(ink, cx + u, cy - ridge.up + 4, 2, 2)
  // The chimney with its lid.
  d(ink, cx + 17, cy - ridge.up - 22, 30, 23)
  d(dark, cx + 19, cy - ridge.up - 20, 26, 20)
  d(face, cx + 19, cy - ridge.up - 20, 14, 20)
  d(light, cx + 19, cy - ridge.up - 20, 3, 20)
  d(ink, cx + 14, cy - ridge.up - 26, 36, 7)
  d(light, cx + 15, cy - ridge.up - 25, 34, 5)
  d(cream, cx + 15, cy - ridge.up - 25, 34, 1)
  // Two windows, a door between them and a mat before it.
  for (const u of [-44, 24]) {
    d(ink, cx + u - 3, cy - 15, 26, 30)
    d(rim, cx + u - 1, cy - 13, 22, 26)
    d('#ffb35c', cx + u + 1, cy - 11, 18, 22)
    d('#fff3bb', cx + u + 1, cy - 11, 18, 7)
    d(deep, cx + u + 9, cy - 11, 2, 22)
    d(deep, cx + u + 1, cy - 2, 18, 2)
    d(ink, cx + u - 5, cy + 14, 30, 4)
    d(light, cx + u - 4, cy + 15, 28, 1)
  }
  d(ink, cx - 13, cy - 18, 27, 51)
  d('#4e2d4c', cx - 11, cy - 16, 23, 48)
  d('#6d3f63', cx - 11, cy - 16, 23, 2)
  d('#6d3f63', cx - 11, cy - 16, 2, 48)
  for (const v of [-11, 9]) {
    d('#331c38', cx - 7, cy + v, 15, 16)
    d('#5c3556', cx - 6, cy + v + 1, 13, 14)
  }
  d(rim, cx + 6, cy + 5, 3, 3)
  d(ink, cx - 26, cy + 33, 53, 7)
  d(light, cx - 25, cy + 34, 51, 2)
  d('#8a4a43', cx - 15, cy + 31, 31, 3)
  d(rim, cx - 15, cy + 31, 31, 1)
}) // prettier-ignore

/** Where the chimney stands on the ridge, and how near she has to be to it. */
const chimney = { x: 32, wide: 17 }
const five = 5
// Where the E stands, down from its usual place over the whole house: over the stove, and over the lid.
const inThere = { x: stoveAt, y: 2 * radius - 4 }
const outThere = { x: chimney.x, y: 2 * radius - ridge.up - 34 }

// Only to the right, and only from the moment it hangs straight down: so it never jumps.
const leans = (it, time) => {
  const swing = Math.floor(time / it.period)
  return time % it.period < it.period / 2 && swing >= it.wide && swing < it.wide + five
    ? it.farLean
    : it.lean
}
const where = (it, time) => {
  const a = leans(it, time) * Math.sin((time / it.period) * 2 * Math.PI)
  return [it.homeX + it.long * Math.sin(a), it.homeY + it.long * Math.cos(a)]
}

const kind = {
  always: true,
  layer: -1,
  grip: 1,
  steps: 'metal',
  reach: 40,
  start(it, w) {
    it.wide = Infinity
    ;[it.x, it.y] = where(it, w.time)
    it.side = it.lid = it.front = 0
    it.inside = false
  },
  box(it) {
    const [x, y] = [R(it.x), R(it.y)]
    const roof = { left: x - ridge.half, right: x + ridge.half, top: y - ridge.up, bottom: y - ridge.up + 6, ledge: true } // prettier-ignore
    if (!it.inside) return roof
    return [roof, { left: x - roomy, right: x + roomy, top: y + floor, bottom: y + floor + 6 }]
  },
  prompt(it, w) {
    const h = w.hero
    if (it.inside) return Math.abs(h.x - it.x - stoveAt) < 18 ? 'Climb out' : null
    return onLid(it, h) ? 'Climb in' : null
  },
  use(it, w) {
    pass(it, w, !it.inside)
    return 'operate'
  },
  step(it, w, dt) {
    lives(it, w, dt)
    const before = it.x
    sweep(w, it, ...where(it, w.time))
    const side = Math.sign(it.x - before) || it.side
    if (side !== it.side && it.side) {
      w.noise(side > 0 ? 'tick' : 'tock', it.x, it.y, { range: 700 })
      if (it.inside) w.noise('creak', it.x, it.y - ridge.up, { volume: 0.35, pitch: 0.68 })
      if (side < 0 && it.x - it.homeX > it.far + 30) knocks(it, w)
    }
    it.side = side
  },
  light: (it) => [-34, 34].map((u) => ({ x: it.x + u, y: it.y, radius: 90 })),
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    rod(b, it.homeX, it.homeY - 40, x, y - 110, 5)
    house(b.ctx, x, y + radius + 6)
    if (it.front) cosy(b, x, y, it.front, w, w.reduced ? 0 : t)
    if (it.lid) {
      // The lid stands up as long as somebody is in the chimney.
      const top = y - ridge.up - 26
      b.d('#3a2030', x + 15, top, 34, 5)
      b.line(ink, x + 48, top + 3, x + 48 - R(20 * (1 - it.lid)), top - R(30 * it.lid), 5)
      b.line(light, x + 48, top + 3, x + 48 - R(20 * (1 - it.lid)), top - R(29 * it.lid), 3)
    }
    for (const u of [-34, 34]) emit(b.ctx, x + u, y, 96, 0xffb35c, 0.9)
    // Smoke stays behind a little when the house goes on.
    for (let n = 0; n < 5; n++) {
      const age = w.reduced ? n / 5 : (t * 0.35 + n / 5) % 1
      const [u] = where(it, w.time - age * 0.9)
      const s = 3 + R(age * 5)
      b.ctx.globalAlpha = 0.5 * (1 - age)
      b.d('#d9cfc6', R(u) + 30 + R(3 * Math.sin(age * 6 + n)), y - ridge.up - 28 - R(age * 44), s, s)
    }
    b.ctx.globalAlpha = 1
  },
}

const onLid = (it, h) => h.ground === it && !it.inside && Math.abs(h.x - it.x - chimney.x) < chimney.wide

/** In by the chimney, or out of it again. */
function pass(it, w, into) {
  const h = w.hero
  it.inside = into
  it.lid = 1
  h.x = R(it.x) + (into ? stoveAt - 8 : chimney.x)
  h.y = R(it.y) + (into ? floor : -ridge.up)
  h.vx = h.vy = 0
  h.ground = it
  h.lastFloor = h.y
  w.noise('shut', it.x, it.y - ridge.up)
  if (into) w.puff({ x: h.x, y: h.y - 4, count: 6, spread: 30, vy: -10, life: 0.8, colors: ['#605878', '#3a3440'] }) // prettier-ignore
}

function lives(it, w, dt) {
  const h = w.hero
  it.lid = Math.max(0, it.lid - dt * 2)
  it.front = Math.max(0, Math.min(1, it.front + (it.inside ? dt : -dt) * 4))
  it.sign = it.inside ? inThere : outThere
  // For whoever plays the music: this is the quietest place of the land.
  it.land.state.inBob = it.inside
  if (it.inside) {
    if (it.kettle === undefined || w.time >= it.kettle) {
      w.noise('kettle', it.x + stoveAt, it.y, { volume: 0.28, pitch: 0.72 })
      it.kettle = w.time + 13
    }
    // Away with her by other means: wound back, or called to another land.
    if (Math.hypot(h.x - it.x, h.y - it.y) > 110) it.inside = false
    else h.x = Math.max(R(it.x) - roomy + 9, Math.min(R(it.x) + roomy - 9, h.x))
  } else if (onLid(it, h) && h.sit > 0.7) pass(it, w, true)
}

/** Wound up from inside: the next five swings to the right go farther. */
export const windBob = (it, w) => (it.wide = Math.ceil(w.time / it.period))

// The wall gives a little with every knock, and at the first it finds out that it is a door.
function knocks(it, w) {
  w.call('knock', it.x + radius, it.y + 30, it, 500)
  w.shake = Math.max(w.shake, w.reduced ? 0 : 0.12)
  dust(w, it.x + radius, it.y + 60, 6, 8)
  it.knocked = w.time
  if (!w.on(it.land, 'hollow')) {
    w.set(it.land, 'hollow', true, true)
    w.event ??= 'secret'
  }
}

/**
 * `long` pixels from its nail to the middle of the bob, `far` pixels to each side, `wide` when it was wound up, `period` seconds to and fro.
 * @param {any} [options]
 */
export const bob = ({ long = 27 * 16, far = 14 * 16, wide = 17.5 * 16, period = 4, ...more } = {}) => ({
  kind,
  w: 2 * radius,
  h: 2 * radius,
  free: true,
  long,
  far,
  period,
  lean: Math.asin(far / long),
  farLean: Math.asin(wide / long),
  ...more,
})
