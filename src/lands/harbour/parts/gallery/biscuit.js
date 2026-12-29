import { ink } from '../../../../art/brush.js'
import { roofOver, rope } from '../../../kit/parts/movers/machinery.js'
import { size } from '../../../kit/tiles.js'

// A floor of biscuit, hung from the roof on threads. It bears nobody, however quick: it goes before the foot is
// down. Whoever weighs nothing may walk on it all day.
const R = Math.round
const back = 4
const baking = 0.9
// What is lighter than this it does not feel.
const crumb = 0.2
const thick = 11
const colors = ['#f0c27a', '#d99a55', '#a8683c']

const boxOf = (it) => ({
  left: it.x - it.w / 2,
  right: it.x + it.w / 2,
  top: it.y,
  bottom: it.y + thick,
  ledge: true,
})

// Something lies on it, or she comes down onto it.
function trodden(it, w) {
  if (w.load(it) > crumb) return true
  const h = w.hero
  if (!it.shy || h.ground || h.vy < 0) return false
  return Math.abs(h.x - it.x) < it.w / 2 + 6 && h.y > it.y - 12 && h.y <= it.y + thick
}

function give(it, w) {
  it.missing = back
  const { x, y } = it
  w.puff({ x, y: y + 5, wide: it.w / 2, vy: -20, count: 16, gravity: 500, life: 0.9, colors })
  w.call('crack', x, y, it, 120)
}

// Catch the two hanging threads with the bobbin. The stitches hold one
// visitor for a few seconds, long enough to reach the next pair.
function darn(it,w) {
  it.stitch = 3.5
  w.noise('thread',it.x,it.y,{ note: 3 })
}

const biscuitKind = {
  acceptsTool: (it) => !it.missing && !it.stitch,
  touchedBy: {bobbin:darn},
  toolPoint: (it) => ({x:it.x,y:it.y-4}),
  layer: 1,
  start(it, w) {
    it.missing = it.stitch = 0
    // Whether she is more than it bears.
    it.shy = true
    it.high = [-1, 1].map((side) => roofOver(w, it.x + side * (it.w / 2 - 7), it.y - size) ?? it.y - 60)
  },
  box: (it) => (it.missing || it.shy ? null : boxOf(it)),
  step(it, w, dt) {
    it.stitch = Math.max(0,it.stitch-dt)
    if (it.stitch && w.load(it) <= 1.01) {
      it.shy = false
      return
    }
    it.stitch = 0
    it.shy = w.hero.weight() > crumb
    if (!it.missing) {
      if (trodden(it, w)) give(it, w)
      return
    }
    const was = it.missing
    it.missing = Math.max(0, was - dt)
    if (it.missing && it.missing < baking && was >= baking) w.noise('gravel', it.x, it.y, { soft: true })
    // It does not close around anybody.
    const h = w.hero
    if (!it.missing && Math.abs(h.x - it.x) < it.w / 2 + 10 && h.y > it.y + 1 && h.y - 38 < it.y + thick)
      it.missing = 0.1
  },
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    const half = it.w / 2
    for (const [n, side] of [-1, 1].entries()) {
      const u = x + side * (half - 7)
      rope(b, u, it.high[n], y + 3)
    }
    // It grows from its threads to the middle.
    const part = it.missing > baking ? 0.12 : 1 - (it.missing / baking) * 0.88
    const wide = Math.max(4, R(half * part))
    if (part === 1) slice(b, x - half, y, it.w)
    else {
      slice(b, x - half, y, wide)
      slice(b, x + half - wide, y, wide)
    }
    if (it.stitch) {
      const color = it.stitch < 0.65 ? '#e17c50' : '#a5f3ee'
      for (const d of [-1,1]) b.line(color,x+d*(half-7),y-6,x-d*(half-7),y+thick-1,1)
      b.d(color,x-2,y-1,5,4)
    }
  },
}

function slice(b, x, y, wide) {
  b.d(ink, x, y - 1, wide, thick + 1)
  b.d('#d99a55', x + 1, y, wide - 2, thick - 2)
  b.d('#f0c27a', x + 1, y, wide - 2, 3)
  b.d('#ffe2a6', x + 1, y, wide - 2, 1)
  b.d('#a8683c', x + 1, y + thick - 3, wide - 2, 1)
  // Teeth below, and the holes every biscuit has.
  for (let u = 0; u < wide - 3; u += 6) {
    b.d(ink, x + u, y + thick - 1, 5, 3)
    b.d('#a8683c', x + u + 1, y + thick - 2, 3, 3)
  }
  for (let u = 5; u < wide - 3; u += 8) b.d('#8a5130', x + u, y + 5, 2, 2)
}

/** One biscuit, three squares wide. Its square is the one above its middle. */
export const biscuit = (more) => ({ kind: biscuitKind, w: 3 * size, h: 0, free: true, ...more })
