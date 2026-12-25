import { emit } from '../../../lighting/lights.js'
import { ride } from '../ride.js'
import { surfaceFrom } from './ride-path.js'
import { along, facing, overhead } from './ride-rails.js'
import * as art from './ride-art.js'

const { ink, violet, red, rose, peach, cream, wood, iron, brass } = art
const R = Math.round

// ---- the bucket ----

const staves = (b, x, y, w, h, tones = wood) => {
  b.d(ink, x - 1, y - 1, w + 2, h + 2)
  b.d(tones.face, x, y, w, h)
  b.d(tones.light, x, y, R(w * 0.3), h)
  b.d(tones.dark, x + R(w * 0.75), y, w - R(w * 0.75), h)
  for (let u = 5; u < w; u += 6) b.d(tones.deep, x + u, y, 1, h)
}
const tubBack = art.sprite(34, 54, (b) => {
  // The bail she stands under, and the far rim.
  b.line(ink, 3, 33, 16, 5, 4)
  b.line(ink, 30, 33, 17, 5, 4)
  b.line(iron.face, 4, 33, 17, 5, 2)
  b.line(iron.dark, 30, 33, 18, 5, 2)
  b.disk(ink, 17, 4, 4)
  b.disk(iron.light, 17, 4, 3)
  b.disk(ink, 17, 4, 1)
  b.d(ink, 2, 32, 30, 14)
  b.d(wood.deep, 3, 33, 28, 13)
})
const tubFront = art.sprite(34, 54, (b) => {
  staves(b, 3, 36, 28, 16)
  b.d(peach, 3, 36, 28, 1)
  for (const y of [39, 47]) {
    b.d(ink, 2, y - 1, 30, 4)
    b.d(iron.face, 2, y, 30, 2)
    b.d(iron.light, 2, y, 11, 1)
  }
  b.d(ink, 5, 52, 24, 2)
})

/** A hermit crab looking over an edge at `y`. `up` from 0 to 1 is how much of it shows. */
function crab(b, x, y, up, look) {
  const v = R(y - 9 * up)
  b.disk(ink, x + 2, v, 6, 5)
  b.disk('#a45658', x + 2, v, 5, 4)
  b.d('#ffb27e', x, v - 3, 4, 1)
  b.d('#6d3945', x + 3, v - 1, 3, 1)
  for (const side of [-3, 0]) {
    b.d(ink, x + side - 1, v - 7, 3, 5)
    b.d(cream, x + side, v - 7, 2, 2)
    b.d(ink, x + side + (look > 0 ? 1 : 0), v - 7, 1, 2)
  }
}

const high = (it) => (it.ends[0].y <= it.ends[1].y ? 0 : 1)
const twinX = (it) => it.x + 36 * (it.side ?? 1)
const twinY = (it) => it.ends[0].y + it.ends[1].y - it.y

/**
 * A tub on a chain with another one as its counterweight: straight up or straight down. Water makes
 * hers the heavier one. Whatever else is in it makes it sink faster and rise slower.
 * Options: `to` (`[0, 20]`), `side` (-1 lets the other tub run to the left), `from`, `far`, `when`,
 * `halfway`, `sets`. Leave five squares of height above the upper end for its wheel.
 */
