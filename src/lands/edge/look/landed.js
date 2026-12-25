import { hull } from '../../kit/behind/marks.js'
import { sound } from '../../kit/behind/stage.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'

// Down in the White lies what has left: a whole town, house by house, each on the piece of ground it went off
// on. It has settled there quite well. When a bell rings up here all of it lifts a little, waits, and sits
// down again. One place in the middle is swept and has lamps round it, and nobody has come yet.
const R = Math.round
const S = Math.sin
const [wall, shade, light, roof, dark, line, glow] = [
  '#e6cfcc',
  '#d3b8be',
  '#fffaf0',
  '#cba9b3',
  '#ae93a7',
  '#a58ca6',
  '#ffc77d',
]
// How much of a drawing is ground, and how much of that is still whole.
const [deep, whole] = [30, 13]

/** The ground under it, with the line all round that everything has here that leaves. */
function ground({ d }, w, h, lean) {
  const top = h - deep
  for (let u = 6; u < w - 6; u++) {
    const y = top + R(lean * (u / w - 0.5) * 8)
    d(wall, u, y, 1, h - y)
    d(light, u, y, 1, 2)
    d(line, u, y - 1, 1, 1)
    if (u > w * 0.62 || speck(u, w, 3) < 0.3) d(shade, u, y + 4, 1, h - y)
  }
  d(line, 5, top + R(lean * -4), 1, whole)
  d(line, w - 6, top + R(lean * 4), 1, whole)
}

/** Downwards it goes over into the light. */
function fades({ ctx }, w, h) {
  for (let y = h - deep + whole; y < h; y += 2)
    for (let x = 0; x < w; x += 2)
      if (speck(x, y, 5) < (y - h + deep - whole + 3) / (deep - whole)) ctx.clearRect(x, y, 2, 2)
}

/** Windows as `[x, y]` from the middle of the foot; `lit` says how each of them looks. */
const pane = ({ d }, x, y, lit) => {
  d(dark, x - 1, y - 1, 6, 8)
  d(lit ? glow : roof, x, y, 4, 6)
  if (lit) d('#fff0c4', x, y, 2, 3)
}

function house(wide, high, pitch, more) {
  return {
    size: [wide + 34, high + pitch + deep + 18],
    panes: [
      [-wide / 4 - 2, -high + 6],
      [wide / 4 - 3, -high + 6],
      ...(high > 30 ? [[-wide / 4 - 2, -high + 21]] : []),
    ],
    // Where its smoke comes out. It falls.
    smoke: [wide * 0.24 + 7, -high - pitch + 1],
    draw(b, x, y) {
      const { d } = b
      const left = x - wide / 2
      d(wall, left, y - high, wide, high)
      d(shade, x + wide * 0.16, y - high, wide * 0.34, high)
      d(light, left, y - high, 1, high)
      d(dark, x + wide * 0.24, y - high - pitch - 1, 7, pitch)
      d(light, x + wide * 0.24 - 1, y - high - pitch - 2, 9, 2)
      hull(b, roof, [
        [left - 5, y - high + 1],
        [x - wide * 0.2, y - high - pitch],
        [x + wide * 0.2, y - high - pitch],
        [left + wide + 5, y - high + 1],
      ])
      for (let v = 4; v < pitch; v += 5) {
        const u = (wide / 2 + 5) * (1 - v / pitch) + wide * 0.2 * (v / pitch)
        d(dark, x - u + 2, y - high - v, u * 2 - 4, 1)
      }
      d(light, x - wide * 0.2, y - high - pitch - 1, wide * 0.4, 1)
      d(dark, x - 4, y - 14, 8, 14)
      d(light, x - 5, y - 1, 10, 1)
      more?.(b, x, y, wide, high)
    },
  }
}

/** A tower with a clock that has gone the same way, and still knows better than the others. */
const tower = {
  size: [60, 126],
  panes: [[-2, -30]],
  draw(b, x, y) {
    const { d, disk } = b
    d(wall, x - 11, y - 66, 22, 66)
    d(shade, x + 3, y - 66, 8, 66)
    d(light, x - 11, y - 66, 1, 66)
    d(roof, x - 14, y - 69, 28, 4)
    d(light, x - 14, y - 70, 28, 1)
    hull(b, roof, [
      [x - 11, y - 69],
      [x, y - 94],
      [x + 11, y - 69],
    ])
    d(dark, x, y - 102, 1, 9)
    disk(dark, x, y - 53, 8)
    disk(light, x, y - 53, 6)
    b.line(dark, x, y - 53, x - 2, y - 50)
    b.line(dark, x, y - 53, x + 1, y - 57)
    d(dark, x - 4, y - 13, 9, 13)
  },
}

/** Something that was only passing through: the coach of a line that ends here. */
const coach = {
  size: [104, 68],
  panes: [-32, -20, -8, 4, 16, 28].map((x) => [x, -20]),
  draw({ d, disk }, x, y) {
    d(roof, x - 40, y - 27, 80, 22)
    d(light, x - 38, y - 29, 76, 2)
    d(dark, x - 40, y - 11, 80, 2)
    d(dark, x - 42, y - 5, 84, 2)
    for (const u of [-28, -18, 18, 28]) disk(dark, x + u, y - 3, 4)
  },
}

