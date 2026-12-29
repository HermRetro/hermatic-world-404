import { clear } from './clear.js'
import { turn, work } from './pieces.js'
import { lineOf } from './scene.js'
import { windows, within } from './window.js'

// A stamp under a magnifying glass. Keep the distant skyline finer than
// the blocks you stand on. An unlit tree must still read as a tree.
const bare = { period: 32, up: 1, down: 1, over: null, under: null, seed: 0, *paint() {} }

export const turning = (w) =>
  w.found.has('on:road/home-thumbnail') && !w.reduced ? Math.floor(w.time * 0.9) : 0

/** The three great things on the hill each bring the nearest fields closer. */
export const nearer = ({ found }) =>
  ['thumbnail/sparrow', 'on:thumbnail/stamps', 'on:road/home-thumbnail'].filter((one) => found.has(one))
    .length
const finest = [4, 4, 2, 1]

export function sky() {
  return {
    ...bare,
    ground: () => 0,
    live(_, s) {
      turn()
      work()
      const land = s.w.lands.get('thumbnail')
      const rows = windows(s, land, 'all')
      within(s.ctx, rows, () => clear(s, rows, s.w.hour(), 'sky', 2))
    },
  }
}

// A long fall knocks a section of the far hill out of register.
// Move the trees and the face of the hill together. Its lamps and
// the edge of a beam stay fixed to the land.
function slipped(rows, { x, down }, draw) {
  const still = []
  const fallen = []
  for (const row of rows) {
    const l = Math.max(row.x, x - 330)
    const r = Math.min(row.x + row.w, x + 330)
    if (r <= l) {
      still.push(row)
      continue
    }
    if (l > row.x) still.push({ ...row, w: l - row.x })
    fallen.push({ x: l, y: row.y, w: r - l })
    if (r < row.x + row.w) still.push({ ...row, x: r, w: row.x + row.w - r })
  }
  draw(still, 0)
  draw(fallen, down)
}

export function range(one) {
  return {
    ...bare,
    ground: (x) => lineOf(one, x),
    live(_, s) {
      const { w, ctx } = s
      const land = w.lands.get('thumbnail')
      const hour = w.hour()
      const level = nearer(w)
      const grain = one.name === 'near' ? finest[level] : one.name === 'mid' ? (level ? 2 : 4) : 4
      const draw = (rows, fine, down = 0) =>
        within(ctx, rows, () => {
          if (down) ctx.translate(0, down)
          const sample = down ? rows.map((row) => ({ ...row, y: row.y - down })) : rows
          clear(s, sample, hour, one, fine, turning(w))
        })
      const { slip } = land.state
      const layer = (lit, fine) => {
        const rows = windows(s, land, lit)
        if (one.name === 'far' && slip?.down) slipped(rows, slip, (part, down) => draw(part, fine, down))
        else draw(rows, fine)
      }
      if (grain === 1) layer('all', 1)
      else {
        layer('shade', grain)
        layer('lit', 1)
      }
    },
  }
}
