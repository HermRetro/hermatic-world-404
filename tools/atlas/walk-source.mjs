import { parseAst } from 'vite'

// Index the same literal calls used to edit the road. Formatting and comments
// can move station names and profiles several lines past the call itself.
function* definitions(code) {
  for (const statement of parseAst(code).body) {
    const expr = statement.expression ?? statement.declarations?.[0]?.init
    const call = expr?.callee?.name === 'gallerySteps' ? expr.arguments[0] : expr
    const name = call?.callee?.name
    if (name === 'road') {
      for (const district of call.arguments.slice(2))
        if (district.callee?.name === 'district') yield district
    } else if (name === 'walk' || name === 'quay' || name === 'ascent') yield call
  }
}

export function origins(code, source) {
  const lines = new Map()
  let line = 1,
    next = code.indexOf('\n')
  for (const call of definitions(code)) {
    const kind = call.callee.name === 'quay' ? 'walk' : call.callee.name
    const [first, second] = call.arguments
    const names = kind === 'walk' ? [first, second] : [kind === 'ascent' ? second : first]
    if (names.some((n) => n?.type !== 'Literal' || typeof n.value !== 'string')) continue
    const key = JSON.stringify([kind, ...names.map((n) => n.value)])
    while (next >= 0 && next < call.start) {
      line++
      next = code.indexOf('\n', next + 1)
    }
    lines.set(key, source + ':' + line)
  }
  return (...args) => lines.get(JSON.stringify(args)) ?? source
}

export function profiles(code) {
  const table = new Map()
  // Never overwrite a calculated coordinate, a spread or a shared constant.
  const integer = (node) => node && /^-?\d+$/.test(code.slice(node.start, node.end))
  const pair = (node) =>
    node?.type === 'ArrayExpression' && node.elements.length === 2 && node.elements.every(integer)
  for (const call of definitions(code)) {
    if (call.callee.name !== 'district') continue
    const [id, , profile] = call.arguments
    if (id?.type !== 'Literal' || typeof id.value !== 'string' || profile?.type !== 'ArrayExpression')
      continue
    const values = profile.elements
    if (values.length && (values.every(integer) || values.every(pair))) table.set(id.value, profile)
  }
  return table
}