export const bucket = ride({
  w: 32,
  h: 40,
  word: 'Climb in',
  call: 'Pull',
  ring: 'creak',
  toot: 'knock',
  seat: { y: 5 },
  deck: { half: 13, up: 5 },
  twin: true,
  pull: 0.1,
  bore: { w: 78, h: 62, x: 18 },
  run: 'chain',
  stride: 24,
  start(it, w) {
    const { x, y } = it.ends[high(it)]
    const roof = surfaceFrom(w, x + 18 * (it.side ?? 1), y - 60, 60, -1)
    it.wheelY = roof === null ? y - 92 : Math.max(y - 92, roof + 16)
  },
  pace(it, w) {
    const sinks = it.ty * it.way > 0
    const load = w.load(it)
    return Math.max(0.6, 1 + (sinks ? 0.15 : -0.12) * load)
  },
  step(it, w) {
    // Drops keep falling from it, more of them while it hurries.
    if (w.ticks % (it.v > 40 ? 9 : 90) === 0)
      w.puff({
        x: it.x,
        y: it.y,
        wide: 10,
        count: 1,
        vy: 10,
        gravity: 300,
        colors: ['#a5f3ee', '#5fb7c6'],
      })
  },
  depart(it, w) {
    w.noise('pour', it.x, it.y)
    w.puff({
      x: it.x + 6,
      y: it.y - 30,
      count: 12,
      spread: 16,
      vy: 60,
      gravity: 300,
      colors: ['#a5f3ee', '#5fb7c6', '#2f7f97'],
    })
  },
  arrive(it, w) {
    w.puff({ x: it.x, y: it.y - 3, wide: 14, count: 10, spread: 40, colors: ['#a5f3ee', '#5fb7c6'] })
  },
  post(b, end, it, w) {
    art.bellPost(b, end, w, -(it.side ?? 1), 28)
    if (end.which !== high(it)) return
    // The wheel both tubs hang from, on a frame that has been propped up twice.
    const x = end.x + 18 * (it.side ?? 1)
    const y = it.wheelY
    for (const side of [-1, 1]) {
      art.beam(b, x + side * 42, y + 2, end.y + 4, 7)
      b.line(ink, x + side * 39, y + 26, x + side * 22, y + 8, 4)
      b.line(wood.face, x + side * 39, y + 26, x + side * 22, y + 9, 2)
    }
    art.boards(b, x - 48, y - 1, 97, 8)
    b.d(iron.dark, x - 5, y - 5, 11, 14)
    art.wheel(b, x, y, 18, it.y / 18, iron, 8)
    b.d(ink, x - 40, y + 7, 9, 3)
    b.d(red, x - 39, y + 7, 7, 2)
  },
  live(it, b) {
    const shift = it.y
    art.chain(b, it.x, it.wheelY, it.y - 50, shift)
    art.chain(b, twinX(it), it.wheelY, twinY(it) - 50, -shift)
    const [x, y] = [twinX(it), twinY(it)]
    const moving = it.trip || it.bound !== null
    it.peek = Math.max(0, Math.min(1, (it.peek ?? 0) + (moving ? 0.05 : -0.03)))
    tubBack(b.ctx, x, y)
    if (it.peek > 0) crab(b, R(x), R(y) - 17, it.peek, it.x > x ? 1 : -1)
    tubFront(b.ctx, x, y)
  },
  paint: (it, b) => tubBack(b.ctx, it.x, it.y),
  near: (it, b) => tubFront(b.ctx, it.x, it.y),
})

// ---- the ropeway ----

const rise = 72
const slings = art.sprite(
  40,
  72,
  (b) => {
    b.line(ink, 5, 50, 19, 4, 3)
    b.line(ink, 34, 50, 20, 4, 3)
    b.line('#d48a59', 6, 50, 20, 4)
    b.line('#a85c50', 34, 50, 21, 4)
    b.d(ink, 2, 49, 36, 18)
    b.d(wood.deep, 3, 50, 34, 16)
  },
  { hung: true },
)
const wicker = art.sprite(
  40,
  72,
  (b) => {
    b.d(ink, 1, 52, 38, 19)
    b.d(wood.dark, 2, 53, 36, 17)
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 9; i++) {
        const odd = (i + j) % 2
        b.d(odd ? wood.light : wood.face, 2 + i * 4, 54 + j * 4, 4, odd ? 3 : 2)
        if (odd) b.d(peach, 2 + i * 4, 54 + j * 4, 2, 1)
      }
    b.d(ink, 0, 50, 40, 4)
    b.d(wood.light, 1, 51, 38, 2)
    b.d(peach, 1, 51, 38, 1)
    // Somebody patched it with a piece of a striped sail.
    b.d(red, 24, 57, 9, 9)
    for (const u of [26, 30]) b.d(cream, u, 57, 2, 9)
    b.d(ink, 23, 57, 1, 9)
    b.d(ink, 1, 70, 38, 2)
  },
  { hung: true },
)

// What hangs from a line swings back when it leaves and forward when it stops.
function sway(it, w, dt, long) {
  const speed = it.tx * it.way * it.v
  const pull = (speed - (it.before ?? 0)) / dt
  it.before = speed
  it.swing = (it.swing ?? 0) + (-22 * (it.lean ?? 0) - 2.4 * (it.swing ?? 0) - pull * 0.012) * dt
  it.lean = w.reduced ? 0 : Math.max(-0.3, Math.min(0.3, (it.lean ?? 0) + it.swing * dt))
  it.dx = it.lean * long
}

