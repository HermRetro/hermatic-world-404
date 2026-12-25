import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'

// The swallows of the hall. From the crack in its roof they come down along the arrow somebody has scratched
// into the wall, and up into the hole on the left: the way a slab goes that is loaded at its left end.
const S = Math.sin
const [dark, wing, white, rust] = ['#1c1b33', '#2b2b48', '#fff3e2', '#c57351']
const count = 5
// Seconds from one flight to the next, for one bird on its way, and between two of them.
const [every, long, apart] = [9, 2.3, 0.24]

/** One swallow, its wings up (1) to down (-1), flying to the left. */
function bird({ d }, x, y, beat) {
  const [u, v] = [Math.round(x), Math.round(y)]
  d(dark, u - 4, v, 7, 2)
  d(white, u - 3, v + 1, 3, 1)
  d(rust, u - 5, v + 1)
  d(dark, u + 3, v - 1, 3, 1)
  d(dark, u + 3, v + 1, 4, 1)
  for (let n = 0; n < 6; n++) d(wing, u - 1 + n, v - Math.round(beat * n * 0.9), 2, 2)
}

/** Where on its way from one square to another, over the low point between them. */
function spot([[x0, y0], [x1, y1], [x2, y2]], u) {
  const [a, b, c] = [(1 - u) ** 2, 2 * u * (1 - u), u * u]
  return [a * x0 + b * x1 + c * x2, a * y0 + b * y1 + c * y2]
}

const mud = still(22, 13, ({ d }) => {
  for (let v = 0; v < 11; v++) {
    const half = Math.round(10 * Math.sqrt(1 - (v / 12) ** 2))
    d('#322c49', 11 - half - 1, v, 2 * half + 2, 2)
    d('#7c5a68', 11 - half, v, 2 * half, 1)
    d('#a67a78', 11 - half, v, half, 1)
  }
  for (let n = 0; n < 12; n++) d('#5e4659', 2 + ((n * 7) % 17), 2 + ((n * 5) % 8), 2)
  d('#241f38', 5, 1, 13, 4)
  d('#ead0b4', 3, 5, 9, 1)
  d('#ffcc87', 14, 5, 5, 1)
})

const kind = {
  layer: -4,
  start(it) {
    const { left, top } = it.land
    it.line = it.way.map(([col, row]) => [left + col * 16, top + row * 16])
  },
  step(it, w) {
    if (w.kept(it)) return
    const h = w.hero
    const slab = (it.slab ??= it.land.things.find((one) => one.name === it.of))
    const [x, y] = it.line[2]
    // She stands where they fly to, and came on what they showed her.
    const there =
      h.ground && !w.rests(h.ground, slab) && Math.abs(h.x - x) < 40 && Math.abs(h.y - y) < 60
    if (there && slab.mode === 'flies') done(w, it)
  },
  paint(it, b, w, t) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    const home = w.kept(it)
    if (home) mud(b.ctx, x, y)
    // At home two heads look over the rim and turn to her.
    if (home)
      for (const u of [-3, 3]) {
        const to = Math.sign(w.hero.x - x)
        b.d(dark, x + u - 2, y - 14 - (S(t * 1.3 + u) > 0.7 ? 1 : 0), 4, 4)
        b.d(rust, x + u - 1 + to, y - 11, 2, 1)
      }
    if (w.reduced) {
      const [u, v] = it.line[2]
      if (!home) for (let n = 0; n < 3; n++) bird(b, u + n * 11, v + 14, -0.4)
      return
    }
    const since = w.time % every
    for (let n = 0; n < count; n++) {
      const part = (since - n * apart) / long
      if (part < 0 || part > 1) continue
      const [u, v] = spot(it.line, part)
      bird(b, u + 6 * S(n * 2.4), v + 5 * S(n * 1.7), S(t * 21 + n))
    }
  },
}

/**
 * They fly along `way`, three squares of the land, the middle one pulling the line down. When she has come to
 * the end of it from the slab named `of`, two of them build there. Its square is the one the nest hangs in.
 */
export const sweep = (more) => ({ kind, hang: true, w: 22, h: 13, ...more })

// Scratched into the wall with a stone: a floor, somebody at its far end, and where that goes.
const pale = '#b9a9bb'
const lines = still(64, 46, ({ d, line }) => {
  // The floor, with its five squares.
  line(pale, 24, 18, 58, 18, 2)
  for (let n = 0; n <= 5; n++) d(pale, 24 + n * 7, 18, 1, 5)
  // Somebody.
  d(pale, 26, 5, 4, 4)
  line(pale, 28, 9, 28, 13)
  line(pale, 28, 13, 26, 17)
  line(pale, 28, 13, 30, 17)
  line(pale, 25, 11, 31, 11)
  // The way, and a head on it.
  for (let n = 0; n < 6; n++) d(pale, 21 - n * 3, 25 + n * 3, 2, 2)
  line(pale, 3, 43, 3, 36)
  line(pale, 3, 43, 10, 43)
})
export const scratched = (more) => ({
  kind: { layer: -6, paint: (it, b) => lines(b.ctx, it.x, it.y) },
  free: true,
  w: 64,
  h: 46,
  ...more,
})
