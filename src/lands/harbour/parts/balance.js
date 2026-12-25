import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink } from '../../../art/brush.js'
import { chain, spring as settle } from '../../kit/parts/movers/machinery.js'
import { size } from '../../kit/tiles.js'

// A pair of scales as wide as the hall. It knows where she is: the side she walks on sinks, the more the farther
// she is from its middle, and not at all while something bears her up. It only shows, nothing in it can be stood on.
const R = Math.round
const most = 26

// The beam lying level, drawn once.
let level
function lying({ half }) {
  level = canvas(2 * half + 1, 14)
  const b = brush(level.getContext('2d'), 5)
  for (let u = -half; u <= half; u++) {
    const thick = 5 + 5 * (1 - Math.abs(u / half))
    const [x, y] = [u + half, R(7 - thick / 2)]
    b.d(ink, x, y - 1, 1, thick + 2)
    b.d('#7a4a3c', x, y, 1, thick)
    b.d('#c9744c', x, y, 1, thick * 0.4)
    b.d('#ffcc87', x, y, 1, 1)
    if (Math.abs(u) % 32 === 0 && u) b.d(ink, x, y + thick * 0.4, 1, thick * 0.6)
  }
  return level
}

// Tilted it is the same beam in pieces, each a pixel lower than the one before.
function beam(b, { half, tilt }, x, y) {
  const image = level ?? lying({ half })
  const lower = (u) => R((tilt * u) / half)
  for (let from = -half; from <= half;) {
    let to = from + 1
    while (to <= half && lower(to) === lower(from)) to++
    b.ctx.drawImage(image, from + half, 0, to - from, 14, x + from, y - 7 + lower(from), to - from, 14)
    from = to
  }
}

const balanceKind = {
  layer: -6,
  start(it) {
    it.tilt = it.tiltV = 0
  },
  step(it, w, dt) {
    const h = w.hero
    const off = (h.x - it.x) / it.half
    const here = h.ground && Math.abs(off) < 1.5 && h.y > it.y && h.y < it.y + 17 * size
    if (!!here !== !!it.loaded) {
      it.loaded = !!here
      w.noise(here ? 'creak' : 'chain', it.x, it.y, { volume: 0.45 })
    }
    settle(it, 'tilt', here ? h.weight() * most * Math.max(-1, Math.min(1, off)) : 0, dt, 9, 2.6)
  },
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    // The chain it hangs from, up to the roof.
    chain(b, x, y - it.up, y - 10)
    beam(b, it, x, y)
    for (const side of [-1, 1]) {
      const X = x + side * (it.half - 6)
      const top = R(y + side * it.tilt)
      const deck = top + it.drop
      for (const out of [-34, 34]) b.line('#7a4a3c', X, top + 6, X + out, deck, 1)
      b.disk(ink, X, top + 4, 5)
      b.disk('#c9744c', X, top + 4, 3)
      for (let v = 0; v < 9; v++) {
        const wide = R(40 * Math.sqrt(1 - (v / 10) ** 2))
        b.d(ink, X - wide - 1, deck + v, 2 * wide + 2, 1)
        b.d(v < 2 ? '#ffcc87' : v < 4 ? '#c9744c' : '#7a4a3c', X - wide, deck + v, 2 * wide, 1)
      }
    }
    // A brass sun is its pointer. It leans towards her.
    const lean = it.tilt * 0.5
    b.line(ink, x, y, x + lean, y + 40, 4)
    b.line('#c9744c', x + 1, y, x + 1 + lean, y + 40, 2)
    for (let n = 0; n < 12; n++) {
      const turn = (n * Math.PI) / 6 + it.tilt * 0.02
      const [cx, cy] = [Math.cos(turn), Math.sin(turn)]
      b.line(
        '#c9744c',
        x + cx * 13,
        y + cy * 13,
        x + cx * (n % 2 ? 17 : 21),
        y + cy * (n % 2 ? 17 : 21),
        2,
      )
    }
    b.disk(ink, x, y, 13)
    b.disk('#c9744c', x, y, 11)
    b.disk('#ef9954', x - 1, y - 1, 9)
    b.disk('#ffcc87', x - 3, y - 3, 4)
    // Two eyes, shut.
    for (const u of [-6, 2]) b.d('#7a4a3c', x + u, y + 1, 4, 1)
  },
}

/** The great balance. Its square is that of its middle; `half` squares reach to each side, `up` pixels of chain to
 * the roof and `drop` down to the pans. */
export const balance = ({ half = 9, up = 40, drop = 78, ...more }) => ({
  kind: balanceKind,
  w: half * 2 * size,
  h: size,
  free: true,
  dy: -8,
  ...more,
  half: half * size,
  up,
  drop,
})