function pylon(b, end, it, w, up) {
  const { x, y } = end
  const out = (end.which ? 1 : -1) * (Math.sign(it.ends[1].x - it.ends[0].x) || 1)
  const u = x + out * 34
  for (const side of [-1, 1]) {
    b.line(ink, u + side * 3 - 2, y - up - 4, u + side * 12 - 2, y + 3, 6)
    b.line(wood.dark, u + side * 3 - 1, y - up - 4, u + side * 12 - 1, y + 3, 4)
    b.line(side < 0 ? wood.light : wood.face, u + side * 3 - 1, y - up - 4, u + side * 12 - 1, y + 3)
  }
  for (const v of [0.3, 0.62]) {
    const half = R(3 + 9 * (1 - v)) + 1
    art.boards(b, u - half, R(y - up * v), half * 2, 3)
  }
  const at = it.line.at(end.which ? it.line.length : 0)
  art.wheel(b, u, R(at.y) - up, 9, it.travel / 9, iron, 6)
  art.bellPost(b, end, w, out, 54)
}

function cable(b, it, from, to, up) {
  const { line } = it
  const out = Math.sign(line.xs.at(-1) - line.xs[0]) || 1
  along(line, from, to, ({ x, y }) => {
    b.d(ink, R(x), R(y) - up - 1, 2, 4)
    b.d(iron.light, R(x), R(y) - up, 2, 1)
  })
  for (const [s, side] of [
    [0, -out],
    [line.length, out],
  ]) {
    if (s < from - 40 || s > to + 40) continue
    const { x, y } = line.at(s)
    b.d(ink, Math.min(x, x + side * 34), R(y) - up - 1, 34, 4)
    b.d(iron.light, Math.min(x, x + side * 34), R(y) - up, 34, 1)
  }
}

const sparrow = (wings) =>
  art.sprite(
    20,
    16,
    art.inked((b) => {
      b.disk('#605878', 10, 10, 4, 3)
      b.d('#a9a2c0', 7, 8, 5)
      b.d('#bf7161', 9, 11, 4, 2)
      b.disk('#605878', 13, 7, 2)
      b.d(cream, 14, 6)
      b.d(brass.face, 16, 7, 2, 1)
      b.d(violet, 3, 9, 4, 2)
      if (wings === 'up') b.line('#a9a2c0', 9, 8, 5, 2, 2)
      if (wings === 'down') b.line('#a9a2c0', 9, 9, 6, 14, 2)
    }),
  )
const sitting = sparrow('')
const beats = [sparrow('up'), sparrow('down')]

// Three small birds who think the cable is theirs.
function birds(it, b, w, t) {
  for (const n of [0, 1, 2]) {
    const s = it.line.length * (0.44 + n * 0.035)
    const at = it.line.at(s)
    const up = Math.max(0, 1 - Math.abs(it.s - s) / 120)
    const x = at.x + (it.s < s ? 1 : -1) * up * 30
    const y = at.y - rise + 2 - up * (34 + n * 9)
    const drawing = up ? beats[w.reduced ? 0 : Math.floor(t * 8 + n) % 2] : sitting
    drawing(b.ctx, x, y, { flip: it.x < x !== up > 0 })
  }
}

/**
 * A basket on a cable between two pylons. The cable hangs through, so it runs down into the middle and
 * up again. Up reaches overhead, E rings, Jump lets go over open ground.
 * Options: `to`, `sag` (how far the cable hangs through, in pixels), `bells` (squares to the right of the
 * start), `from`, `far`, `when`, `halfway`, `sets`. The cable runs 72 pixels above the points you give.
 */
export const ropeway = ride({
  w: 38,
  h: 72,
  word: 'Climb in',
  call: 'Ring',
  stance: 'stand',
  seat: { y: 4 },
  deck: { half: 16, up: 4 },
  sag: 34,
  cable: rise,
  pull: 0.6,
  bore: { w: 60, h: 92 },
  run: 'pulley',
  stride: 56,
  toot: 'bell',
  start: overhead.start,
  aboard: overhead.aboard,
  step: (it, w, dt) => sway(it, w, dt, 66),
  light: (it) => ({ x: it.x + 14, y: it.y - 42, radius: 60 }),
  track(b, it, from, to, w) {
    cable(b, it, from, to, rise)
    overhead.track(b, it, from, to, w)
  },
  live(it, b, w, t) {
    overhead.live(it, b, w)
    birds(it, b, w, t)
  },
  post: (b, end, it, w) => pylon(b, end, it, w, rise),
  paint(it, b) {
    const x = it.x - it.dx
    slings(b.ctx, x, it.y, { sway: it.lean })
    art.wheel(b, x - 6, it.y - rise - 3, 4, it.travel / 4, iron, 4)
    art.wheel(b, x + 6, it.y - rise - 3, 4, it.travel / 4, iron, 4)
    b.d(ink, x - 7, it.y - rise + 1, 15, 4)
    b.d(rose, x - 6, it.y - rise + 2, 13, 2)
    const u = R(it.x + 14 - it.dx * 0.4)
    art.lamp(b, u, R(it.y) - 46)
    emit(b.ctx, u, it.y - 38, 58)
  },
  near: (it, b) => wicker(b.ctx, it.x - it.dx, it.y, { sway: it.lean }),
})

