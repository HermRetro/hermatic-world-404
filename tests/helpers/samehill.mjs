import assert from 'node:assert/strict'
import { open } from './land.mjs'
import { all, things as wanted } from '../../src/lands/samehill/puzzles/as-it-was.js'

// What the tests of Same Hill play with: she walks, uses things, goes under the hill and out again, by keys.
// There are 120 steps to a second.
export const [left, top] = [-12240, -316]
export const size = 16
export const colOf = (it) => (it.x - left) / size
export const rowOf = (it) => (it.y - top) / size

/** She stands in a hill as in a save: with the middle of her in `col`, on the floor `row`. */
export function hill(n, col, row, { found = [], kept = {}, ...more } = {}) {
  const place = { x: left + col * size + size / 2, y: top + row * size }
  const world = open('samehill', { ...place, found, ...more, kept: { hill: n, ...kept } })
  world.run('', 80)
  return world
}

/** The same game, saved and loaded: she stands where she likes, and everything else is as the save says. */
export function again({ w }, col, row) {
  const { kept } = JSON.parse(JSON.stringify(w.memories()))
  return hill(kept.samehill.hill, col, row, { found: [...w.found], kept: kept.samehill })
}

/** She walks to a column and jumps when something stops her. `to` may be a function, for what does not wait. */
export function go({ h, run }, to, { near = 0.4, ticks = 3000 } = {}) {
  const goal = () => (typeof to === 'function' ? to() : to)
  for (let n = 0; n < ticks; n += 6) {
    if (Math.abs(colOf(h) - goal()) < near) break
    const way = colOf(h) < goal() ? 'right' : 'left'
    const before = h.x
    run(way, 6)
    if (Math.abs(h.x - before) < 2) {
      run(way + '+jump', 50)
      n += 50
    }
  }
  run('', 20)
  run('', 120, () => h.ground)
  return Math.abs(colOf(h) - goal()) < near + 0.6
}

/** E on what is in reach, and what that was. */
export function use({ h, w, run }) {
  const one = w.target(h)
  run('use', 2)
  run('', 20)
  return one ? `${one.it.name}: ${one.label}` : null
}
export const seconds = (n) => Math.round(n * 120)

// ---- the way into the room under the hill and out of it

export function goInside(world) {
  go(world, 125.4)
  world.run('right+down', 1200, () => colOf(world.h) > 132.4)
  world.run('', 30)
  assert.ok(go(world, 136.2), 'not at the stove: ' + colOf(world.h))
}
export function goOutside(world) {
  go(world, 132.6)
  world.run('left+down', 1200, () => colOf(world.h) < 125.2)
  world.run('', 30)
}

export function hold({ w, run }, it) {
  w.gear.tools.carry.lift(it)
  run('', 4)
  assert.ok(w.carried === it)
}

export const right = ({ land }) => Object.keys(wanted).filter((name) => land.kept.right & wanted[name])

/** She carves the number, and somebody comes. Answers what became of it. */
export function carve(world, watch = () => {}) {
  const guest = world.thing('newcomer')
  assert.ok(go(world, 177))
  assert.equal(use(world), 'milestone: Carve')
  watch(world)
  world.run('', seconds(90), () => guest.phase === 'away')
  return world.land.kept.hill
}

/** The last hill with everything put right but what is named. */
export function nearly(missing = [], more = {}) {
  const bits = missing.reduce((sum, name) => sum & ~wanted[name], all)
  const world = hill(8, 160, 25, { ...more, kept: { right: bits, ...more.kept } })
  assert.deepEqual(right(world).sort(), right({ land: { kept: { right: bits } } }).sort())
  return world
}
