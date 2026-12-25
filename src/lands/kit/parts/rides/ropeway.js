import * as art from './art.js'
import { emit } from '../../../../lighting/lights.js'
import { ride } from '../../ride.js'
import { along, overhead } from './rails.js'
import { ink, violet, red, rose, peach, cream } from '../../../../art/brush.js'
import { wood, iron, brass } from './art.js'
import { prompts } from '../../../words.js'

const R = Math.round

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
export function sway(it, w, dt, long) {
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

export function cable(b, it, from, to, up) {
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
  word: prompts.climbIn,
  call: prompts.ring,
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
