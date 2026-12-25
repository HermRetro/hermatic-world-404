// Where she is set down when that is not simply the ground of the map.
import { footingAt } from '../../src/lands/kit/body.js'

/** On top of a thing: a bin, a flap, a raft. */
export function setUpon(w, h, it) {
  const [box] = w.boxesOf(it)
  h.x = box ? Math.round((box.left + box.right) / 2) : it.x
  h.y = box?.top ?? it.kind.floor?.(it, it.x, w) ?? it.y - it.h
  h.lastFloor = h.y
}

// So near above the top of a thing she was meant to stand on it.
const close = 4
/** Upon whatever thing has its top right at a place. The ground of the map alone knows nothing of bins and flaps. */
export function setAt(w, h, x, y) {
  if (h.y <= y + close) return
  const there = { ...h, x: Math.round(x), y: Math.round(y) }
  // As the first step of the world does it, so that the things around the place have their boxes.
  w.waken(there)
  w.gather()
  w.settle()
  for (let n = 0; n <= close; n++) {
    if (!footingAt(w, there, there.x, there.y + n)) continue
    h.y = h.lastFloor = there.y + n
    return
  }
}

/** Turned over, with her feet against whatever is above a place. */
export function setUnder(w, h, land) {
  let y = Math.round(h.y) - 1
  while (y > land.top && !w.plane.filled(h.x, y - 1, y)) y--
  w.turn(h, true, { y })
}

/** The thing of a land by its id or letter. */
export const thingIn = (land, name) =>
  land.things.find((it) => !it.gone && (it.name === name || it.name.endsWith('/' + name)))
