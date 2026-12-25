import { across, block, corner, down } from '../lattice.js'
import { coarse } from '../rooms/index.js'

// In the dark the glass is a stair, and every step of it is a dot that has the evening in it. A light goes
// down it by itself; a step she stands on rings and is bright until she has left it.

const glass = (col, row) => coarse[row * 2]?.[col * 2] === '='
const open = (col, row) => coarse[row * 2]?.[col * 2] === ':'
/** Its steps from the top to the bottom: `[col, row]` in blocks. */
export const steps = []
for (let row = 1; row < down; row++)
  for (let col = 0; col < across; col++)
    if (glass(col, row) && open(col, row - 1)) steps.push([col, row])

const fade = 1.1
const often = 11
const pace = 0.34

/** Which step she stands on, if it is one. */
export function ring(land, w) {
  const h = w.hero
  const { stair } = land.state
  const col = Math.floor((h.x - corner[0]) / block)
  const row = Math.floor((h.y + 4 - corner[1]) / block)
  const n =
    h.ground && !h.sliding && w.plane.pageAt(h.x, h.y + 4) === 'coarse'
      ? steps.findIndex(([c, r]) => c === col && r === row)
      : -1
  if (n >= 0) {
    if (stair.on !== n)
      w.noise('glass-note', h.x, h.y, { note: ((steps.length - n) % 10) - 5, volume: 0.6 })
    stair.lit.set(n, w.time)
  }
  // In the air she is still on her way from the last one.
  if (n >= 0 || h.ground) stair.on = n
}

/** The light on the steps, over the ground. */
export function shimmer(ctx, { land, w, ox, oy, W, H }) {
  const { sharp, stair } = land.state
  const passing = w.reduced ? -9 : Math.floor((w.time % often) / pace)
  for (const [n, [col, row]] of steps.entries()) {
    const [x, y] = [corner[0] + col * block, corner[1] + row * block]
    if (x > ox + W || y > oy + H || x + block < ox || y + block < oy) continue
    if (sharp[row * across + col]) continue
    const since = w.time - (stair.lit.get(n) ?? -9)
    const own = since < fade ? 0.6 * (1 - since / fade) : 0
    const by = passing === n ? 0.42 : passing === n + 1 ? 0.16 : 0
    const alpha = Math.max(own, by)
    if (!alpha) continue
    ctx.globalAlpha = Math.ceil(alpha * 6) / 6
    ctx.fillStyle = '#fff3bb'
    ctx.fillRect(x, y, block, block)
    ctx.globalAlpha = 1
  }
}
