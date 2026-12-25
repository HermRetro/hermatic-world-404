// Where she is set down when that is not simply the ground of the map.

/** On top of a thing: a bin, a flap, a raft. */
export function setUpon(w, h, it) {
  const [box] = w.boxesOf(it)
  h.x = box ? Math.round((box.left + box.right) / 2) : it.x
  h.y = box?.top ?? it.kind.floor?.(it, it.x, w) ?? it.y - it.h
  h.lastFloor = h.y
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
