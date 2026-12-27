import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseAst } from 'vite'

function profiles(code) {
  const table = new Map()
  for (const statement of parseAst(code).body) {
    const road = statement.expression
    if (road?.callee?.name !== 'road') continue
    for (const district of road.arguments.slice(2)) {
      if (district.callee?.name !== 'district') continue
      const [id, , profile] = district.arguments
      if (id.type !== 'Literal' || typeof id.value !== 'string' || profile?.type !== 'ArrayExpression')
        continue
      const raw = code.slice(profile.start, profile.end)
      if (!/^\[[-\d,\s]+\]$/.test(raw)) continue
      table.set(id.value, profile)
    }
  }
  return table
}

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

export function changeWalk({ root, ProjectError }, item, patch) {
  if (
    !item.profile ||
    Object.keys(patch).length !== 1 ||
    !Array.isArray(patch.heights) ||
    !patch.heights.length
  )
    throw new ProjectError('Choose a district and pass heights:[[index,value],…] (indices 1–11)')
  const path = join(root, 'src/explore/routes.js')
  const before = readFileSync(path, 'utf8')
  const profile = profiles(before).get(item.walk)
  if (!profile || profile.elements.length !== item.profile.length)
    throw new ProjectError('Only literal district profiles can be edited')
  const heights = item.profile.slice()
  const updates = new Map()
  for (const pair of patch.heights) {
    if (!Array.isArray(pair) || pair.length !== 2 || !pair.every(Number.isSafeInteger))
      throw new ProjectError('Use a pair of integers for each height')
    const [n, y] = pair
    if (n < 1 || n > heights.length || Math.abs(y) > 220 || updates.has(n))
      throw new ProjectError('Use each interior index once and heights within ±220')
    updates.set(n, y)
    heights[n - 1] = y
  }
  const all = [0, ...heights, 0]
  if (all.some((y, i) => i && Math.abs(y - all[i - 1]) > 120))
    throw new ProjectError('Keep neighboring height steps within 120 px')
  let after = before
  for (const [n, y] of [...updates].sort(([a], [b]) => b - a)) {
    const value = profile.elements[n - 1]
    const raw = value && before.slice(value.start, value.end)
    if (!raw || !/^[-]?\d+$/.test(raw) || Number(raw) !== item.profile[n - 1])
      throw new ProjectError('The walking profile has changed')
    after = after.slice(0, value.start) + y + after.slice(value.end)
  }
  if (before === after) throw new ProjectError('The profile is unchanged')
  parseAst(after)
  const affected = (profile) => [...updates.keys()].map((n) => [n, profile[n - 1]])
  const prior = affected(item.profile)
  return {
    source: { path, before, after },
    draft: { walk: { site: item.walk, heights } },
    onlyGroup: 'walk',
    retain: (frame) => !frame.walk || item.affected?.has(frame.walk) === false,
    reverse: { patch: { heights: prior }, before: prior, after: affected(heights) },
  }
}
