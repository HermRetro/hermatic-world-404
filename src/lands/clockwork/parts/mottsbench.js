import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { small } from './small.js'

// The two benches on the Landing. On one of them something is always being filed. The other has been behind a
// curtain for a long time, and somebody dusts it every morning.
const R = Math.round
const ink = '#17101c'
const [dark, face, light, rim, cream] = ['#6d3945', '#8f5442', '#c57351', '#ffcc87', '#fff3bb'] // prettier-ignore

const table = still(84, 34, ({ d, disk, line }) => {
  d(ink, 0, 10, 84, 7)
  d(face, 1, 11, 82, 5)
  d(rim, 1, 11, 82, 1)
  for (const x of [6, 71]) {
    d(ink, x, 17, 7, 17)
    d(dark, x + 1, 17, 5, 17)
    d(light, x + 1, 17, 1, 17)
  }
  d(ink, 13, 25, 58, 3)
  // A vice with a tooth in it, a file, and a tin of tea that is not for tea.
  d(ink, 50, 1, 11, 10)
  d('#605878', 51, 2, 9, 8)
  d('#a9a2c0', 51, 2, 9, 1)
  d('#d98a52', 54, -2, 4, 5)
  line(ink, 32, 9, 46, 7, 3)
  line('#a9a2c0', 33, 9, 45, 7, 1)
  d(ink, 68, 3, 9, 8)
  d('#2f6d63', 69, 4, 7, 7)
  d(rim, 69, 6, 7, 1)
  // What has come down in filings.
  for (let n = 0; n < 9; n++) d(rim, 15 + n * 6, 32 - (n % 2), 3, 1)
  disk(ink, 24, 30, 5, 3)
  disk('#a8624a', 24, 30, 4, 2)
})

/** His bench. It stands before him, so that only his work is seen of his hands. */
export const bench = (options) => small({ layer: 2, w: 84, h: 26, draw: (b, x, y) => table(b.ctx, x, y), ...options }) // prettier-ignore

const needle = still(20, 40, ({ d }) => {
  d(ink, 3, 35, 14, 5)
  d('#8a4a43', 4, 36, 12, 3)
  d(ink, 9, 2, 3, 34)
  d('#d5e4f0', 10, 3, 1, 32)
  // Notes, one on the other, each hung there with some force.
  for (let n = 0; n < 7; n++) {
    const u = (n * 5) % 4
    d(ink, 2 + u, 30 - n * 3, 14, 4)
    d(n % 2 ? '#fff3dc' : '#e4dcc8', 3 + u, 31 - n * 3, 12, 2)
  }
})
/** A `book` of the kit, read like one and drawn as what it is. */
export function asSpike(book) {
  return {
    ...book,
    free: true,
    h: 34,
    kind: { ...book.kind, layer: 3, reach: 24, first: () => -6, paint: (it, b) => needle(b.ctx, it.x, it.y) },
  }
} // prettier-ignore

// ---- Min's end

const mins = still(66, 60, ({ d, disk, line }) => {
  d(ink, 0, 32, 66, 7)
  d('#a8744a', 1, 33, 64, 5)
  d(cream, 1, 33, 64, 1)
  for (const x of [4, 56]) {
    d(ink, x, 39, 6, 21)
    d('#7a5450', x + 1, 39, 4, 21)
  }
  // All in a row and at right angles: files by size, two cups, a pencil on its mark.
  for (let n = 0; n < 5; n++) {
    d(ink, 6 + n * 4, 18 + n * 2, 3, 15 - n * 2)
    d(['#9f514b', '#c57351', '#d98a52', '#ffcc87', '#fff3bb'][n], 7 + n * 4, 19 + n * 2, 1, 6)
  }
  for (const x of [30, 41]) {
    d(ink, x, 24, 9, 9)
    d('#e4f1ea', x + 1, 25, 7, 7)
    d('#8fb0d8', x + 1, 28, 7, 1)
  }
  line('#efa855', 53, 31, 62, 31, 2)
  d(ink, 62, 31, 2, 2)
  d('#9f514b', 53, 28, 1, 3)
  // A lamp with a clean shade.
  disk(ink, 33, 8, 9, 5)
  disk('#4fa088', 33, 8, 8, 4)
  d(rim, 28, 11, 11, 2)
})
const minsKind = {
  layer: -2,
  reach: 12,
  both: true,
  first: () => -14,
  start(it, w) {
    it.open = w.found.has('sent:mott') ? 1 : 0
    it.at = -99
  },
  prompt: (it) => (it.open === 1 ? 'Tap' : 'Pull'),
  use(it, w) {
    it.at = w.time
    w.noise(it.open === 1 ? 'porcelain' : 'cloth', it.x, it.y - 30)
    return 'operate'
  },
  step(it, w, dt) {
    if (it.open === 1 || !w.found.has('sent:mott')) return
    // He reads it standing, he reads it sitting, and then he gets up.
    if (!it.open) w.noise('cloth', it.x, it.y - 30)
    it.open = Math.min(1, it.open + dt / 2.4)
  },
  light: (it) => (it.open ? { x: it.x, y: it.y - 50, radius: 80 * it.open } : null),
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    if (it.open) {
      mins(b.ctx, x, y)
      emit(b.ctx, x, y - 48, 80, 0xffe3a0, 0.9 * it.open)
    }
    const age = w.time - it.at
    const pull = it.open < 1 && age < 0.9 && !w.reduced ? R(5 * Math.sin((age / 0.9) * Math.PI)) : 0
    b.d(ink, x - 36, y - 66, 72, 4)
    b.d(rim, x - 35, y - 65, 70, 1)
    // The curtain, in folds, drawn to the left.
    const wide = R(68 - 56 * it.open) + pull
    for (let u = 0; u < wide; u++) {
      const fold = Math.sin((u / wide) * Math.PI * 9)
      b.d(fold > 0.4 ? '#4a72ae' : fold > -0.4 ? '#35507c' : '#26304b', x - 34 + u, y - 62, 1, 58 + (u % 7 ? 0 : 1))
    }
    b.d(ink, x - 34 + wide, y - 62, 1, 58)
    for (let u = 0; u < wide; u += 8) b.d(rim, x - 34 + u, y - 64, 3, 3)
  },
} // prettier-ignore
export const minsBench = (options) => ({ kind: minsKind, w: 66, h: 60, ...options })

