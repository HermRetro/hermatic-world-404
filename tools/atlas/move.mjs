import { wide, tall } from '../../src/lands/kit/tiles.js'
import { open } from '../lands/world.mjs'
import { landEdit } from './land.mjs'
import { variant } from './variant.mjs'

// Accept a relative tile offset, never a source location or a replacement
// expression. The original and the destination must fit in the same picture.
export function moveObject(host, area, item, patch) {
  const { ProjectError } = host
  if (!item.placement) throw new ProjectError('No unique editable placement. Use the source location.')
  const { by } = patch
  if (
    Object.keys(patch).length !== 1 ||
    !Array.isArray(by) ||
    by.length !== 2 ||
    !by.every(Number.isSafeInteger) ||
    !by.some(Boolean)
  )
    throw new ProjectError('Expected {by:[dx,dy]} in whole tiles')
  const { file, col, row, id, square: from, view } = item.placement
  const x = (from[0] % wide) + by[0],
    y = (from[1] % tall) + by[1]
  if (x < 0 || y < 0 || x >= wide || y >= tall) throw new ProjectError('Stay in this 40×20 screen')
  const sign = view.plan.map[view.dy + y][view.dx + x]
  const to = [from[0] + by[0], from[1] + by[1]]
  if (
    !['.', ':'].includes(sign) ||
    area.def.things.flat(Infinity).some((p) => String(p.square) === String(to))
  )
    throw new ProjectError('Choose an empty tile without a marker or another placement')
  const draft = { group: area.id, move: { id, from, to } }
  const def = variant(area.def, draft)
  const moved = open(def).land.things.find((p) => p.id === item.id)
  const { left, top, right, bottom } = view.bounds
  if (
    !moved ||
    !(moved.x >= left && moved.x < right && moved.y >= top && moved.y < bottom) ||
    (moved.x === item.thing.x && moved.y === item.thing.y)
  )
    throw new ProjectError('The game did not place this object at a new position in this view')
  let code = file.code
  for (const i of [1, 0]) {
    const start = i === 1 ? row : col
    const end = start + String(from[i]).length
    if (code.slice(start, end) !== String(from[i]))
      throw new ProjectError('Placement changed. Preview again.', 'CONFLICT')
    code = code.slice(0, start) + to[i] + code.slice(end)
  }
  return {
    ...landEdit(host, area, file, code, def, draft),
    view,
    reverse: { patch: { by: by.map((n) => -n || 0) }, before: from, after: to },
  }
}