// ---- the coat hanger ----

const grip = 50
/**
 * A big coat hanger on a slanting rope. Down it is quick, up it goes hand over hand. Jump lets go anywhere.
 * Options: `to`, `sag`, `from`, `far`, `when`, `halfway`, `sets`. The rope runs 50 pixels above the points.
 */
export const zip = ride({
  w: 24,
  h: 46,
  word: 'Grab',
  call: 'Tug',
  ring: 'creak',
  stance: 'hang',
  seat: { y: 0 },
  sag: 12,
  pull: 1.3,
  brisk: 0.95,
  bore: { w: 44, h: 66 },
  run: 'pulley',
  stride: 30,
  step: (it, w, dt) => sway(it, w, dt, 40),
  track: (b, it, from, to) => cable(b, it, from, to, grip),
  post(b, end, it, w) {
    const out = (end.which ? 1 : -1) * (Math.sign(it.ends[1].x - it.ends[0].x) || 1)
    const u = end.x + out * 34
    art.beam(b, u, end.y - grip - 8, end.y + 4, 7)
    b.line(ink, u + out * 3, end.y - grip + 14, u + out * 15, end.y + 2, 4)
    b.line(wood.face, u + out * 3, end.y - grip + 14, u + out * 15, end.y + 2, 2)
    b.d(ink, u - 5, end.y - grip - 10, 11, 4)
    b.d(peach, u - 4, end.y - grip - 9, 9, 1)
    // The end of the rope is wound around it, with red wool where it chafed.
    for (let i = 0; i < 4; i++) b.d(i === 2 ? red : '#d48a59', u - 4, end.y - grip - 2 + i * 3, 9, 2)
    const since = w.time - (end.rung ?? -9)
    if (since < 0.6) b.d(cream, u - 6, end.y - grip - 14, 13, 1)
  },
  near(it, b) {
    const x = R(it.x - it.dx)
    const y = R(it.y) - grip
    art.wheel(b, x, y - 3, 4, it.travel / 4, brass, 4)
    const u = R(x + it.dx * 0.2)
    b.d(ink, u - 1, y, 4, 8)
    b.d(brass.face, u, y, 2, 7)
    for (let i = 0; i < 12; i++)
      for (const side of [-1, 1]) {
        const v = y + 7 + R(i * 0.42)
        b.d(ink, u + side * i, v - 1, 2, 4)
        b.d(i < 9 ? brass.light : brass.face, u + side * i, v, 2, 1)
        b.d(brass.dark, u + side * i, v + 1, 2, 1)
      }
    b.d(ink, u - 12, y + 12, 25, 3)
    b.d(brass.face, u - 11, y + 13, 23, 1)
  },
})

// ---- the pole ----

/**
 * A brass pole through a hole in the floor: down in a moment, up hand over hand.
 * Options: `to` (`[0, 12]` or `[0, -12]`), `from`, `when`, `halfway`, `sets`.
 */
