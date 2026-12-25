import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/still/index.js'
import { people } from '../../src/lands/still/texts.js'

// Puzzles 1 to 6 of the design, played with keys. Columns and rows of the land; a row is that of a floor.
const X = (col) => def.at[0] + 16 * col
const Y = (row) => def.at[1] + 16 * row
const start = (col, row, t, more = {}) => {
  const { kept, ...rest } = more
  return open('still', { x: X(col), y: Y(row), kept: { t, ...kept }, ...rest })
}
const colOf = (x) => (x - def.at[0]) / 16
const rowOf = (y) => (y - def.at[1]) / 16
const where = ({ h, land }) =>
  `${colOf(h.x).toFixed(2)},${rowOf(h.y).toFixed(2)} at ${land.kept.t.toFixed(2)}`
/** Sits until T is so low. */
const sitTo = (world, t, most = 6000) => {
  world.run('', 40)
  return world.run('down', most, () => world.land.kept.t <= t)
}
/** Goes to a column. */
const goTo = ({ h, run }, col, most = 600) => {
  const way = colOf(h.x) < col ? 'right' : 'left'
  return run(way, most, () => (way === 'right' ? colOf(h.x) >= col : colOf(h.x) <= col))
}
/** Goes to and fro until T has come so far. */
const pace = ({ land, run }, t, step = 12) => {
  for (let n = 0; n < 400 && land.kept.t < t; n++) run(n % 2 ? 'left' : 'right', step)
  run('', 10)
}
const sheet = 'page:still-column-four'

// ---- Otis and column four

/** In the pit, on the mountain. */
const onTheMountain = (more) => {
  const world = start(33, 74, 30, more)
  world.run('right+jump', 60, () => colOf(world.h.x) > 37.5)
  world.run('', 80)
  assert.equal(world.h.ground?.name, 'mountain', where(world))
  return world
}

test('Rising on the mountain she runs into his slippers, and he says so', () => {
  for (const col of [36, 37.5, 39]) {
    const world = onTheMountain()
    const { h, w, land, run, thing } = world
    goTo(world, col)
    assert.equal(sitTo(world, 5, 3000), false)
    assert.ok(land.kept.t > 12.6 && land.kept.t < 13.4, where(world))
    assert.ok(Math.abs(h.y - 20 - thing('otis').y) < 5)
    assert.equal(w.line?.text, people.otis.stairs)
    assert.equal(w.target(h), null)
    // She gets up, walks about and goes down again: nothing holds her.
    run('', 20)
    assert.equal(sitTo(world, 5, 400), false)
    pace(world, 16)
    assert.ok(land.kept.t >= 16)
  }
})

test('Given column four he makes room, hands over the slip, and lives by the fire from then on', () => {
  const world = onTheMountain({ found: [sheet] })
  const { h, w, land, run, thing } = world
  assert.equal(sitTo(world, 5, 3000), false)
  run('', 20)
  assert.equal(w.target(h)?.label, 'Give')
  run('use', 1)
  assert.ok(w.on(land, 'sheet'))
  run('', 1500, () => w.paper)
  assert.equal(w.paper?.id, 'page:still-steward')
  assert.ok(w.found.has('page:still-steward'))
  run('', 5)
  run('use', 1)
  assert.equal(w.paper, null)
  const old = thing('otis')
  assert.ok(old.aside && Math.abs(old.x - h.x) > 40)
  assert.ok(sitTo(world, 5, 3000), where(world))
  w.restore([...w.found], { still: { t: 30 } })
  assert.equal(w.lands.get('still').state.fireside, true)
})
