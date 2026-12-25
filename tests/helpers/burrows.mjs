import assert from 'node:assert/strict'
import burrows from '../../src/lands/burrows/index.js'
import { open } from './land.mjs'

// What the tests of the puzzles 8 to 14 walk with, in squares of the land.
export const x = (col) => burrows.at[0] + 16 * col + 8
export const y = (floor) => burrows.at[1] + 16 * floor
export const at = (col, floor, more = {}) => open('burrows', { x: x(col), y: y(floor) - 2, ...more })
export const col = (h) => (h.x - burrows.at[0]) / 16
export const row = (h) => (h.y - burrows.at[1]) / 16
/** Runs to a column of the land and stands still there. */
export function walk({ h, run }, to, most = 900) {
  const goal = x(to)
  const way = goal > h.x ? 'right' : 'left'
  assert.ok(run(way, most, () => (way === 'right' ? h.x >= goal - 3 : h.x <= goal + 3)), 'to ' + to + ': ' + col(h) + ',' + row(h)) // prettier-ignore
  run('', 12)
}
/** One jump, held to the top, that goes to the side only as far as a column. */
export function hop({ h, run }, to) {
  const goal = x(to)
  const way = goal > h.x ? 'right' : 'left'
  run(way + '+jump', 86, () => (way === 'right' ? h.x >= goal - 6 : h.x <= goal + 6))
  run('jump', 40, () => h.vy > 0)
  run('', 60)
}
/** Loads the game as it was saved now, and sets her down there. */
export function reload(game, c, floor) {
  const saved = [...game.w.found]
  const { kept } = structuredClone(game.w.memories())
  game.w.restore(saved, kept)
  Object.assign(game.h, { x: x(c), y: y(floor) - 2, vx: 0, vy: 0, ground: null })
  game.run('', 30)
}
export const go = ({ h, run }, c, floor) => {
  Object.assign(h, { x: x(c), y: y(floor) - 2, vx: 0, vy: 0, ground: null })
  run('', 40)
}
