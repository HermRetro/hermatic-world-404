// The index and Studio use the same one-based numbers for interior
// control points. The renderer takes the original district arguments.
export function districtProfile(site) {
  return site.profile ?? site.heights?.slice(1, -1)
}

export function controlPoints(site) {
  if (site.profile) return [[0, site.floor.surface(site.left)], ...site.profile]
  return site.heights?.map((y, i) => [160 * i, y])
}

export function terrainProfile(site) {
  const points = controlPoints(site)
  if (!points || points.length < 3) return
  return {
    origin: site.left,
    profile: points.slice(1, -1).map(([, y]) => y),
    ...(site.profile && { knots: points }),
  }
}

export function heightAt(site, x, y) {
  const points = controlPoints(site)
  if (!points || points.length < 3) return
  const distance = (i) => Math.abs(site.left + points[i][0] - x)
  let index = 1
  for (let i = 2; i < points.length - 1; i++) if (distance(i) < distance(index)) index = i
  const delta = y === undefined ? 0 : y - site.floor.surface(x)
  return { heights: [[index, Math.round(points[index][1] + delta) || 0]] }
}
