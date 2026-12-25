import { open } from './land.mjs'
import def from '../../src/lands/seam/index.js'

// The Seam played with keys. Columns and rows are those of the land; a row is that of a floor.
export const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
export const colOf = (x) => (x - def.at[0]) / 16
export const rowOf = (y) => (y - def.at[1]) / 16

/** The land with its line at a column, some of its signals on, and what it has kept. */
export function seam(col, row, { line = 96, on = [], kept = {}, ...more } = {}) {
  const world = open(
    { ...def, fresh: { ...def.fresh, at: line, ...kept } },
    { ...at(col, row), ...more },
  )
  const { w, h, land, run, thing } = world
  for (const name of on) w.set(land, name, true, true)
  const lineOf = () => colOf(land.state.line)
  const where = (it = h) => colOf(it.x).toFixed(1) + ',' + rowOf(it.y).toFixed(1)
  /** Walks, or swims, until her middle is at a column, and jumps over what is in her way. */
  function go(goal, { keys = '', most = 200 } = {}) {
    const x = def.at[0] + goal * 16
    const way = x > h.x ? 'right' : 'left'
    const there = () => (way === 'right' ? h.x >= x : h.x <= x)
    for (let n = 0, last = NaN; n < most && !there(); n++) {
      const stuck = Math.abs(h.x - last) < 1
      last = h.x
      run([way, keys, stuck && 'jump'].filter(Boolean).join('+'), stuck ? 26 : 6, there)
    }
    run('', 1)
    return there()
  }
  /** Presses E on one certain thing. False if something else would answer. */
  function use(name) {
    run('', 3)
    const target = w.target(h)
    if (target?.it.name !== name) return false
    run('use', 1)
    return true
  }
  /** Winds the line to a column at the crank she stands at. */
  function crank(name, goal) {
    if (!use(name)) return false
    const way = goal > lineOf() ? 'right' : 'left'
    const there = () => (way === 'right' ? lineOf() >= goal : lineOf() <= goal)
    run(way, 3000, there)
    run('', 60)
    for (let n = 0; n < 8 && lineOf() !== goal; n++) {
      run(goal > lineOf() ? 'right' : 'left', 3)
      run('', 60)
    }
    run('jump', 1)
    run('', 70)
    return lineOf() === goal
  }
  /** Takes the pull and walks the line to a column. */
  function lead(goal) {
    if (!go(lineOf()) && Math.abs(colOf(h.x) - lineOf()) > 1) return false
    if (!use('pull')) return false
    const way = goal > lineOf() ? 'right' : 'left'
    const there = () => (way === 'right' ? lineOf() >= goal : lineOf() <= goal)
    for (let last = NaN; last !== lineOf() && !there();) {
      last = lineOf()
      run(way, 15, there)
    }
    run('jump', 1)
    run('', 90)
    return lineOf() === goal
  }
  /** The same land in a new game that has been saved here. */
  const again = (toCol = col, toRow = row, other = {}) =>
    seam(toCol, toRow, {
      line,
      ...more,
      kept: JSON.parse(JSON.stringify(land.kept)),
      found: [...w.found].filter((name) => !name.startsWith('gear:')),
      ...other,
      on: [],
    })
  return { ...world, lineOf, where, go, use, crank, lead, again }
}

/** The same with her in the water: a land sets her down on the ground, and that may be far below. */
export function afloat(col, row, options) {
  const world = seam(col, row, options)
  Object.assign(world.h, at(col, row), { vx: 0, vy: 0, ground: null })
  return world
}
