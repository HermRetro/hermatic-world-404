import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseAst } from 'vite'
import { previewPoint } from './walk-cameras.mjs'
import { profiles } from './walk-source.mjs'

// In a preview iframe the original route constructor still computes passes,
// contour slopes, decks, stops and the renderer's geometry. The shipping
// entry and an ordinary page never call into this plugin.
export const walkPreview = {
  name: 'walking-profile-preview',
  transform(code, id) {
    if (!id.endsWith('/src/explore/routes.js')) return
    for (const [site, node] of [...profiles(code)].reverse()) {
      const probe = 'globalThis.frameElement?.walkPreview'
      const original = code.slice(node.start, node.end)
      const value = '(' + probe + '?.[' + JSON.stringify(site) + ']??' + original + ')'
      code = code.slice(0, node.start) + value + code.slice(node.end)
    }
    return code
  },
}

// Profiles with varying spacing include the shared eastern endpoint in
// source. Only replace the height token of each interior point. Include
// distances in the undo guard so a shifted control point is never reused.
function bindings(code, profile, item, ProjectError) {
  const points = item.knots?.slice(1)
  const expected = points ?? item.profile
  if (!profile || profile.elements.length !== expected.length)
    throw new ProjectError('Only literal district profiles can be edited')
  const number = (node) => Number(code.slice(node.start, node.end))
  const targets = profile.elements.map((node, i) => {
    const pair = node.elements
    const unchanged = points
      ? pair && pair.every((v, j) => number(v) === points[i][j])
      : !pair && number(node) === expected[i]
    if (!unchanged) throw new ProjectError('The walking profile has changed')
    return pair ? pair[1] : node
  })
  return targets.slice(0, item.profile.length)
}

function sourceValues(item, heights, ProjectError) {
  if (!item.knots) {
    const all = [0, ...heights, 0]
    if (all.some((y, i) => i && Math.abs(y - all[i - 1]) > 120))
      throw new ProjectError('Keep neighboring height steps within 120 px')
    return heights
  }
  // Apply the same maximum average grade (120 per 160 px) to unequal spans.
  const points = item.knots.map(([x, y], i) => [x, heights[i - 1] ?? y])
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
  const path = join(root, 'src/explore/routes.js')
  const before = readFileSync(path, 'utf8')
  const targets = bindings(before, profiles(before).get(item.walk), item, ProjectError)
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
  const values = sourceValues(item, heights, ProjectError)
  let after = before
  for (const [n, y] of [...updates].sort(([a], [b]) => b - a)) {
    const value = targets[n - 1]
    after = after.slice(0, value.start) + y + after.slice(value.end)
  }
  if (before === after) throw new ProjectError('The profile is unchanged')
  parseAst(after)
  const prior = [...updates.keys()].map((n) => [n, item.profile[n - 1]])
  const guard = (profile) =>
    prior.map(([n]) => (item.knots ? [n, item.knots[n][0], profile[n - 1]] : [n, profile[n - 1]]))
  return {
    source: { path, before, after },
    view: previewPoint(item, updates),
    draft: { walk: { site: item.walk, heights: values } },
    onlyGroup: 'walk',
    retain: (frame) => !frame.walk || item.affected?.has(frame.walk) === false,
    reverse: { patch: { heights: prior }, before: guard(item.profile), after: guard(heights) },
  }
}
