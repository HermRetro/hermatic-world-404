import { ink, cream, peach } from '../../../art/brush.js'
import { col, row } from '../look/place.js'

// The two ends of the same line. From above the travelling thread
// catches the brass eye on the lip instead of going through rock.
const x = col(58) - 6,
  y = row(26) - 6

export function upperRing(it, w, tool) {
  if (tool === 'bobbin' && w.hero.y <= y + 7) return { x, y }
}

const kind = {
  layer: 1,
  start(it) {
    it.stair = it.land.things.find((one) => one.name === 'stair')
  },
  paint(it, { d, line, disk }, w) {
    const one = it.stair
    if (!one.real && !one.turn) return
    const warm = one.cup.has
    const u = one.x,
      v = one.y - 5
    const colour = warm ? cream : '#8b8fa8'
    line(ink, x, y, u, y, 3)
    line(ink, u, y, u, v, 3)
    line(colour, x, y, u, y)
    line(colour, u, y, u, v)
    if (!w.reduced && warm) d(peach, u - 1, y + Math.round((v - y) * (1 - (w.time % 1))), 3, 2)
    disk(ink, x, y, 5)
    disk(colour, x, y, 4)
    disk(ink, x, y, 2)
    d(peach, x - 3, y + 5, 7, 1)
  },
}

export const returnLoop = () => ({ kind, free: true })
