import { open } from './land.mjs'
import { look } from './look.js'
import { lands } from '../../src/stream/rules.js'

// Bare rooms for measuring her: `draw(col, row)` says which sign a square is, the outermost ones are walls.
const [left, top] = [16000, 6404]
let made = 0

/**
 * She stands in square `col` on a floor whose first solid row is `floor`. `back()` sets her there again,
 * `x` and `y` give the world's pixels for a column and the top of a row, `up()` how far her feet are above
 * the floor. A `load` lies on her head from the beginning.
 */
export function lane(
  draw,
  { col = 20, floor = 20, cols = 80, rows = 40, load = null, things = [], ...more } = {},
) {
  const wall = (c, r) => !c || !r || c === cols - 1 || r === rows - 1
  const row = (r) => Array.from({ length: cols }, (_, c) => (wall(c, r) ? '=' : draw(c, r))).join('')
  const map = Array.from({ length: rows }, (_, r) => row(r)).join('\n')
  const def = { id: 'lane-' + made++, at: [left, top], look, rooms: [{ at: [0, 0], map }], things }
  const x = (c) => left + c * 16
  const y = (r) => top + r * 16
  const game = open(def, { x: x(col) + 8, y: y(floor) - 4, ...more })
  const { g, w, h, land, run } = game
  run('', 10)
  if (load) {
    const it = w.add(land, { ...load, x: h.x, y: h.y })
    run('')
    w.gear.tools.carry.lift(it)
    run('', 10)
  }
  function back() {
    Object.assign(h, { buffer: 0, coyote: 0, downFor: 0, dir: 1, ground: null })
    Object.assign(h, { low: false, swimming: false, flung: false, aloft: false })
    lands().visit(g, { land: land.id, x: x(col) + 8, y: y(floor) - 4 })
    run('', 6)
  }
  return { ...game, back, x, y, up: (from = floor) => y(from) - h.y }
}
