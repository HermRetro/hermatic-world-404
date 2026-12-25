// Ground that bends, breathes or swings: boughs, backs, strokes of ink. A kind offers it with
// `floor(it, x, w)`, the height of its surface in one pixel column, or null where there is none.
// Like boards it holds from one side only and is open from every other. `floorAt` says more about it,
// as an object or as `(it, w) => object` for a floor that changes:
//
// kind   for the sound of steps
// slip   px/s along the slope: what she does with Down held, and what always slides on it
// side   'under' for a floor that holds whoever has been turned over
// firm   true if it never moves or goes away, so that she may be wound back to it
// others true for one that holds loads and animals but never her, because something else decides for her
// hers   true for that something: it holds her alone
//
// `borne(it, x, w)` beside it is for tools/lands/explore.mjs: how high what sinks is where she stands on it alone.

/** The steepest ground she can walk on, in pixels down for every pixel along. */
export const steepest = 1.5
// Past the end of a floor half a foot still holds her level.
const toes = [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5]
const none = {}
const nowhere = []

export const about = (it, w) =>
  typeof it.kind.floorAt === 'function' ? it.kind.floorAt(it, w) : (it.kind.floorAt ?? none)

const heightAt = (it, x, w) => {
  if (Math.abs(x - it.x) > it.w / 2) return null
  const y = it.kind.floor(it, x, w)
  // A height that is no number would never be reached: her fall through it would not end.
  return Number.isFinite(y) ? y : null
}

/** Yields every floor that has a height in this column, for whoever is on this page. */
export function* floorsAt(w, x, old = false, side = 'top') {
  for (const it of w.floors) {
    if (about(it, w).hers || (about(it, w).side ?? 'top') !== side || !w.here(it, old)) continue
    const y = heightAt(it, x, w)
    if (y !== null) yield { thing: it, y: Math.round(y) }
  }
}

function survey(w, x, old, side) {
  const found = []
  for (const it of w.floors) {
    if (Math.abs(x - it.x) > it.w / 2 + 5 || about(it, w).others) continue
    if ((about(it, w).side ?? 'top') !== side || !w.here(it, old)) continue
    for (const d of toes) {
      const y = heightAt(it, x + d, w)
      if (y === null) continue
      found.push({ thing: it, y: Math.round(y), whole: !d })
      break
    }
  }
  return found
}

/**
 * The floors that would hold her with the middle of her feet in this column, `whole` where it is not
 * only their end that does.
 */
export function floorsUnder(w, h, x) {
  if (!w.floors.length) return nowhere
  const side = h.turned ? 'under' : 'top'
  if (!w.columns) return survey(w, x, h.old, side)
  let found = w.columns.get(x)
  if (!found) w.columns.set(x, (found = survey(w, x, h.old, side)))
  return found
}

/** Asks no floor twice about the same column as long as nothing can move. */
export function standing(w, answer) {
  if (!w.floors.length || w.columns) return answer()
  w.columns = new Map()
  try {
    return answer()
  } finally {
    w.columns = null
  }
}

/** How a floor falls away between two columns, down for every pixel to the right. */
export function slopeOf(w, h, it, from, to) {
  const a = heightAt(it, from, w)
  const b = heightAt(it, to, w)
  return a === null || b === null ? 0 : ((b - a) / (to - from)) * (h.turned ? -1 : 1)
}