export const pole = ride({
  w: 14,
  h: 36,
  rooted: true,
  word: (it, which) => (which === high(it) ? 'Slide' : 'Climb'),
  stance: 'climb',
  pull: 0.2,
  bore: { w: 42, h: 46 },
  run: 'grip',
  stride: 26,
  pace: (it) => (it.ty * it.way > 0 ? 1.35 : Math.min(1, 210 / it.fast)),
  aboard(it, w, h) {
    it.trip.stance = it.ty * it.way > 0 ? 'hang' : 'climb'
    if (it.v > 220 && w.ticks % 12 === 0)
      w.puff({ x: h.x, y: h.y - 30, count: 1, vy: -20, life: 0.3, colors: [peach, cream], glow: true })
  },
  live(it, b) {
    const { f } = b.ctx.getTransform()
    const top = it.ends[high(it)]
    const foot = it.ends[1 - high(it)]
    const from = Math.max(top.y - 62, -f - 4)
    const to = Math.min(foot.y, b.ctx.canvas.height - f + 4)
    if (to > from) {
      b.d(ink, top.x - 3, from, 6, to - from)
      b.d(brass.dark, top.x - 2, from, 4, to - from)
      b.d(brass.face, top.x - 2, from, 3, to - from)
      b.d(brass.light, top.x - 1, from, 1, to - from)
    }
    // It leans on a bracket at the top and stands in a foot at the bottom.
    b.disk(ink, top.x, top.y - 63, 5)
    b.disk(brass.face, top.x, top.y - 63, 4)
    b.d(peach, top.x - 2, top.y - 66, 3, 1)
    art.beam(b, top.x + 21, top.y - 58, top.y + 4, 5)
    art.boards(b, top.x - 5, top.y - 58, 29, 4)
    b.d(ink, foot.x - 9, foot.y - 4, 18, 6)
    b.d(iron.face, foot.x - 8, foot.y - 3, 16, 3)
    b.d(iron.light, foot.x - 8, foot.y - 3, 16, 1)
    for (let v = R(from / 40) * 40; v < to; v += 40) {
      if (v < top.y || v > foot.y - 12) continue
      b.d(ink, top.x - 4, v, 8, 4)
      b.d(brass.face, top.x - 3, v + 1, 6, 2)
      b.d(brass.light, top.x - 3, v + 1, 3, 1)
    }
  },
})

// ---- the paddle chain ----

const across = 24
const cargo = {
  boot(b, x, y) {
    b.d(ink, x - 5, y - 9, 8, 10)
    b.d(ink, x - 5, y - 5, 13, 6)
    b.d(wood.dark, x - 4, y - 8, 6, 8)
    b.d(wood.dark, x - 4, y - 4, 11, 4)
    b.d(wood.light, x - 4, y - 8, 6, 1)
  },
  fish(b, x, y, t) {
    const v = y - 4 - (Math.floor(t * 1.4) % 3 === 0 ? 2 : 0)
    b.d(ink, x - 7, v - 5, 13, 8)
    b.d('#61daff', x - 6, v - 4, 11, 6)
    b.d('#a5f3ee', x - 6, v - 4, 11, 2)
    b.d(ink, x + 5, v - 6, 4, 9)
    b.d('#2f7f97', x + 6, v - 5, 2, 7)
    b.d(cream, x - 5, v - 3, 3, 3)
    b.d(ink, x - 5, v - 2, 1, 1)
  },
  crab: (b, x, y, t) => crab(b, x, y + 1, 1, Math.sin(t) > 0 ? 1 : -1),
  plant(b, x, y) {
    for (const [u, h] of [
      [-6, 7],
      [-2, 12],
      [2, 9],
      [6, 6],
    ]) {
      b.d(ink, x + u - 1, y - h - 1, 3, h + 1)
      b.d('#46625c', x + u, y - h, 1, h)
      b.d('#91ac76', x + u - 1, y - h, 2, 2)
    }
  },
}
const order = ['', 'fish', '', 'boot', '', '', 'crab', '', 'plant', '']

const pail = art.sprite(34, 16, (b) => {
  staves(b, 3, 3, 28, 11)
  b.d(ink, 1, 1, 32, 4)
  b.d(wood.light, 2, 2, 30, 2)
  b.d(peach, 2, 2, 30, 1)
  b.d(ink, 2, 9, 30, 3)
  b.d(iron.face, 2, 10, 30, 1)
})

const pailKind = {
  layer: 1,
  box(it) {
    const x = R(it.x)
    const y = R(it.y)
    return { left: x - 15, right: x + 15, top: y - 13, bottom: y - 9, ledge: true }
  },
  paint(it, b, w, t) {
    const x = R(it.x)
    const y = R(it.y)
    // Each one hangs in its own iron from the chain.
    const side = Math.sign(it.chain.x - it.x) || 1
    if (Math.abs(it.chain.x - it.x) > 6) {
      b.d(ink, Math.min(x, x + side * 12), y - 8, 14, 4)
      b.d(iron.face, Math.min(x, x + side * 12), y - 7, 14, 1)
    }
    cargo[it.holds]?.(b, x + 6, y - 13, w.reduced ? 0 : t)
    pail(b.ctx, x, y)
    if (it.wet > 0 && !w.reduced) b.d('#a5f3ee', x - 14 + (R(t * 20) % 28), y + 1, 1, 3)
  },
}

