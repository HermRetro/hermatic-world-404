import sky from './sky.js'
import peaks from './peaks.js'
import road from './road.js'
import coast from './coast.js'
import hollows from './hollows.js'
import works from './works.js'
import depths from './depths.js'

const reaches = { ...sky, ...peaks, ...road, ...coast, ...hollows, ...works, ...depths }

// Keep the west bank (and every existing checkpoint) in the original
// coordinates. Both ends of the new reach meet the old eastern elevation.
export function extend(id, profile, spans) {
  const reach = reaches[id]
  if (!reach) return
  const [left, y] = profile.at(-1)
  for (const [x, v] of reach.profile) profile.push([left + x, y + v])
  for (const [a, b] of reach.spans ?? []) spans.push([left + a, left + b])
  return { ...reach, left, y }
}

export function highPaths(site, branch) {
  const r = site.reach
  if (!r) return
  const stairs = (steps) => steps?.map(([a, b, d]) => [a + r.left, b + r.left, d]) ?? null
  for (const [name, points, west, east] of r.walks ?? []) {
    const deck = branch(
      site,
      name,
      points.map(([x, y]) => [x + site.left + r.left, y + r.y]),
      site.floor,
      stairs(west),
      stairs(east),
      false,
    )
    deck.reach = true
  }
}
