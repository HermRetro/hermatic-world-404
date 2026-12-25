import { cream, ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { prompts } from '../../words.js'
import { seat } from './seat.js'
import { prints } from '../texts.js'

// The staff bed. Whoever has quieted the bell-board and lies down in it makes the whole train fall asleep, and
// on the dark windows stands what everybody is dreaming. Compartment 4 dreams nothing.
const size = 16
const lasts = 45
const chalk = '#dfe6f4'
const R = Math.round

// In every window one dream: its columns and rows, and lines round its middle.
const dreams = [
  // Mr. Delve: a hole, enormous, with nothing in it.
  { at: [245, 22, 4, 4], draw: ({ ring }) => [26, 21, 13].forEach((r) => ring(0, 0, r, R(r * 0.8))) },
  // The boots: other boots.
  {
    at: [253, 22, 3, 4],
    draw({ line }) {
      for (const x of [-16, 3])
        line([x, -14, x + 8, -14, x + 8, 4, x + 15, 8, x + 15, 14, x, 14, x, -14])
    },
  },
  // Mr. Amble: the flash, and everybody blinking.
  {
    at: [259, 22, 4, 4],
    draw({ line }) {
      for (let n = 0; n < 12; n++) {
        const a = (n * Math.PI) / 6
        const [from, to] = [n % 2 ? 9 : 12, n % 2 ? 17 : 26]
        line([from * Math.cos(a), from * 0.8 * Math.sin(a), to * Math.cos(a), to * 0.8 * Math.sin(a)])
      }
    },
  },
  // The snowman: a scarf.
  {
    at: [244, 31, 4, 2],
    draw({ line }) {
      line([-26, -6, -12, 2, 4, -4, 18, 3, 26, -3], '#e0808a')
      line([-26, 0, -12, 8, 4, 2, 18, 9, 26, 3], '#e0808a')
      for (const x of [-27, -24]) line([x, -5, x - 3, 9], '#e0808a')
      line([26, -3, 29, 11], '#e0808a')
    },
  },
  // The toad: a stove, hot.
  {
    at: [255, 31, 4, 2],
    draw({ line, ring }) {
      line([-11, 13, -11, -5, 11, -5, 11, 13, -11, 13])
      line([5, -5, 5, -14])
      ring(0, 5, 6, 5)
      for (const x of [-22, -17, 17, 22]) line([x, 6, x + 2, 1, x - 2, -4, x, -9], '#f0b080')
    },
  },
]

function pen(b, x, y, u) {
  const dot = (X, Y, tone) => b.d(tone, R(x + X), R(y + Y), 1, 1)
  return {
    line(points, tone = chalk) {
      const many = points.length / 2 - 1
      for (let n = 0; n < Math.min(many, Math.ceil(many * u)); n++) {
        const [a, c, e, f] = points.slice(n * 2, n * 2 + 4)
        const long = Math.max(1, Math.hypot(e - a, f - c))
        // Chalk skips here and there.
        for (let v = 0; v <= long; v++)
          if ((v * 7 + n) % 11) dot(a + ((e - a) * v) / long, c + ((f - c) * v) / long, tone)
      }
    },
    ring(X, Y, r, ry, tone = chalk) {
      const all = R(r * 6 * u)
      for (let n = 0; n < all; n++)
        if (n % 9) dot(X + r * Math.cos(n / r), Y + ry * Math.sin(n / r), tone)
    },
  }
}

const panes = {
  always: true,
  layer: -3,
  paint(it, b, w) {
    const { land } = it
    const age = w.time - (land.state.dreams ?? -99)
    if (age < 0 || age > lasts) return
    const u = w.reduced ? 1 : Math.min(1, age / 2.4)
    const before = b.ctx.globalAlpha
    b.ctx.globalAlpha = before * Math.min(1, age / 1.2, (lasts - age) / 3)
    for (const { at, draw } of dreams) {
      const [col, row, wide, high] = at
      const [x, y] = [land.left + col * size, land.top + row * size]
      b.d('#0c1024', x, y, wide * size, high * size)
      draw(pen(b, x + (wide * size) / 2, y + (high * size) / 2, u))
    }
    // The fourth one is only dark.
    b.d('#0c1024', land.left + 266 * size, land.top + 22 * size, 3 * size, 5 * size)
    b.ctx.globalAlpha = before
  },
}
export const dreamPanes = { kind: panes, id: 'dreams', era: 'now', free: true, w: 16, h: 16 }

const sleepers = ['delve', 'amble', 'burl', 'hodge', 'bear', 'pipkin', 'sheep', 'marten', 'inspector']
/** @type {any} */
const base = seat({ id: 'staff-bed', high: 21, sighs: true })
const bed = {
  ...base.kind,
  start: (it) => (it.sleeps = null),
  prompt: () => prompts.lieDown,
  use(it, w, h) {
    const did = base.kind.use(it, w, h)
    if (!w.on(it.land, 'quiet')) return did
    it.land.state.dreams = w.time + 0.8
    w.noise('snore', it.x, it.y - 20, { soft: true })
    it.lulled = []
    for (const one of it.land.things)
      if (sleepers.includes(one.name) && !one.sleeps) {
        one.sleeps = [0, 24]
        it.lulled.push(one)
      }
    return did
  },
  step(it, w, dt) {
    base.kind.step(it, w, dt)
    if (!it.lulled || w.time - it.land.state.dreams < lasts) return
    for (const one of it.lulled) one.sleeps = null
    it.lulled = null
  },
}
/** The bed of compartment 5. `quiet` is the signal of the cone at the bell-board. */
export const staffBed = (more = {}) => ({ ...base, kind: bed, free: true, ...more })

const board = still(66, 26, ({ d, disk }, w, h) => {
  d(ink, 0, 0, w, h)
  d('#7c4650', 1, 1, w - 2, h - 2)
  d('#d4825f', 1, 1, w - 2, 1)
  for (let n = 0; n < 5; n++) {
    const x = 8 + n * 12
    d(ink, x - 1, 4, 2, 4)
    disk(ink, x, 11, 5, 5)
    disk('#ed965b', x, 11, 4, 4)
    d('#fff3bb', x - 2, 8, 2, 3)
    d(cream, x - 5, 18, 10, 5)
    d('#41234b', x - 1, 19, 2, 3)
  }
})

/** Five bells. Whoever rings one is answered from behind its door; the fourth rings back. For a `toy`. */
export const bells = {
  w: 66,
  h: 26,
  lasts: 1.6,
  busy: 0.4,
  word: prompts.ring,
  does(it, w, h) {
    it.which = Math.max(0, Math.min(4, Math.floor((h.x - it.x + 33) / 13.2)))
    w.play(it, it.which, { name: 'bell', sound: 'handbell', over: 34 })
    it.answers = w.time + 0.9
    w.beside = { text: prints.bellCards[it.which], until: w.time + 3 }
  },
  lives(it, w) {
    if (!it.answers || w.time < it.answers) return
    it.answers = 0
    const x = it.land.left + [246, 253, 260, 267, 273][it.which] * size
    const how = ['dig', 'snore', 'sigh', 'handbell', 'creak'][it.which]
    w.noise(how, x, it.y - 90, { soft: true, note: 3 })
  },
  paint(b, x, y, u, it) {
    board(b.ctx, x, y)
    if (!u) return
    const at = x - 25 + it.which * 12 + R(2 * Math.sin(u * 40) * (1 - u))
    b.d(ink, at, y - 9, 2, 4)
    b.d(cream, at, y - 9, 1, 2)
  },
}
