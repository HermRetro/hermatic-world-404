import assert from 'node:assert/strict'
import { open } from './land.mjs'

const [left, top] = [9680, -1180]
export const place = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })
export const columnOf = ({ x }) => (x - left) / 16
export const rowOf = ({ y }) => Math.round((y - top) / 16)
export const at = (it) => `${columnOf(it).toFixed(1)},${rowOf(it)}`

/** She stands on a floor of the land; `hay` is the goat out of the way. */
export function stand(col, row, { found = [], hay = true, ...more } = {}) {
  const world = open('edge', { ...place(col, row), found: hay ? ['on:edge/hay', ...found] : found, ...more })
  const { h, run, w } = world
  run('', 5)
  Object.assign(h, place(col, row), { vx: 0, vy: 0 })
  run('', 5)
  const to = (col, keys = '') => {
    const { x } = place(col - 0.5, 0)
    const way = x > h.x ? 1 : -1
    return run((way > 0 ? 'right' : 'left') + keys, 600, () => (h.x - x) * way >= 0)
  }
  /** The same over whatever stands in her way. */
  const over = (col) => {
    for (let n = 0; n < 12 && Math.abs(columnOf(h) - col) > 0.4; n++) {
      run((columnOf(h) < col ? 'right' : 'left') + '+jump', 90, () => Math.abs(columnOf(h) - col) < 0.3)
      run('', 40)
    }
  }
  /** Jumps from board to board in a chimney. */
  const hop = (col) => {
    to(col, '+jump')
    run('jump', 20)
    run('', 60)
  }
  const wait = (it, ...modes) =>
    assert.ok(
      run('', 1800, () => modes.includes(it.mode)),
      `${it.name} ${it.mode}`,
    )
  return { ...world, to, over, hop, wait, holds: (it) => w.carried === it }
}

/** Up the chimney from the road, with or without something on her head. */
function climb({ to, hop, run, h }) {
  to(70)
  run('', 10)
  for (const col of [73, 70.6, 73, 70.6, 73, 70.6]) hop(col)
  assert.equal(rowOf(h), 22, 'she is at ' + at(h))
}

/** The whole way of the guest room, up to where she stands in it. */
export function visit(world, stone) {
  const { h, w, run, to, wait, thing, holds } = world
  const slab = thing('guest')
  to(columnOf(stone) - 0.6)
  run('use', 1)
  assert.ok(holds(stone), `she is at ${at(h)}, the stone at ${at(stone)}`)
  climb(world)
  to(70)
  run('left', 2)
  run('', 10)
  run('use', 1)
  wait(slab, 'lies')
  assert.ok(w.rests(stone.under, slab), 'the stone came down on it: ' + at(stone))
  // Down the chimney again, the stone off the slab, the bell, and up onto it.
  for (let n = 0; n < 12 && rowOf(h) < 34; n++) {
    run('down', 3)
    run('', 50)
    if (n % 2) to(rowOf(h) % 4 ? 70.5 : 72.5)
  }
  return slab
}

// The general explorer cannot plan a throw, a climb down and the timed jump back on.
// Prove the connection with an empty coat before asking it to continue from the room.
export function guestFromRoad() {
  const world = stand(1, 34, {hay: false})
  const {to, run, h, w, thing, over, wait} = world
  assert.ok(to(59))
  run('', 15)
  const stone = thing('stone-horn')
  const slab = visit(world, stone)
  if (Math.abs(columnOf(h) - columnOf(stone)) > 1.2)
    to(columnOf(stone) + (h.x < stone.x ? -1 : 1))
  run('use', 1)
  assert.equal(w.carried?.name, 'stone-horn')
  to(columnOf(slab) + 5)
  run('', 10)
  run('use', 1)
  assert.ok(!w.carried && !w.rests(stone.under, slab))
  over(58.5)
  assert.equal(w.target(h)?.it.name, 'horn-bell')
  run('use', 2)
  over(columnOf(slab) - 2)
  wait(slab, 'home')
  run('', 30)
  assert.equal(rowOf(h), 22)
  assert.ok(w.found.has('edge/candle'))
  // The explorer begins on fixed ground. Step off the moving floor onto
  // the stone sill before recording the end of this trip.
  assert.ok(to(67.1))
  run('', 20)
  assert.equal(rowOf(h), 22)
  assert.ok(h.ground && !w.rests(h.ground, slab))
  return [h.x, h.y]
}
