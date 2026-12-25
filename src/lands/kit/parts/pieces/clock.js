// One clock for many pieces: a falling tower, a ring of carriages. All of them are where the time says, and if
// one of them cannot go on, the time does not either.
const tick = 1 / 120

const placed = (it, w, t) => [it, ...it.path(it, w, t)]

/**
 * Runs the clock of pieces made with `driven` from one time to another, forwards or backwards, and returns how
 * far it came. Where it stopped short, `w.stuck` says which piece met what: `{ it, by, x, y }`.
 *
 *   land.kept.t = runClock(w, pieces, land.kept.t, land.kept.t + dt)
 */
export function runClock(w, pieces, from, to) {
  const steps = to === from ? 0 : Math.max(1, Math.ceil(Math.abs(to - from) / tick - 1e-6))
  let t = from
  for (let n = 1; n <= steps; n++) {
    const next = n === steps ? to : from + ((to - from) * n) / steps
    if (!w.glide(pieces.map((it) => placed(it, w, next)))) return t
    t = next
  }
  return t
}

/** Puts all of them where they are at a time, asking nobody: when the land begins or a game is loaded. */
export const setClock = (w, pieces, t) => w.place(pieces.map((it) => placed(it, w, t)))