// ---- a lamp by the fire

const turning = {
  layer: -1,
  start(it) {
    it.turn = 0
  },
  step(it, w, dt) {
    const h = w.hero
    const sits = h.sit > 0.6 && Math.abs(h.x - it.x) < 90 && Math.abs(h.y - it.y) < 30
    if (sits && !it.sits) w.noise('creak', it.x, it.y - 30, { volume: 0.4 })
    it.sits = sits
    it.way = sits ? Math.sign(h.x - it.x) || 1 : 0
    it.turn += Math.max(-dt * 1.4, Math.min(dt * 1.4, it.way - it.turn))
  },
  light: (it) => ({ x: it.x + 24 * it.turn, y: it.y - 26, radius: 70 + 40 * Math.abs(it.turn) }),
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    const u = R(9 * it.turn)
    b.d(ink, x - 7, y - 4, 14, 4)
    b.d(dark, x - 6, y - 3, 12, 2)
    b.line(ink, x, y - 4, x - (u >> 1), y - 24, 3)
    b.line(light, x, y - 4, x - (u >> 1), y - 24, 1)
    // Its shade turns to whoever sits here, so that she has half of it.
    b.line(ink, x - (u >> 1) - 7, y - 25 - (u >> 2), x - (u >> 1) + 7, y - 25 + (u >> 2), 7)
    b.line('#4fa088', x - (u >> 1) - 6, y - 26 - (u >> 2), x - (u >> 1) + 6, y - 26 + (u >> 2), 5)
    b.d(cream, x + (u >> 1) - 3, y - 20, 7, 2)
    emit(b.ctx, x + 24 * it.turn, y - 22, 70 + 40 * Math.abs(it.turn), 0xffd9a0, 0.7)
  },
}
export const bringsLight = (options) => ({ kind: turning, w: 14, h: 30, ...options })

// ---- the beat that is Min's

/** How the clock jumps under the treadwheel, who has fallen in, and once in every hour one beat of silence. */
const silence = {
  always: true,
  start(it, w) {
    it.last = w.sky.clock()
    it.answers = null
  },
  step(it, w) {
    const { state } = it.land
    const now = w.sky.clock()
    const gone = Math.abs(now - it.last)
    // Nobody but the treadwheel is as fast as that.
    const jumped = gone > 0.002 && gone < 23
    if (jumped) state.jumped = w.time
    const half = Math.floor(now + 0.5) !== Math.floor(it.last + 0.5)
    it.last = now
    if (it.answers && w.time > it.answers) {
      it.answers = null
      w.noise('clock', w.hero.x - 260, w.hero.y - 60, { volume: 0.35, range: 700 })
    }
    if (!half || jumped || !w.found.has('sent:mott') || w.landOf(w.hero.x, w.hero.y - 8) !== it.land)
      return
    // He lifts one finger. The whole clock waits, and far away another one ticks, once.
    w.stopped = 1
    it.answers = w.time
  },
}
export const minsBeat = (options) => ({ kind: silence, w: 10, h: 10, ...options })
