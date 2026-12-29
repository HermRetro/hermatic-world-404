import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, plum, violet, rose, red, peach, cream } from '../../../../art/brush.js'

// Animals are written in letters like the companions of the voyage, a letter to a
// pixel, looking right. Each drawing is made once and then only copied.
const dyes = {
  K: ink,
  N: '#22243f',
  P: plum,
  V: violet,
  g: '#857d96',
  s: '#c5b6b1',
  w: '#fff5d9',
  C: cream,
  Y: peach,
  G: '#efa855',
  o: '#e17c50',
  r: red,
  R: rose,
  B: '#603449',
  L: '#98544e',
  t: '#30546a',
  T: '#4a9392',
  M: '#99e3ca',
}

const plain = {}

/**
 * A drawing that stands at x, y. `foot` is the column over x, `colors` adds letters or
 * changes them, and `hang` puts its top at y instead. The result is called as
 * `draw(b, x, y, dir, dye, shown)`: `dye` is an object of other colours for one animal,
 * `shown` how many rows stick out of the ground.
 */
export function pose(rows, { foot = rows[0].length >> 1, colors = plain, hang = false } = {}) {
  const w = rows[0].length
  const h = rows.length
  for (const row of rows) if (row.length !== w) throw Error('uneven drawing: ' + row)
  return kept(w, h, foot, hang, (ctx, dye) => {
    const palette = { ...dyes, ...colors, ...dye }
    for (const [y, row] of rows.entries())
      for (let x = 0; x < w;) {
        const start = x
        while (row[++x] === row[start]);
        if (row[start] === '.') continue
        ctx.fillStyle = palette[row[start]]
        ctx.fillRect(start, y, x - start, 1)
      }
  })
}

/**
 * The same for a larger animal that is built from shapes instead of letters: `paint(d, dye)` gets a brush
 * whose (0, 0) is the foot, `w` wide and `h` high, with `foot` columns behind it.
 */
export const cast = (w, h, foot, paint) =>
  kept(w, h, foot, false, (ctx, dye) => {
    const b = brush(ctx)
    paint((color, u, v, wide = 1, tall = 1) => b.d(color, foot + u, h + v, wide, tall), dye)
  })

function kept(w, h, foot, hang, paint) {
  const made = new Map()
  function make(dye) {
    const image = canvas(w, h)
    paint(image.getContext('2d'), dye)
    const turned = canvas(w, h)
    const ctx = turned.getContext('2d')
    for (let x = 0; x < w; x++) ctx.drawImage(image, x, 0, 1, h, w - 1 - x, 0, 1, h)
    const pair = [image, turned]
    made.set(dye, pair)
    return pair
  }
  return ({ ctx }, x, y, dir = 1, dye = plain, shown = h) => {
    const pair = made.get(dye) ?? make(dye)
    const left = Math.round(x) - (dir > 0 ? foot : w - 1 - foot)
    const image = pair[dir > 0 ? 0 : 1]
    if (shown === h) ctx.drawImage(image, left, Math.round(y) - (hang ? 0 : h))
    else if (shown > 0) ctx.drawImage(image, 0, 0, w, shown, left, Math.round(y) - shown, w, shown)
  }
}

/**
 * A body with ink round it. `line` is a list of `[u, top, bottom]` from tail to nose, softly joined;
 * `tones` are its lit edge, its light, its middle and its dark, from the back down.
 * @param {any} d
 * @param {number[][]} line
 * @param {string[]} tones
 */