/** Trees of a street, with the lamp that stood between them. */
const row = {
  size: [92, 78],
  panes: [],
  draw({ d, disk }, x, y) {
    for (const [u, r] of [
      [-28, 9],
      [24, 12],
    ]) {
      d(dark, x + u - 1, y - 24, 2, 24)
      disk(shade, x + u, y - 28, r, r - 2)
      disk(wall, x + u - 2, y - 30, r - 3, r - 4)
    }
    d(dark, x - 2, y - 36, 2, 36)
    d(dark, x - 5, y - 42, 8, 7)
    d(glow, x - 4, y - 41, 6, 5)
  },
}

/** The empty place: swept, four lamps, a flag that hangs. Whoever it is for lands tomorrow. */
const kept = {
  size: [150, 70],
  panes: [],
  draw({ d }, x, y) {
    for (const u of [-60, -34, 34, 60]) {
      d(dark, x + u, y - 13, 1, 13)
      d(dark, x + u - 2, y - 17, 5, 5)
      d(glow, x + u - 1, y - 16, 3, 3)
    }
    d(light, x - 24, y, 48, 2)
    d(line, x - 24, y + 2, 48, 1)
    d(dark, x + 46, y - 32, 1, 32)
    d(roof, x + 47, y - 31, 9, 6)
  },
}

const [small, broad, high] = [house(38, 24, 17), house(62, 26, 20), house(44, 42, 18)]
// From the middle: how far aside, how far down, how it leans, and what it is. The farther ones stand higher.
/** @type {[number, number, number, any][]} */
const places = [
  [-640, -20, -0.6, small],
  [-420, -26, 0.5, row],
  [-250, -30, -0.4, high],
  [-60, -24, 0.3, small],
  [190, -34, 0.6, tower],
  [330, -26, -0.5, broad],
  [560, -30, 0.4, small],
  [735, -22, -0.7, row],
  [-540, 8, 0.4, broad],
  [-335, 14, -0.8, coach],
  [-165, 6, 0.7, broad],
  [45, 16, 0, kept],
  [255, 8, -0.4, small],
  [420, 14, 0.8, high],
  [645, 10, -0.3, broad],
]
const town = places.map(([x, y, lean, what]) => {
  const [wide, tall] = what.size
  const paint = still(wide, tall, (b) => {
    ground(b, wide, tall, lean)
    what.draw(b, wide / 2, tall - deep)
    fades(b, wide, tall)
  })
  return [x, y, what, paint]
})

// After a bell: up, a while in the air, down again; and how far.
const [up, stay, down] = [2.2, 2.6, 3.2]
/** @returns {any} */
const chord = (dx, n) => ({ dx, note: (n * 2) % 7, volume: 0.3 })
const soft = (u) => u * u * (3 - 2 * u)
function risen(since) {
  if (since <= 0) return 0
  if (since < up) return soft(since / up)
  if (since < up + stay) return 1
  return 1 - soft(Math.min(1, (since - up - stay) / down))
}

/** The town, for a layer whose ground is where it lies. `x` is its middle in the world. */
export const landed = ({ x }) => ({
  x,
  act: {
    name: 'landed',
    start(it) {
      it.lifts = town.map(() => 0)
      it.rung = -99
    },
    hear(it, name, w) {
      if (name === 'bell' && w.time - it.rung > up + stay + down + 2) it.rung = w.time
    },
    step(it, w) {
      const since = w.time - it.rung
      if (since > 20) return
      const moved = it.lifts.some(Boolean)
      const was = [...it.lifts]
      // The sound takes its time to get there, and the farther houses hear it later.
      for (const n of town.keys()) it.lifts[n] = risen(since - 1.1 - 0.9 * speck(n, 1, 7))
      // Every other house has a glass on a shelf that knows its note.
      for (const [n, [dx]] of town.entries())
        if (n % 2 === 0 && !was[n] && it.lifts[n]) sound(it, w, 'glass-note', chord(dx, n))
      if (moved && !it.lifts.some(Boolean)) sound(it, w, 'thud', { volume: 0.7 })
    },
    paint(it, b, { t, w, shine }) {
      for (const [n, [dx, dy, what, paint]] of town.entries()) {
        const far = it.lifts[n]
        const hum = far === 1 && !w.reduced ? R(S(w.time * 5 + n)) : 0
        const [x, y] = [
          R(it.x) + dx,
          R(it.y) + dy + hum - (w.reduced ? 0 : R(far * (24 + 14 * speck(n, 2, 7)))),
        ]
        way(b, x, y - what.size[1] + deep - 6, n)
        paint(b.ctx, x, y + deep)
        for (const [i, [u, v]] of what.panes.entries()) {
          const awake = far > 0 || speck(n, i, Math.floor(t / 23 + speck(n, i, 4))) < 0.55
          pane(b, x + R(u), y + R(v), awake)
          if (awake && i === 0) shine(x + R(u) + 2, y + R(v) + 3, 11, glow, 0.5)
        }
        if (what.smoke)
          for (let i = 0; i < 9; i++) smoke(b, x + what.smoke[0], y + what.smoke[1], i, t + n)
      }
    },
  },
})

function smoke({ d }, x, y, n, t) {
  const age = (n + t * 0.8) % 9
  d('#fffaf0a0', R(x + 2 + age * 1.6 + 2 * S(age * 1.3)), R(y + age * 5), 3 + (age >> 2), 2)
}

/** The dots of the way it came: steep at last, and lost in the light above. */
function way({ d }, x, y, n) {
  if (n % 3 === 1) return
  const side = n % 2 ? 1 : -1
  for (let i = 1; i < 26; i++) d(i < 17 ? line : roof, x + side * R(i * i * 0.23), y - i * 6, 2, 1)
}
