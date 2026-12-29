// The index and Studio use the same one-based numbers for interior
// control points. The renderer takes the original district arguments.
function literalEnd(site) {
  return site.reach?.left ?? (site.town?.start || site.journey?.start || undefined)
}

export function districtProfile(site, reach = false) {
  if (reach) return site.reach?.profile
  // Reaches and hall foundations are appended by the district constructor.
  // Send back only the literal road, including its fixed eastern endpoint.
  const end = literalEnd(site)
  if (end !== undefined) return site.profile.filter(([x]) => x <= end)
  return site.profile ?? site.heights?.slice(1, -1)
}

export function controlPoints(site) {
  if (site.profile) return [[0, site.floor.surface(site.left)], ...site.profile]
  return site.heights?.map((y, i) => [160 * i, y])
}

export function terrainProfile(site) {
  const points = controlPoints(site)
  if (!points || points.length < 3) return
  // Knots cover the full playable contour for picking and camera bounds.
  // Only the interior points of the source road have editable indices.
  const end = site.profile ? districtProfile(site).length : points.length - 1
  // A station can flatten the constructed surface. Preserve source
  // values for edits and undo alongside the measured floor.
  const adjusted = []
  if (site.profile) {
    for (let i = 1; i < points.length - 1; i++) {
      const [x, y] = points[i]
      const floor = Math.round(site.floor.surface(site.left + x) * 100) / 100
      if (floor !== y) adjusted.push([i, floor])
    }
  }
  return {
    origin: site.left,
    profile: points.slice(1, end).map(([, y]) => y),
    ...(site.profile && { knots: points }),
    ...(adjusted.length && { adjusted }),
  }
}

export function heightAt(site, x, y) {
  const points = controlPoints(site)
  if (!points || points.length < 3) return
  const east = literalEnd(site)
  if (east !== undefined && x >= site.left + east) return
  const end = site.profile ? districtProfile(site).length : points.length - 1
  if (end < 2) return
  return nearestHeight(site, points, 1, end, x, y)
}

// A reach has independent fixed endpoints. Keep the same indices as
// the district's full contour, including the shared seam.
export function terrainPick(site, x, y) {
  const reach = site.reach
  if (!reach || x < site.left + reach.left) return heightAt(site, x, y)
  const start = districtProfile(site).length
  const end = start + reach.profile.length
  const points = controlPoints(site)
  if (x <= site.left + reach.left || x >= site.left + points[end][0] || end <= start + 1) return
  return nearestHeight(site, points, start + 1, end, x, y)
}

function nearestHeight(site, points, first, end, x, y) {
  const distance = (i) => Math.abs(site.left + points[i][0] - x)
  let index = first
  for (let i = first + 1; i < end; i++) if (distance(i) < distance(index)) index = i
  const delta = y === undefined ? 0 : y - site.floor.surface(x)
  return { heights: [[index, Math.round(points[index][1] + delta) || 0]] }
}
