import { evenings } from '../country/pieces.js'
import { wide } from '../country/size.js'
import { pieceAt } from '../line.js'
import { rooms } from '../rooms/index.js'
import { rowsOf } from '../../kit/tiles.js'
import { carriageAt } from './places.js'

// Every piece of the country has its own evening, and its light comes in through the windows: it lies on the wall
// below the sill and in a bar on the floor, and where one piece ends the next colour comes across the boards
// with an edge as straight as a ruler. The hill lets nothing in at all.
const size = 16
const lean = 0.5
const strip = 4

/** All windows there are: `[left, right, sill, floor]` in squares of the land. */
const windows = rooms
  .filter(({ at }) => at[1] === 1)
  .flatMap(({ at, map }) => {
    const rows = rowsOf(map)
    const list = []
    for (let row = 1; row < 13; row++)
      for (let from = 0; from < 40; from++) {
        if (rows[row][from] !== ':') continue
        let to = from
        while (rows[row][to] === ':') to++
        const pane = [from, to]
        const [open, col] = [to - from, at[0] * 40 + from]
        from = to
        if (open < 3 || open > 8 || pane[0] < 2 || carriageAt(col) === 'gangway') continue
        const under = rows[row + 1].slice(...pane)
        const over = rows.slice(0, row).some((line) => /^[^:_]+$/.test(line.slice(...pane)))
        if (/[:_]/.test(under) || !over) continue
        let floor = row + 1
        while (floor < 19 && !/[-=%#+]/.test(rows[floor][pane[0]])) floor++
        list.push([col, col + open, 20 + row + 1, 20 + floor])
      }
    return list
  })

// How strongly each shines in. The moon is as pale as she is, and the crossing has its lamps.
const power = { m: 1.35, t: 0, x: 0.35, h: 1.1, g: 1.2, w: 0.9 }
const own = { m: '#c9d8f0', x: '#77708c' }

function strength(letter, t, reduced) {
  const plain = power[letter] ?? 1
  return letter === 'c' && !reduced ? plain * (1 + 0.35 * Math.sin(t * 1.6)) : plain
}

/** Goes into `look.life`: over the walls and floors, behind everybody. */
export function light(ctx, { land, w, t, ox, oy, W, H }) {
  const before = ctx.globalAlpha
  const [low, top] = [oy + H, land.top]
  for (const [from, to, sill, floor] of windows) {
    const [left, right] = [land.left + from * size, land.left + to * size]
    const [y, foot] = [top + sill * size + 6, top + floor * size]
    const far = (foot - y) * lean
    if (right + far < ox || left > ox + W || foot < oy || y > low) continue
    // With reduced motion a window has the evening of the piece that stands behind its carriage.
    const shut = land.state.blinds?.[from + ',' + sill] ?? 0
    if (shut === 1) continue
    const room = land.left + Math.floor((left - land.left) / wide) * wide + wide / 2
    for (let x = left; x < right;) {
      const piece = pieceAt(land, w.reduced ? room : x)
      const end = !piece || w.reduced ? right : Math.min(right, piece.left + wide)
      const letter = piece?.letter
      const part = letter ? (1 - shut) * strength(letter, t, w.reduced) : 0
      if (part) {
        ctx.fillStyle = own[letter] ?? evenings[letter][0]
        for (let v = y; v < foot; v += strip) {
          ctx.globalAlpha = before * part * (0.15 - (0.07 * (v - y)) / (foot - y))
          ctx.fillRect(Math.round(x + (v - y) * lean), v, end - x, Math.min(strip, foot - v))
        }
        ctx.globalAlpha = before * Math.min(1, part * 0.42)
        ctx.fillRect(Math.round(x + far), foot, end - x + 3, 2)
        ctx.globalAlpha = before * Math.min(1, part * 0.22)
        ctx.fillRect(Math.round(x + far) + 2, foot + 2, end - x + 3, 3)
      }
      x = end
    }
  }
  ctx.globalAlpha = before
}