export function hull(d, line, [rim, light, middle, dark], salt = 0) {
  const columns = []
  for (let n = 1; n < line.length; n++) {
    const [u, a, b] = line[n - 1]
    const [U, A, B] = line[n]
    for (let x = u; x < U + (n === line.length - 1 ? 1 : 0); x++) {
      const s = (x - u) / (U - u)
      const soft = s * s * (3 - 2 * s)
      columns.push([x, Math.round(a + (A - a) * soft), Math.round(b + (B - b) * soft)])
    }
  }
  for (const [x, top, bottom] of columns) {
    d(ink, x - 1, top, 3, bottom - top)
    d(ink, x, top - 1, 1, bottom - top + 2)
  }
  for (const [x, top, bottom] of columns) {
    const tall = bottom - top
    // The tones meet in slow waves, never in a straight line.
    const wave = Math.round(Math.sin(x * 0.7 + salt) + Math.sin(x * 0.31 + salt * 2))
    const upper = Math.max(1, Math.min(tall, Math.round(tall * 0.38) + wave))
    const lower = Math.max(upper, Math.min(tall, Math.round(tall * 0.76) + wave))
    d(dark, x, top, 1, tall)
    d(middle, x, top, 1, lower)
    d(light, x, top, 1, upper)
    d(rim, x, top)
  }
}

/** Turns a drawing a quarter to the left, `n` times. */
export function quarter(rows, n = 1) {
  for (; n > 0; n--)
    rows = [...rows[0]].map((_, i) => rows.map((row) => row[row.length - 1 - i]).join(''))
  return rows
}

/** Writes some rows of a drawing anew: blinking, breathing, another step. */
export const redraw = (rows, from, ...lines) => [
  ...rows.slice(0, from),
  ...lines,
  ...rows.slice(from + lines.length),
]

/** A small brush that knows which way the animal looks: `d(color, u, v, w, h)` from its foot. */
export function sided(b, x, y, dir) {
  x = Math.round(x)
  y = Math.round(y)
  return (color, u, v, w = 1, h = 1) => {
    u = Math.round(u)
    b.d(color, dir > 0 ? x + u : x - u - w + 1, y + Math.round(v), w, h)
  }
}

// A stride only raises a paw above its own patch of ground. A body in a
// jump, or one painted off the road, keeps its local floor at zero.
export function footingAt(it, u) {
  return it.groundAt?.(Math.round(u)) ?? 0
}

/** The same for a line of whole pixels, with ink round it when `rim` is set. */
export function limb(d, color, u, v, U, V, wide = 2, rim = 0) {
  const n = Math.ceil(Math.max(Math.abs(U - u), Math.abs(V - v), 1))
  for (const [tone, grow] of rim
    ? [
        [ink, rim],
        [color, 0],
      ]
    : [[color, 0]])
    for (let i = 0; i <= n; i++)
      d(
        tone,
        u + ((U - u) * i) / n - grow,
        v + ((V - v) * i) / n - grow,
        wide + 2 * grow,
        wide + 2 * grow,
      )
}

/** A round, soft shape with ink round it, `r` wide and `s` high from its middle. */
export function blob(d, color, u, v, r, s = r) {
  for (const [tone, grow] of [
    [ink, 1],
    [color, 0],
  ]) {
    const tall = s + grow
    for (let j = -tall; j <= tall; j++) {
      const wide = Math.round((r + grow) * Math.sqrt(Math.max(0, 1 - (j * j) / (tall * tall + 0.6))))
      d(tone, u - wide, v + j, wide * 2 + 1)
    }
  }
}

/**
 * A wing from its shoulder outwards: `span` long, `deep` where it begins, its tip `lift` pixels above
 * the shoulder. `tones` run from the leading edge to the feathers.
 * @param {any} d
 * @param {number} u
 * @param {number} v
 * @param {number} span
 * @param {number} deep
 * @param {number} lift
 * @param {string[]} tones
 */
export function wing(d, u, v, span, deep, lift, [edge, face, tip]) {
  for (let i = 0; i <= span; i++) {
    const a = i / span
    const top = v - Math.round(lift * a ** 0.8 - 2 * Math.sin(a * Math.PI))
    const tall = Math.max(2, Math.round(deep * (1 - 0.55 * a * a)) - (i % 4 === 3 ? 2 : 0))
    d(ink, u + i, top - 1, 1, tall + 2)
    d(a > 0.72 ? tip : face, u + i, top, 1, tall)
    d(edge, u + i, top)
  }
}
