import { ink } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { leftOf, size, topOf } from '../../kit/tiles.js'
import { oddments } from './oddments.js'
import { pulse } from './pulse.js'

// Thin tubes of glass that run through the rock from nowhere she gets to to nowhere she gets to. Things go by in
// them: a duck, a sock, a letter. Whoever sits beside one is looked at by what is in it. When a mark has moved,
// the water in them runs bright, and in those far off later than in those near by.
const R = Math.round
const half = 6
const tones = { wall: '#1b3a50', glass: '#0d2233', water: '#13334a', glint: '#3d6d80', brass: '#573943', rim: '#8f5a4c' } // prettier-ignore
const pace = 74

function lay(it) {
  const { col0, row0 } = it.land
  const points = it.path.map(([c, r]) => [R(leftOf(col0) + c * size), R(topOf(row0) + r * size)])
  it.pieces = []
  let s = 0
  for (let n = 1; n < points.length; n++) {
    const [[x, y], [u, v]] = [points[n - 1], points[n]]
    const long = Math.abs(u - x) + Math.abs(v - y)
    it.pieces.push({ x, y, dx: Math.sign(u - x), dy: Math.sign(v - y), long, s })
    s += long
  }
  it.long = s
  const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])]
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  Object.assign(it, {
    x: (left + right) / 2,
    y: bottom + 16,
    w: right - left + 32,
    h: bottom - top + 32,
  })
}

const placeOn = (it, s) => {
  const one = it.pieces.find((piece) => s <= piece.s + piece.long) ?? it.pieces.at(-1)
  return { x: one.x + one.dx * (s - one.s), y: one.y + one.dy * (s - one.s), dx: one.dx, dy: one.dy }
}

const kind = {
  always: true,
  layer: -9,
  start(it) {
    lay(it)
    // Each begins with something else, and somewhere else on its way.
    it.n = it.from
    it.at = it.long * speck(it.from, 3, 9)
    it.wait = 0
    it.speed = pace
  },
  step(it, w, dt) {
    const h = w.hero
    if (Math.abs(h.x - it.x) > it.w / 2 + 420 || Math.abs(h.y - it.y) > it.h + 360) return
    it.late ??= Math.min(2.4, Math.abs(it.x - (it.land.left + 142 * 16)) / 900)
    it.runs = pulse(it.land, w, it.late)
    if (w.reduced) return
    if (it.wait > 0) {
      it.wait -= dt
      return
    }
    const { x, y } = placeOn(it, it.at)
    // It stays where the glass is nearest to her, for as long as she sits there.
    const beside = w.quiet >= 1 && Math.abs(h.x - x) < 14 && Math.abs(h.y - 20 - y) < 150
    const goal = beside && !it.runs ? 0 : pace * (1 + 2.2 * it.runs)
    it.speed += (goal - it.speed) * Math.min(1, dt * 3)
    it.at += it.speed * dt
    if (it.at < it.long) return
    it.at = 0
    it.n++
    it.wait = 2 + 5 * speck(it.n, it.from, 4)
  },
  paint(it, b, w) {
    const { d } = b
    for (const one of it.pieces) tube(b, one, it.runs ?? 0)
    if (it.runs > 0.1) sparks(it, b, w)
    if (!(it.wait > 0)) {
      const at = w.reduced ? it.long * 0.5 : it.at
      const { x, y, dx } = placeOn(it, at)
      const roll = w.reduced ? 0 : Math.sin(at * 0.05)
      oddments[it.n % oddments.length](
        b,
        R(x + (dx ? 0 : roll)),
        R(y + (dx ? roll : 0)),
        Math.sign(dx) || 1,
      )
    }
    for (const [n, one] of it.pieces.entries()) {
      rings(b, one)
      if (n) d(ink, one.x - half - 2, one.y - half - 2, 2 * half + 4, 2 * half + 4)
      if (n) d(tones.brass, one.x - half - 1, one.y - half - 1, 2 * half + 2, 2 * half + 2)
      if (n) d(tones.rim, one.x - half - 1, one.y - half - 1, 2 * half + 2, 1)
    }
    ends(it, b)
  },
}

const across = (one, off, wide) =>
  one.dx
    ? [Math.min(one.x, one.x + one.dx * one.long), one.y + off, one.long, wide]
    : [one.x + off, Math.min(one.y, one.y + one.dy * one.long), wide, one.long]

function tube({ d }, one, runs) {
  const band = (tone, off, wide) => {
    const [x, y, w, h] = across(one, off, wide)
    d(tone, x, y, w, h)
  }
  band('#0a1322', -half - 1, 2 * half + 2)
  band(tones.wall, -half, 2 * half)
  band(tones.glass, -half + 1, 2 * half - 2)
  if (runs > 0.05) band('#2f7f97', -R(4 * runs), 2 * R(4 * runs))
  else band(tones.water, -1, half - 1)
  band(tones.glint, -half + 2, 1)
}

function sparks(it, { d }, w) {
  for (let n = 0; n < it.long / 26; n++) {
    const s = (n * 26 + speck(n, 1, 2) * 20 + (w.reduced ? 0 : w.time * 220)) % it.long
    const { x, y, dx } = placeOn(it, s)
    const off = R(speck(n, 5, 2) * 5) - 2
    d(n % 3 ? '#5fb7c6' : '#d8f4ff', x + (dx ? 0 : off), y + (dx ? off : 0), dx ? 5 : 1, dx ? 1 : 5)
  }
}

// Brass rings hold it in the rock.
function rings({ d }, one) {
  for (let s = 28; s < one.long - 10; s += 64) {
    const [x, y] = [one.x + one.dx * s, one.y + one.dy * s]
    const [w, h] = one.dx ? [5, 2 * half + 4] : [2 * half + 4, 5]
    d(ink, x - (w >> 1) - 1, y - (h >> 1) - 1, w + 2, h + 2)
    d(tones.brass, x - (w >> 1), y - (h >> 1), w, h)
    d(tones.rim, x - (w >> 1), y - (h >> 1), one.dx ? 1 : w, one.dx ? h : 1)
  }
}

// It begins and ends in a box with a lid, like a letter box.
function ends(it, { d }) {
  for (const s of [0, it.long]) {
    const { x, y } = placeOn(it, s)
    d(ink, x - 12, y - 12, 24, 24)
    d(tones.brass, x - 11, y - 11, 22, 22)
    d(tones.rim, x - 11, y - 11, 22, 1)
    d('#2a1a28', x - 7, y - 6, 14, 12)
    d(tones.rim, x - 7, y - 7, 14, 1)
    for (const [u, v] of [[-9, -9], [8, -9], [-9, 8], [8, 8]]) d(tones.rim, x + u, y + v) // prettier-ignore
  }
}

/** `path` in squares of the land, level and upright pieces only, through rock at least a square from any room. */
export const vein = ({ path, ...more }) => ({ kind, path, from: 0, x: 0, y: 0, free: true, ...more })
