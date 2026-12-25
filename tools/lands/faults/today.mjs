// What is shut today and stands open for whoever looks through the handheld.

const step = 4
// She needs so much room to crawl through sideways, and to fall through.
const low = 20
const narrow = 16

/** Whether a stretch of at least `least` px is free, asked every few pixels from `from` to `to`. */
function gapped(from, to, least, free) {
  let run = 0
  for (let at = from; at < to; at += step) {
    run = free(at) ? run + step : 0
    if (run >= least) return true
  }
  return false
}

/**
 * A door, a gate or a flap that is only there today closes nothing on the old page. Unless that has ground of its
 * own there she walks past it with the handheld, whatever it waits for. Whoever means that gives it no other way
 * to open.
 */
export function ajar({ w, land, poses }, tell) {
  const { filled } = w.plane
  const solid = ({ boxes }) => boxes.filter((b) => !b.ledge)
  for (const it of land.things) {
    if (!poses.has(it) || it.fresh || it.weight !== undefined || it.path) continue
    if ((it.when === undefined && !it.kind.use) || w.sideOf(it) !== 'now') continue
    for (const b of solid(poses.get(it))) {
      const other = [...poses].some(
        ([one, pose]) =>
          one !== it &&
          (w.sideOf(one) ?? 'now') !== 'now' &&
          solid(pose).some(
            (a) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top,
          ),
      )
      if (other) continue
      const rock = (x, y) => filled(Math.round(x), Math.round(y), Math.round(y) + 1)
      const [x, y] = [(b.left + b.right) / 2, (b.top + b.bottom) / 2]
      // Between walls it closes a shaft, between floor and roof a passage.
      const down =
        rock(b.left - 5, y) &&
        rock(b.right + 4, y) &&
        gapped(b.left, b.right, narrow, (u) => !filled(u, b.top - 8, b.bottom + 8, true))
      const along =
        rock(x, b.top - 5) &&
        rock(x, b.bottom + 4) &&
        gapped(b.top, b.bottom, low, (v) => {
          for (let u = b.left - 8; u < b.right + 8; u += step)
            if (filled(u, v, v + step, true)) return false
          return true
        })
      if (!down && !along) continue
      tell.thing(
        'today',
        false,
        it,
        'the thing ' +
          it.name +
          ' closes a way only today: the old page has nothing there, so she gets past it with the handheld',
      )
      break
    }
  }
}
