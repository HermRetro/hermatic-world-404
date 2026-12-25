// What flies and hits something. Loads know nothing of it, whoever can be hit looks for them.
const swift = 70
// What just clears the top has still touched it.
const spare = 8

/** All loads in the air or rolling fast, once a step. */
function flying(w, land) {
  const { state } = land
  if (state.flewAt !== w.ticks) {
    state.flewAt = w.ticks
    state.flying = w.awake.filter(
      (one) =>
        one.kind.tall &&
        one !== w.carried &&
        !one.broken &&
        Math.abs(one.vx ?? 0) + Math.abs(one.vy ?? 0) > swift,
    )
  }
  return state.flying
}

/** The load that has just hit a thing, or null. `slim` is how much of its width can be hit. */
export function hitBy(it, w, slim = 1) {
  for (const one of flying(w, it.land)) {
    if (one === it || Math.abs(one.x - it.x) > (it.w * slim + one.w) / 2) continue
    if (one.y > it.y - it.h - spare && one.y - one.h < it.y) return one
  }
  return null
}

/** It bounces off, back to where it came from. */
export function bounce(load, it) {
  const way = Math.sign(load.x - it.x) || 1
  load.vx = way * Math.max(40, Math.abs(load.vx) * 0.35)
  load.vy = Math.min(load.vy * 0.3, -90)
}
