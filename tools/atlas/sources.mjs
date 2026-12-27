import { parseAst } from 'vite'

const value = (node) => (node?.type === 'Literal' ? node.value : undefined)
const field = (object, name) =>
  object?.properties?.find((p) => p.type === 'Property' && !p.computed && p.key.name === name)?.value
const integer = (node) => Number.isSafeInteger(value(node)) && /^\d+$/.test(node.raw)
const coordinates = (nodes) =>
  nodes?.length >= 2 && integer(nodes[0]) && integer(nodes[1])
    ? [value(nodes[0]), value(nodes[1])]
    : undefined

// Read JavaScript structure so a matching comment, text or example can never
// serve as an editable location. Never evaluate user-supplied code.
function scan(node, visit, top = true) {
  if (!node?.type) return
  visit(node, top)
  const direct = top && !/Function|Class/.test(node.type)
  for (const child of Object.values(node)) {
    if (Array.isArray(child)) for (const part of child) scan(part, visit, direct)
    else if (child?.type) scan(child, visit, direct)
  }
}

const importsAt = (node) =>
  node.type === 'ImportDeclaration' &&
  node.source.value.endsWith('/kit/place.js') &&
  node.specifiers.some((s) => s.local.name === 'at' && s.imported?.name === 'at')

// A single authored call such as at(12, 9, lamp({id:'lamp'})). Every other
// case still has a useful source jump but needs an ordinary source edit.
function explicitName(node) {
  const args = node.type === 'CallExpression' ? node.arguments : [node]
  const ids = args.map((arg) => value(field(arg, 'id'))).filter((id) => typeof id === 'string')
  if (ids.length === 1) return ids[0]
}

export function sources({ def, files }) {
  const root = 'src/lands/' + def.id + '/'
  const anchors = new Map()
  const calls = new Map()
  const owners = new Map()
  const literals = new Map()
  const cells = new Map()
  const repeats = new Set()
  const seen = new Set()
  for (const room of def.rooms) {
    if (seen.has(room.map)) repeats.add(room.map)
    seen.add(room.map)
  }
  const add = (index, key, value) => index.set(key, index.has(key) ? null : value)
  for (const spec of (def.things ?? []).flat(Infinity))
    if (spec.square) add(owners, String(spec.square), spec.id)
  for (const file of files) {
    const { name, code } = file
    if (!/\b(?:at\s*\(|(?:at|id|map|name)\s*:)/.test(code)) continue
    const path = root + name
    const sourceAt = (start) => path + ':' + code.slice(0, start).split('\n').length
    const tree = parseAst(code)
    const placed = tree.body.some(importsAt)
    scan(tree, (node, top) => {
      if (placed && node.type === 'CallExpression' && node.callee.name === 'at') {
        const square = coordinates(node.arguments)
        if (!square) return
        const [col, row, part] = node.arguments
        const id = top && node.arguments.length === 3 && explicitName(part)
        const kind = part?.callee?.name ?? part?.callee?.property?.name
        const placement =
          id && id === owners.get(String(square))
            ? { file, col: col.start, row: row.start, id, square }
            : undefined
        add(calls, String(square), { source: sourceAt(node.start), kind, placement })
      }
      if (node.type !== 'ObjectExpression') return
      const id = field(node, 'id')
      if (typeof value(id) === 'string') add(anchors, value(id), sourceAt(id.start))
      const at = field(node, 'at')
      const cell = coordinates(at?.elements)
      const title = field(node, 'name')
      if (/room/.test(name)) {
        if (cell) add(anchors, 'room/' + cell, sourceAt(at.start))
        if (typeof value(title) === 'string') add(anchors, 'name/' + value(title), sourceAt(title.start))
      }
      const map = field(node, 'map')
      if (!top || map?.type !== 'TemplateLiteral' || map.expressions.length) return
      const offset = map.start + 1
      const text = code.slice(offset, map.end - 1)
      if (!text.startsWith('\n') || !/\n *$/.test(text)) return
      const literal = { file, offset, source: sourceAt(offset + 1) }
      add(literals, text, literal)
      if (cell) add(cells, String(cell), { literal, map: text })
    })
  }
  function room(plan) {
    const { map, at, name } = plan.room
    const cell = cells.get(String(at))
    const literal =
      cell && cell.map === map ? cell.literal : repeats.has(map) ? undefined : literals.get(map)
    const source =
      literal?.source ?? anchors.get('name/' + name) ?? anchors.get('room/' + at) ?? root + 'index.js'
    return { source, literal }
  }
  return {
    room,
    thing(it) {
      const byId = anchors.get(it.name)
      const at = it.square && calls.get(String(it.square))
      const source =
        at?.source ?? byId ?? (it.room && room({ room: it.room }).source) ?? root + 'index.js'
      return {
        source,
        definition: byId !== source ? byId : undefined,
        placement:
          at?.placement?.id === it.name && it.x === it.homeX && it.y === it.homeY
            ? at.placement
            : undefined,
        kind:
          at?.kind ?? (it.kind.use ? 'use' : it.kind.light ? 'light' : it.kind.box ? 'solid' : 'prop'),
      }
    },
  }
}
