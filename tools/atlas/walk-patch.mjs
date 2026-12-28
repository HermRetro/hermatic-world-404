import { reachFile } from './walk-imports.mjs'
import { reachProfiles, sourcePart } from './walk-parts.mjs'
import { previewPoint } from './walk-cameras.mjs'
import { profiles } from './walk-source.mjs'

// In a preview iframe the original route constructor still computes passes,
// contour slopes, decks, stops and the renderer's geometry. The shipping
// entry and an ordinary page never call into this plugin.
export const walkPreview = {
  name: 'walking-profile-preview',
  transform(code, id) {
    const leaf = /\/src\/explore\/reaches\/([^/]+)$/.exec(id)
    const reach = leaf && reachFile(leaf[1])
    if (!reach && !id.endsWith('/src/explore/routes.js')) return
    const rows = reach ? reachProfiles(code) : profiles(code)
    for (const [site, node] of [...rows].reverse()) {
      const key = reach ? 'reach/' + site : site
      const probe = 'globalThis.frameElement?.walkPreview'
      const original = code.slice(node.start, node.end)
      // The constructor appends terrain. Keep the Studio draft pristine
      // when another revision renders this same district.
      const value = '(' + probe + '?.[' + JSON.stringify(key) + ']?.slice()??' + original + ')'
      code = code.slice(0, node.start) + value + code.slice(node.end)
    }
    return code
  },
}

function sourceValues(item, heights, ProjectError) {
  if (!item.knots) {
    const all = [0, ...heights, 0]
    if (all.some((y, i) => i && Math.abs(y - all[i - 1]) > 120))
      throw new ProjectError('Keep neighboring height steps within 120 px')
    return heights
  }
  // Apply the same maximum average grade (120 per 160 px) to unequal spans.
  // Verify the assembled contour before converting back to the author's units.
  const points = item.knots.slice(0, heights.length + 2).map(([x, y], i) => [x, heights[i - 1] ?? y])
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i]
    const [left, prior] = points[i - 1]
    const rise = y - prior
    const original = item.knots[i][1] - item.knots[i - 1][1]
    const limit = (x - left) * 0.75
    // Hand-authored steep spans may move together. Preserve their signed
    // grade so the inverse edit obeys exactly the same rules as the draft.
    if (Math.abs(original) > limit && rise !== original)
      throw new ProjectError('Move both ends of the steep span together at ' + left + '–' + x)
    if (Math.abs(original) <= limit && Math.abs(rise) > limit)
      throw new ProjectError('Keep the grade between control points within 3:4')
  }
  return points.slice(1)
}

export function changeWalk({ root, ProjectError }, item, patch) {
  if (
    !item.profile ||
    Object.keys(patch).length !== 1 ||
    !Array.isArray(patch.heights) ||
    !patch.heights.length
  )
    throw new ProjectError('Choose a district and pass heights:[[index,value],…] using its info profile')
  // Index both sources in the same coordinates as the collision contour.
  if (item.parts) item = { ...item, profile: item.knots.slice(1, -1).map(([, y]) => y) }
  const heights = item.profile.slice()
  const updates = new Map()
  for (const pair of patch.heights) {
    if (!Array.isArray(pair) || pair.length !== 2 || !pair.every(Number.isSafeInteger))
      throw new ProjectError('Use a pair of integers for each height')
    const [n, y] = pair
    if (n < 1 || n > heights.length || updates.has(n))
      throw new ProjectError('Use each interior index from 1 to ' + heights.length + ' once')
    if (!item.knots && Math.abs(y) > 220) throw new ProjectError('Use heights within ±220')
    updates.set(n, y)
    heights[n - 1] = y
  }
  const { source, offset } = sourcePart({ root, ProjectError }, item, updates)
  let values = sourceValues(item, heights, ProjectError)
  if (offset) {
    const [x, y] = item.knots[offset]
    values = values.slice(offset, item.parts.end).map(([u, v]) => [u - x, v - y])
  } else if (item.parts) values = values.slice(0, item.parts.base)
  const prior = [...updates.keys()].map((n) => [n, item.profile[n - 1]])
  const guard = (profile) =>
    prior.map(([n]) => (item.knots ? [n, item.knots[n][0], profile[n - 1]] : [n, profile[n - 1]]))
  return {
    source,
    view: previewPoint(item, updates),
    draft: { walk: { site: item.walk, heights: values, ...(offset && { reach: true }) } },
    onlyGroup: 'walk',
    retain: (frame) => !frame.walk || item.affected?.has(frame.walk) === false,
    reverse: { patch: { heights: prior }, before: guard(item.profile), after: guard(heights) },
  }
}
