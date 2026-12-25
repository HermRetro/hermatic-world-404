// Whatever burns, and whatever can be set alight. Fire goes from one thing to
// the next by the hook `kindle(it, w, x, y)`: it is asked when a flame comes
// near, and says whether the thing caught. `cold(it, w)` says beforehand whether
// it would, and `bounds(it)` how far it reaches where that is not simply its
// width and height.
const R = Math.round
export const embers = ['#ffdd87', '#ff8051', '#ffe78e']
export const ash = ['#555073', '#3a3656', '#8993ae']

const boundsOf = (it) =>
  it.kind.bounds?.(it) ?? {
    left: it.x - it.w / 2,
    right: it.x + it.w / 2,
    top: it.y - it.h,
    bottom: it.y,
  }

const awayFrom = (it, x, y) => {
  const { left, right, top, bottom } = boundsOf(it)
  return Math.hypot(Math.max(0, left - x, x - right), Math.max(0, top - y, y - bottom))
}

/** Holds a flame to everything within `reach` pixels of a place. True if anything caught. */
export function spread(w, x, y, reach = 8, by = null) {
  let caught = false
  for (const it of w.awake) {
    if (!it.kind.kindle || it === by || it.gone || !w.here(it)) continue
    if (awayFrom(it, x, y) > reach || !it.kind.kindle(it, w, x, y)) continue
    caught = true
    w.event ??= 'light'
    w.noise('kindle', x, y)
  }
  return caught
}

/** Whether a flame held there would light anything. */
export const tinder = (w, x, y, reach = 8) =>
  w.awake.some((it) => it.kind.cold?.(it, w) && !it.gone && w.here(it) && awayFrom(it, x, y) <= reach)

/**
 * Asked every step with the height of the flame: whether water stands over it, which no fire outlasts. One that
 * was lit for good is only covered, and burns on once the water has fallen.
 */
export function drowned(it, w, y) {
  const under = w.levelAt(it.x, y) !== null
  if (under && it.lit && !it.drowned) smoke(it, w, y)
  return (it.drowned = under)
}

/** The last of a fire that goes out. */
export function smoke(it, w, y) {
  w.noise('hiss', it.x, it.y)
  w.puff({ x: it.x, y, vy: -30, spread: 10, count: 8, gravity: -26, life: 0.9, colors: ash })
}

/** The flame of the old campfires, standing at (x, y). `size` 1 is a campfire, a candle is 0.2. */
export function flame(b, x, y, size, t, flare = 0) {
  const wide = Math.max(1, R(6 * size))
  for (let j = -wide; j <= wide; j++) {
    const h =
      ((wide + 1 - Math.abs(j)) * (2 + 1.25 * flare) + 2 * Math.sin(t * 11 + j)) * (size < 0.5 ? 1.3 : 1)
    b.d('#ff8051', x + j, y - h, 1, Math.max(1, h))
    const core = h * (0.61 + 0.25 * flare)
    b.d('#ffe78e', x + j, y - core, 1, Math.max(1, core))
    if (flare) b.d('#fff8bc', x + j, y - core * flare * 0.64, 1, core * flare * 0.64)
  }
}

// Five sparks that rise and drift, as over the old fires.
export function sparks(b, x, y, t, size = 1) {
  for (let j = 0; j < 5; j++)
    b.d('#ffdd87', x + Math.sin(t + j) * 6 * size, y - 2 - ((t * 15 + j * 5) % (26 * size)))
}

// How far the ground lies below a foot, so stones and legs reach it on a slope.
export function drop(w, it, dx) {
  for (let n = -5; n <= 9; n++) {
    const y = it.y + n
    if (w.plane.filled(R(it.x) + dx, y, y + 1)) return n
  }
  return 0
}