// Where a pail is after `s` pixels: up one side, over the wheel, down the other, and under.
function onLoop(it, s, spot) {
  const half = Math.PI * across
  const { long, x, y } = it
  s = ((s % it.round) + it.round) % it.round
  const turn = it.turn ?? 1
  if (s < long) {
    spot.x = x + turn * across
    spot.y = y - s
  } else if (s < long + half) {
    const a = (s - long) / across
    spot.x = x + turn * across * Math.cos(a)
    spot.y = y - long - across * Math.sin(a)
  } else if (s < 2 * long + half) {
    spot.x = x - turn * across
    spot.y = y - long + (s - long - half)
  } else {
    const a = (s - 2 * long - half) / across
    spot.x = x - turn * across * Math.cos(a)
    spot.y = y + across * Math.sin(a)
  }
  return spot
}
const spot = { x: 0, y: 0 }

const wheels = {
  always: true,
  layer: -3,
  start(it, w) {
    for (const one of it.pails ?? []) w.remove(one)
    const height = Math.abs(it.to[1]) * 16
    // It always hangs from its upper wheel, wherever it was put.
    if (it.to[1] > 0) it.y += height
    it.y -= across + 8
    it.long = height - across - 8
    it.round = 2 * (it.long + Math.PI * across)
    it.s = 0
    const n = Math.max(3, R(it.round / ((it.gap ?? 5) * 16)))
    it.pails = Array.from({ length: n }, (_, i) => {
      const at = onLoop(it, (i * it.round) / n, spot)
      const holds = (it.holds ?? order)[i % (it.holds ?? order).length]
      return w.add(it.land, { kind: pailKind, x: at.x, y: at.y, w: 30, h: 16, chain: it, holds, wet: 0 })
    })
    it.h = height + 60
    it.w = 90
    it.box = { left: it.x - 50, top: it.y - it.long - 60 }
  },
  step(it, w, dt) {
    const running = w.meets(it)
    it.v = Math.max(0, Math.min(it.speed ?? 62, (it.v ?? 0) + (running ? 90 : -120) * dt))
    if (!it.v) return
    const before = it.s
    it.s = (it.s + it.v * dt) % it.round
    const { pails } = it
    for (let i = 0; i < pails.length; i++) {
      const one = pails[i]
      const at = onLoop(it, it.s + (i * it.round) / pails.length, spot)
      one.wet = at.y < it.y - 8 && (at.x - it.x) * (it.turn ?? 1) > 0 ? 1 : 0
      // Someone is in the way: the whole chain waits for her.
      if (!w.glide(one, at.x, at.y)) {
        it.s = before
        it.v = 0
        break
      }
    }
    const beat = Math.floor(it.s / 40)
    if (beat !== it.beat) w.noise('knock', it.x, it.y - it.long / 2, { speed: it.v / 62 })
    it.beat = beat
  },
  paint(it, b, w) {
    const x = R(it.x)
    const top = R(it.y - it.long)
    const foot = R(it.y)
    const floor = foot + across + 8
    const turn = it.turn ?? 1
    art.beam(b, x, top - 6, floor + 3, 10)
    for (const side of [-1, 1]) {
      b.line(ink, x + side * 4, floor - 34, x + side * 19, floor + 2, 4)
      b.line(wood.face, x + side * 4, floor - 34, x + side * 19, floor + 2, 2)
    }
    for (let y = top + 56; y < foot - 30; y += 84) art.boards(b, x - 14, y, 28, 4)
    art.chain(b, x + across * turn - turn * 12, top, foot, -it.s)
    art.chain(b, x - across * turn + turn * 12, top, foot, it.s)
    const angle = (-turn * it.s) / 13
    art.wheel(b, x, top, 13, angle, iron, 6)
    art.wheel(b, x, foot, 13, angle, iron, 6)
    b.d(ink, x - 7, top - 19, 15, 5)
    b.d(peach, x - 6, top - 18, 13, 1)
    if (w.meets(it)) b.d(cream, x - 1, top - 22, 3, 3)
  },
}

/**
 * An endless chain of pails that never stops: up on one side, down on the other. No button. She steps on,
 * jumps from pail to pail, and off again. Its foot stands where you put it.
 * Options: `to` (`[0, -14]`, how high it reaches), `turn` (-1 lets it rise on the left), `gap` (squares
 * between pails), `speed` (62), `holds` (what lies in them: 'fish', 'boot', 'crab', 'plant', ''), `when`.
 * Leave three open squares on each side of its middle.
 */
export const paddles = (options) => ({ kind: wheels, ...options })
