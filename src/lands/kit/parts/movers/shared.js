import { deck, roofOver } from '../machinery.js'
import { piece, pieceKind } from '../pieces/piece.js'

const R = Math.round

export const slab = (it, ledge = false) => ({
  left: R(it.x) - it.w / 2,
  top: R(it.y) - it.h,
  right: R(it.x) + it.w / 2,
  bottom: R(it.y),
  ledge,
})

/**
 * Lets everybody near hear that a machine sets off or arrives, if it was told to: `calls` is the name of a
 * sound for both, or `{ leaves, comes }`; `range` how far one hears it, in pixels.
 */
export function tell(it, w, what) {
  const name = typeof it.calls === 'string' ? it.calls : it.calls?.[what]
  if (name) w.call(name, it.x, it.y - it.h / 2, it, it.range ?? 320)
}

/** How far something has fallen so long after it broke off, and whether this step brings it to the ground. */
export const fallen = (age) => 480 * Math.max(0, age) ** 2
export const lands = (age, dt, far) => fallen(age) >= far && fallen(age - dt) < far

/** The rock over a thing's home, or its home. What is built into a piece hangs from that. */
export const heldBy = (it, w) => (it.aboard ? null : roofOver(w, it.homeX, it.homeY + 4)) ?? it.homeY

/**
 * The kind of a machine whose body is a piece. Its own hooks run after those of the piece; `under` paints
 * what lies behind it.
 *
 * @param {any} hooks
 */
export function machine({ start, step, under, ...hooks }) {
  return {
    ...pieceKind,
    start(it, w) {
      pieceKind.start(it, w)
      start?.(it, w)
    },
    step(it, w, dt) {
      pieceKind.step(it, w, dt)
      step?.(it, w, dt)
    },
    paint(it, b, w, t) {
      under?.(it, b, w, t)
      pieceKind.paint(it, b, w, t)
    },
    ...hooks,
  }
}

const plain = (it, b) => deck(it.w, it.style)(b.ctx, R(it.x) - it.w / 2, R(it.y) - it.h)

/**
 * The body of such a machine: a plain deck so many squares wide, of `boards` she jumps up through, or whatever
 * its `map` says, with all that a piece can have. Returns a list of things.
 */
export function body(kind, { map, wide = 3, boards = false, style = 'wood', draw, ...more }) {
  const [it, ...crew] = piece({
    map: map ?? (boards ? '-' : '=').repeat(wide),
    bare: !map,
    draw: draw ?? (map ? undefined : plain),
    ...more,
  })
  return [{ ...it, kind, style }, ...crew]
}
