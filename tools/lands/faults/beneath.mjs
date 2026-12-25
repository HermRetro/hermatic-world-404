// The room under something solid that hangs over a floor she walks on.
import { crouch, stature } from '../../../src/lands/kit/body.js'

const across = 4
// Less than this and it stands there, a little uneven.
const resting = 8

/** The first ground under a height that lies no further down than she is tall, or null. */
function groundUnder({ plane }, x, y) {
  for (let v = y; v <= y + stature; v++) if (plane.filled(x, v, v + 1) || plane.boards(x, v)) return v
  return null
}

/** What hangs so low that she cannot walk under it, although the floor goes on there on both sides. */
export function beneath({ w, land, poses }, tell) {
  for (const it of land.things) {
    // What she rides away on is not there for good.
    if ('trip' in it) continue
    if (!poses.has(it) || it.fresh || it.path || it.weight !== undefined || w.sideOf(it) === 'then')
      continue
    for (const b of poses.get(it).boxes) {
      if (b.ledge) continue
      const [left, right, foot] = [b.left, b.right, b.bottom].map(Math.round)
      let least = Infinity
      for (let x = left; x < right; x += across) {
        const y = groundUnder(w, x, foot)
        if (y !== null) least = Math.min(least, y - foot)
      }
      if (least < resting || least >= stature) continue
      const floor = foot + least
      const walks = (x) => {
        for (let y = floor - 8; y <= floor + 8; y++)
          if (w.plane.filled(x, y, y + 1) || w.plane.boards(x, y))
            return !w.plane.filled(x, y - stature, y)
        return false
      }
      if (!walks(left - 12) || !walks(right + 12)) continue
      const how = least < crouch ? 'she cannot get through under it' : 'she can only crawl under it'
      tell.thing(
        'under',
        false,
        it,
        'the thing ' + it.name + ' hangs ' + least + ' px over a floor, ' + how,
      )
      break
    }
  }
}
