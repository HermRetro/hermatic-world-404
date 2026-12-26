import assert from 'node:assert/strict'
import { open } from './land.mjs'

const [left, top] = [-8400, -316]
export const place = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })
export const colOf = (x) => (x - left) / 16
export const rowOf = (y) => (y - top) / 16

/** She stands on the floor of a row, the land has settled, and the sky is as asked. */
export function stand(col, row, { sky = 'clear', hour = null, ...more } = {}) {
  const world = open('marsh', { ...place(col, row), ...more })
  const { h, w, run } = world
  w.sky.setWeather(sky, 9999)
  if (hour !== null) w.sky.setHour(hour)
  run('', 20)
  Object.assign(h, place(col, row), { vx: 0, vy: 0 })
  run('', 460)
  world.where = () => `${colOf(h.x).toFixed(1)}, ${rowOf(h.y).toFixed(1)}`
  world.dry = () => !h.swimming && !!h.ground && rowOf(h.y) < 30
  return world
}

/** From where she stands to the pad or the stump of one of them, by jumps, and E as soon as he is in reach. */
export function hopTo(world, name) {
  const { h, w, run, thing, land } = world
  const colOf = (x) => (x - land.def.at[0]) / 16
  const to = thing(name)
  const near = () => w.target(h)?.it === to
  for (let n = 0; n < 8 && !near(); n++) {
    const way = to.x < h.x ? 'left' : 'right'
    const edges = way === 'left' ? [312.3, 306.3] : [301.2, 308.2]
    const past = (col) => (way === 'left' ? colOf(h.x) < col : colOf(h.x) > col)
    const edge = edges.find((col) => !past(col))
    if (edge !== undefined) run(way, 60, () => past(edge) || near())
    if (!near()) run(way + '+jump', 90, () => near() || (!!h.ground && h.vy >= 0))
  }
  assert.ok(near(), `at ${name}, she is at ${h.x}, ${h.y}`)
  run('use', 1)
}
