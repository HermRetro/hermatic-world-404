import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseAst } from 'vite'
import { profiles } from './walk-source.mjs'

const routeSource = 'src/explore/routes.js'

// A road may be assembled from the original route, a second file of
// relative points, then generated building foundations. Only literal
// unambiguous values from the first two sources can be written.
function fields(node) {
  const values = new Map()
  if (node?.type !== 'ObjectExpression') return values
  for (const prop of node.properties) {
    if (prop.type !== 'Property' || prop.computed) return new Map()
    const name = prop.key.name ?? prop.key.value
    values.set(name, values.has(name) ? undefined : prop.value)
  }
  return values
}

export function reachProfiles(code) {
  const result = new Map()
  const exported = parseAst(code).body.find((n) => n.type === 'ExportDefaultDeclaration')
  const integer = (node) => node && /^-?\d+$/.test(code.slice(node.start, node.end))
  for (const [id, data] of fields(exported?.declaration)) {
    const row = fields(data).get('profile')
    if (
      row?.type === 'ArrayExpression' &&
      row.elements.length &&
      row.elements.every(
        (p) => p?.type === 'ArrayExpression' && p.elements.length === 2 && p.elements.every(integer),
      )
    )
      result.set(id, row)
  }
  return result
}

// Some roads go directly from literal terrain into a town.
const assembled = (site) => site.reach || site.hall || site.town?.extra

export function surveyParts({ files }, code, sites, cache = new Map()) {
  const sources = new Map()
  if (![...sites.values()].some(assembled)) return () => undefined
  const main = profiles(code)
  // Reparse just the changed file. Keep the IDs and digest. Release the AST.
  for (const { source, code: text, revision, table } of files) {
    if (cache.get(source)?.revision !== revision)
      cache.set(source, { revision, ids: [...reachProfiles(text).keys()] })
    for (const id of cache.get(source).ids) {
      const profile = sites.get(id)?.reach?.profile
      const active = profile && profile === table?.[id]?.profile
      sources.set(id, active && !sources.has(id) ? source : undefined)
    }
  }
  return (site) => {
    if (!assembled(site)) return
    const base = main.get(site.id)?.elements.length
    if (!base) return { base: 0, end: 0 }
    if (
      site.reach &&
      (site.reach.left !== site.profile[base - 1]?.[0] || site.reach.y !== site.profile[base - 1]?.[1])
    )
      return { base: 0, end: 0 }
    const end = base + (site.reach?.profile.length ?? 0)
    return { base, end, source: site.reach && sources.get(site.id) }
  }
}

// The inspector, patch, and undo all use one-based indices and world y.
// A seam is the anchor for all subsequent local coordinates.
function partFor(parts, index) {
  if (!parts || index < parts.base) return { source: routeSource, offset: 0 }
  if (parts.base && index > parts.base && index < parts.end && parts.source)
    return { source: parts.source, offset: parts.base }
}

export function sourcePart({ root, ProjectError }, item, updates) {
  const { parts, knots, walk } = item
  let selected
  for (const n of updates.keys()) {
    const part = partFor(parts, n)
    if (!part)
      throw new ProjectError(
        'Point ' + n + ' is a seam, generated or source only. Choose an editable range from info.',
      )
    if (selected && part.source !== selected.source)
      throw new ProjectError('Edit one source at a time. Preview the road and extension separately.')
    selected = part
  }
  const { source, offset } = selected
  const path = join(root, source)
  const before = readFileSync(path, 'utf8')
  const row = (offset ? reachProfiles : profiles)(before).get(walk)
  const end = offset ? parts.end : parts?.base
  const points = knots?.slice(1 + offset, end === undefined ? undefined : 1 + end)
  const [left, top] = offset ? knots[offset] : [0, 0]
  const expected = points ?? item.profile
  if (!row || row.elements.length !== expected.length)
    throw new ProjectError('Only literal district profiles can be edited')
  const number = (node) => Number(before.slice(node.start, node.end))
  const targets = row.elements.map((node, i) => {
    const pair = node.elements
    const unchanged = points
      ? pair && number(pair[0]) + left === points[i][0] && number(pair[1]) + top === points[i][1]
      : !pair && number(node) === expected[i]
    if (!unchanged) throw new ProjectError('The walking profile has changed')
    return pair ? pair[1] : node
  })
  let after = before
  for (const [n, y] of [...updates].sort(([a], [b]) => b - a)) {
    const value = targets[n - offset - 1]
    after = after.slice(0, value.start) + (y - top) + after.slice(value.end)
  }
  if (before === after) throw new ProjectError('The profile is unchanged')
  parseAst(after)
  return { source: { path, before, after }, offset }
}
