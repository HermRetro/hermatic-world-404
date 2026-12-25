import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/overflow/index.js'
import { paceOf } from '../../src/lands/overflow/behind/drift.js'

// What goes on in the picture of the Overflow: what answers to her, and what holds still for whoever wants that.
// Columns and rows are the land's, a row is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const secs = (n) => Math.round(n * 120)

function start(col, row, { calm = false, ...more } = {}) {
  const world = open('overflow', { ...at(col, row), ...more })
  world.g.world.reduced = calm
  world.run('', 30)
  const { far, close } = world.land.state.behind
  return {
    ...world,
    behind: (name) => [...far, ...close].find((one) => one.name.replace(/\d+$/, '') === name),
    kinds: (test) => world.land.things.filter(test),
  }
}
const heap = [90, 51]

test('Whoever sits on the cushion of shelf a sees everything fall more slowly', () => {
  const { w, h, land, run, behind } = start(86, 17)
  const drift = behind('drift')
  run('', 240)
  const before = drift.fallen
  run('', 120)
  const awake = drift.fallen - before
  assert.ok(Math.abs(awake - 1) < 0.02, String(awake))
  run('down', 300, () => h.sit > 1)
  assert.ok(h.sit > 1, 'she sits')
  assert.equal(paceOf(land, w), 0.22)
  const from = drift.fallen
  run('down', 120)
  assert.ok(drift.fallen - from < 0.3)
})

test('The ring of lamps comes round for whoever waits, and for a moment nothing falls', () => {
  const { w, h, land, run, behind } = start(...heap)
  const [lamps, drift] = [behind('lamps'), behind('drift')]
  assert.ok(
    run('down', secs(20), () => lamps.full === 1),
    'it never comes round',
  )
  assert.ok(h.vx === 0)
  assert.equal(paceOf(land, w), 0)
  run('down', 6)
  const from = drift.fallen
  run('down', 60)
  assert.equal(drift.fallen, from)
  assert.ok(
    run('down', secs(6), () => lamps.full === 0),
    'it burns for ever',
  )
  assert.equal(paceOf(land, w), 1)
})

test('The hands of the great clock lie over each other when she sits, and point at her', () => {
  const { run, behind } = start(...heap)
  const hands = behind('hands')
  run('down', secs(16))
  const gap = Math.atan2(Math.sin(hands.long - hands.short), Math.cos(hands.long - hands.short))
  assert.ok(Math.abs(gap) < 0.05, String(gap))
})

test('The kettle comes to the boil for whoever has time', () => {
  const { run, behind } = start(...heap)
  const kettle = behind('kettle')
  run('down', secs(12))
  assert.equal(kettle.heat, 1)
  run('right', secs(1))
  assert.ok(kettle.heat < 0.6)
})

test('A door stands down in the hills once, and is still there afterwards', () => {
  const first = start(...heap)
  assert.ok(!first.behind('little-door').stands)
  const second = start(...heap, { found: ['overflow/behind/little-door'] })
  assert.ok(second.behind('little-door').stands)
})

test('Once the Arrow has its letter it points out what she has missed, as long as she sits', () => {
  const { run, behind } = start(...heap, { found: ['sent:arrow'] })
  const pointer = behind('pointer')
  assert.ok(run('down', secs(12), () => pointer.shown > 0.9))
  const { to } = pointer
  assert.match(to.id, /page:|odd:|girl:|overflow-\d/)
  run('right', secs(3))
  assert.ok(pointer.shown < 0.1)
})

test('Somebody unseen comes along the hanging stairs to whoever sits under them', () => {
  const { h, run, kinds } = start(140, 58)
  const [walker] = kinds((one) => one.treads)
  assert.ok(
    run('down', secs(20), () => Math.abs(walker.at - h.x) < 3),
    `${walker.at} ${h.x}`,
  )
  run('down', secs(8))
  assert.ok(Math.abs(walker.at - h.x) < 3)
})

test('The post sorts itself, but never while somebody walks past', () => {
  const { run, kinds } = start(183, 56)
  const [post] = kinds((one) => one.first !== undefined && one.upper !== undefined)
  run('', secs(12))
  assert.ok(post.trip > 0)
  run('right', 20)
  const { trip, age, wait } = post
  run('right', 40)
  assert.deepEqual([post.trip, post.age, post.wait], [trip, age, wait])
})

test('The whale swims by, and stops to look back at whoever sits where its eye is in the water', () => {
  const { w, h, run, behind } = start(108, 74)
  const whale = behind('whale')
  assert.ok(
    run('', secs(60), () => whale.here),
    'it never comes',
  )
  const eye = () => whale.x + 280 - h.x * whale.layer.rate
  assert.ok(
    run('down', secs(40), () => whale.open === 1),
    `${eye()} ${w.quiet}`,
  )
  assert.ok(Math.abs(eye()) < 300, String(eye()))
  const { x } = whale
  run('down', secs(3))
  assert.ok(Math.abs(whale.x - x) < 1)
  run('', secs(6))
  assert.ok(whale.x > x + 50)
})

test('The heap flies up under whoever comes down on it, and lies down again', () => {
  const { h, run, kinds } = start(97, 53)
  const [heaped] = kinds((one) => Array.isArray(one.up) && 'aloft' in one)
  run('jump', 20)
  run('', 200, () => h.ground)
  run('', 2)
  assert.ok(heaped.up.length > 0)
  run('', secs(3))
  assert.equal(heaped.up.length, 0)
})

test('The half boat floats as soon as the basin is full', () => {
  const { w, run, kinds } = start(92, 73)
  const [boat] = kinds((one) => 'afloat' in one)
  assert.equal(boat.afloat, false)
  const { levelAt } = w
  w.levelAt = () => boat.homeY - 90
  run('', 2)
  assert.equal(boat.afloat, true)
  assert.equal(boat.y, boat.homeY - 76)
  w.levelAt = levelAt
  run('', 2)
  assert.equal(boat.y, boat.homeY)
})

test('With reduced motion nothing falls, turns or boils away: things are somewhere, and then somewhere else', () => {
  const { w, run, behind } = start(...heap, { calm: true })
  run('', 60)
  const names = ['drift', 'lamps', 'hands']
  const state = () => names.map((name) => [behind(name).fallen, behind(name).round, behind(name).long])
  const before = state()
  assert.ok(w.time < 19)
  run('', 30)
  assert.deepEqual(state(), before)
  assert.equal(behind('ink')?.shown ?? 0, 0)
})

test('Falling there is no music, on shelf a hardly any, and below there is', () => {
  const { w, h, run } = start(...heap)
  assert.equal(def.music(w).mix, undefined)
  Object.assign(h, at(99, 0), { vy: 60, vx: 0, ground: null, lastFloor: at(99, 0).y })
  run('', 400, () => h.y > at(99, 14).y)
  assert.ok(!h.ground)
  assert.deepEqual(Object.values(def.music(w).mix), [0, 0, 0, 0, 0])
  const shelf = start(86, 17)
  shelf.run('', 2)
  assert.equal(def.music(shelf.w).mix.lead, 0)
})

test('Every room of the valley that one can be in has an air', async () => {
  const { airs } = await import('../../src/lands/sound/airs.js')
  const { places } = await import('../../src/lands/sound/places.js')
  for (const { at: place, name, air } of def.rooms)
    if (name) assert.ok((air ?? places.overflow.air) in airs, `${place}: ${air}`)
  assert.ok(new Set(def.rooms.map((room) => room.air).filter(Boolean)).size >= 8)
})
