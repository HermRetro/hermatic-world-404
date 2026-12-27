import { landEdit } from './land.mjs'
import { variant } from './variant.mjs'
import { wide, tall, sheetOf } from '../../src/lands/kit/tiles.js'

const signs = '.:,?#=%&@+-_~|!$;^*/[]'
const terrain = (text) =>
  typeof text === 'string' && text.length && [...text].every((c) => signs.includes(c))

// Only change terrain inside a known, unique, verbatim room literal. No code,
// escapes, entity letters, or file paths come from the caller.
export function changeTiles(host, area, item, patch) {
  const { ProjectError } = host
  const { plan, literal, dx, dy } = item
  if (!literal || !plan)
    throw new ProjectError(
      'Use a room with a literal grid. For other objects edit the indicated source.',
    )
  if (Object.keys(patch).length !== 1 || !Array.isArray(patch.tiles) || !patch.tiles.length)
    throw new ProjectError('Expected {tiles:[[column,row,"signs"],...]} in this view')
  const { file, offset } = literal
  const original = plan.room.map
  if (file.code.slice(offset, offset + original.length) !== original)
    throw new ProjectError('Grid source changed')
  const lines = original.split('\n')
  const undo = []
  const cells = new Map()
  for (const row of patch.tiles) {
    if (!Array.isArray(row) || row.length !== 3) throw new ProjectError('Expected [column,row,"signs"]')
    const [x, y, text] = row
    if (
      !Number.isInteger(x) ||
      !Number.isInteger(y) ||
      !terrain(text) ||
      x < 0 ||
      x + text.length > wide ||
      y < 0 ||
      y >= tall
    )
      throw new ProjectError('Use columns 0–39, rows 0–19 and terrain ' + signs)
    const n = dy + y + 1
    const line = lines[n]
    const start = line.search(/\S/) + dx + x
    const old = line.slice(start, start + text.length)
    if (old.length !== text.length || !terrain(old))
      throw new ProjectError('Cannot replace a marker or escape')
    undo.push([x, y, old])
    for (let i = 0; i < text.length; i++) {
      const cell = y * wide + x + i
      cells.set(cell, [cells.get(cell)?.[0] ?? old[i], text[i]])
    }
    lines[n] = line.slice(0, start) + text + line.slice(start + text.length)
  }
  const map = lines.join('\n')
  if (original === map) throw new ProjectError('Grid already matches')
  const draft = { group: area.id, index: plan.order, map }
  const def = variant(area.def, draft)
  sheetOf(def.rooms, area.id)
  const code = file.code.slice(0, offset) + map + file.code.slice(offset + original.length)
  // Invert overlapping strokes in reverse order, but compare the original
  // and final terrain only once per cell. Other areas remain independent.
  const order = [...cells.keys()].sort((a, b) => a - b)
  const state = (side) => order.map((i) => [i, cells.get(i)[side]])
  return {
    ...landEdit(host, area, file, code, def, draft),
    reverse: { patch: { tiles: undo.reverse() }, before: state(0), after: state(1) },
  }
}
