import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { explore } from '../../tools/lands/explore.mjs'
import { load } from '../../tools/lands/read.mjs'
import { faults } from '../../tools/lands/whole.mjs'
import ways from './ways/marsh.js'
import { climb, ledge, solid, veil, water } from '../../src/lands/kit/tiles.js'

const marsh = await load('marsh')
const [left, top] = marsh.def.at
const cols = 360
const place = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const squareOf = ({ x, y }) => [Math.floor((x - left) / 16), Math.floor((y - top - 1) / 16)]

/** She stands in a column on the floor of a row, and the land has settled. */
function stand(col, row, more) {
  const world = open('marsh', { ...place(col, row), ...more })
  world.run('', 60)
  return world
}

test('The openings of the marsh lie where its neighbours expect them', () => {
  const said = faults([marsh])
  // Finds, people and signals come after the ground. Whatever else is said here is about the ground.
  assert.deepEqual(
    said.filter((line) => !/^marsh (has no|never sets) /.test(line)),
    [],
  )
})

// ---- where she can get

/** Rooms nobody can stand in without what is built later, and why. */
const later = {
  '1,0': 'the roof of the carousel: over the reed heads, or from the house with tools',
  '2,0': 'the attic: only on the page `house`',
}
/** Things and ground out of reach, by the square they were found in. */
const beyond = [
  [[107, 13], 'the rope of the attic is on the page `house`'],
  [[93, 40], 'a bulb under the ceiling of the cloakroom'],
  [[299, 41], 'a bulb under the ceiling of the rain cellar'],
  // A stair of fog bears only somebody without a reflection: marsh-puzzles-1.test.mjs climbs it.
  [[183, 19], 'the third tread of the false stair'],
  [[186, 16], 'the fourth'],
  [[189, 13], 'the fifth'],
  [[191, 10], 'the top of the fog'],
  [[80, 18], 'the highest reed head opens only while bees are about'],
  [[66, 33], 'the shadow of a horse in the peat'],
  [[525, 19], 'the horse that walks: it is nowhere until the third time round'],
]
/**
 * The explorer once has her hang beside the rope of the well, where nothing hangs, and then finds no way on.
 * By keys she never gets there: see the test of the well below.
 */
const mistaken = [[249, 27]]
/** Ways in that take a thought, such as the beak of the heron. */
const carried = ways
  .filter(({ enters }) => enters)
  .map(({ at: [col, row] }) => Object.values(place(col, row + 1)))
const strange = (result) =>
  result.missed
    .map((it) => [it.name, squareOf(it)])
    .filter(([, square]) => !beyond.some(([known]) => String(known) === String(square)))

for (const [from, gear] of [
  ['left', []],
  ['right', ['handheld', 'cable', 'umbrella']],
])
  test(`From the ${from} with ${gear.length ? 'every' : 'no'} tool she gets everywhere, and out again`, () => {
    // Other work on the computer must not cut the walk short: places not tried yet would count as traps.
    const result = explore(marsh.def, {
      from,
      also: carried,
      gear,
      deeds: ways.filter(({ does }) => does),
      seconds: 1500,
    })
    assert.equal(result.ranOut, false)
    const lost = result.lost
      .map(squareOf)
      .filter((square) => !mistaken.some((one) => String(one) === String(square)))
    assert.deepEqual(lost, [], 'places she cannot leave')
    assert.deepEqual(strange(result), [])
    const never = result.rooms.filter(({ all, been }) => all && !been).map(({ room }) => String(room.at))
    assert.deepEqual(never.sort(), Object.keys(later))
    for (const signal of ['drain', 'lid', 'hoist']) assert.ok(result.signals.includes(signal), signal)
  })

test('From every height under the lid of the well she gets out into the yard', () => {
  for (let climbed = 260; climbed < 380; climbed += 12)
    for (const first of ['right', 'left', 'up+right', 'down']) {
      const { h, run } = stand(248, 31)
      const out = () => !!h.ground && !h.swimming && h.y <= place(0, 28).y && h.x > place(250, 0).x
      run('up', climbed)
      run(first, 12)
      for (let n = 0; n < 6 && !out(); n++) {
        run('up', 400, () => h.y <= place(0, 29).y)
        run('right+jump', 60, out)
      }
      assert.ok(out(), `after ${climbed} steps up and ${first} she is at ${squareOf(h)}`)
    }
})

test('Whoever falls into the water gets out of it by herself', () => {
  const shores = [
    ['the hill', 24, 'left', 17],
    ['the hummock', 43, 'right', 46],
    ['the reeds', 52, 'right', 58],
    ['the still water, west', 86, 'left', 80],
    ['the still water, east', 106, 'right', 112],
    ['the lake, west', 147, 'left', 142],
    ['the yard', 281, 'left', 278],
    ['the hall of the frogs', 326, 'right', 332],
  ]
  for (const [name, col, way, dry] of shores) {
    const { h, run } = stand(col, 31)
    const out = () => !h.swimming && !!h.ground && h.y <= place(0, 30).y
    for (let n = 0; n < 20 && !out(); n++) {
      run(way + '+jump', 36, out)
      run(way, 8, out)
    }
    assert.ok(out(), `${name}: at ${squareOf(h)}, dry land is at ${dry}`)
  }
})

// ---- measures that puzzles and jumps depend on

test('What later parts are built on has its exact place and size', () => {
  const { land } = stand(20, 28)
  const bits = (col, row, page = 'now') => land.pages.get(page).bits[row * cols + col]
  const floor = (col, row, page) =>
    (bits(col, row, page) & (solid | ledge)) > 0 && !(bits(col, row - 1, page) & solid)
  const floors = {
    'the boards under the house': [80, 112, 28],
    'the eastern boards of the lake': [204, 213, 28],
    'the arch for the boats': [216, 219, 26],
    'the boards from the arch to the yard': [222, 236, 28],
    'the last boards before the stair': [188, 195, 28],
    'the western boards of the lake': [169, 172, 28],
    'the floor of the nest': [217, 228, 9],
    'the bench at the hill': [84, 84, 28],
  }
  for (const [name, [from, to, row]] of Object.entries(floors))
    for (let col = from; col <= to; col++) assert.ok(floor(col, row), `${name}, column ${col}`)
  // The eight lamp posts stand on boards over water, so that each has its picture right under it.
  for (const col of [20, 25, 30, 35, 40, 45, 50, 55]) {
    assert.ok(floor(col, 28), 'boards for the lamp post at ' + col)
    assert.ok(bits(col, 30) & water, 'water under the lamp post at ' + col)
  }
  // The gap she cannot jump.
  for (let col = 196; col <= 203; col++)
    for (let row = 12; row < 30; row++) assert.ok(!floor(col, row), `open at ${col},${row}`)
  for (let row = 31; row < 48; row++)
    assert.ok(bits(336, row) & climb, 'the rope of the hares at ' + row)
  for (const [col, row] of [
    [286, 18],
    [348, 26],
  ])
    assert.equal(bits(col, row) & veil, 0)
  for (let col = 95; col < 102; col++)
    assert.ok(floor(col, 24, 'house'), 'the floor of the house at ' + col)
})

/** What is promised or designed for a place: column, the row of the floor and whether it is on the page `house`. */
const kept = {
  'square:marsh-1, in the nook of the hill': [348, 28],
  'square:marsh-2, under its hook': [258, 48],
  'square:marsh-3, in the nest': [222, 9],
  'square:marsh-4, on the Needle': [177, 14],
  'hole:marsh-1, beside the gap in the boards at column 324': [323, 28],
  'hole:samehill-2': [8, 24],
  'hole:sleeper-3, in the attic': [99, 17, 'house'],
  'page:nell-7': [284, 15],
  'page:visitors-1': [98, 17, 'house'],
  'page:kit-2, on the roof of the carousel': [70, 15],
  'the seat of the lantern': [84, 28],
  'sky:rain and the glasses': [299, 53],
  'odd:marsh, at the stall on the bottom': [161, 54],
  'girl:marsh, at the carousel': [66, 27],
  Osa: [242, 25],
  'the toad': [300, 28],
  'the sign': [341, 28],
  'the chair in the trunk': [288, 16],
  'the crank of the belfry': [154, 28],
  'the lamp of the ghost train': [135, 56],
  'the last hook in the cloakroom': [97, 47],
  'the lever in the ticket cabin': [215, 54],
  'the millstones': [265, 14],
  'the sixth mirror': [101, 24, 'house'],
}

test('Every place that is kept for later has a floor and room for her', () => {
  const { land } = stand(20, 28)
  const wrong = Object.entries(kept).filter(([, [col, row, page = 'now']]) => {
    const at = (r) => land.pages.get(page).bits[r * cols + col]
    return !(at(row) & (solid | ledge)) || [1, 2, 3].some((n) => at(row - n) & solid)
  })
  assert.deepEqual(wrong, [])
})

// ---- what the ground does by itself

test('The house stands there from the moment it is let in, and lifts out whoever is in its way', () => {
  const { h, w, land, run } = stand(98, 28)
  const rope = land.things.find((it) => it.name === 'attic-rope')
  assert.equal(w.here(rope), false)
  assert.equal(w.plane.showing(land, h.x, place(0, 20).y), 'now')
  w.set(land, 'house', true)
  run('', 30)
  assert.equal(w.plane.showing(land, h.x, place(0, 20).y), 'house')
  assert.equal(w.here(rope), true)
  assert.ok(rope.parts.every((part) => w.here(part)))
  // Its stairs are steps of one square, so nobody who has seen them needs a jump of more than that.
  h.x = place(86, 0).x
  for (let n = 0; n < 5; n++) {
    run('right+jump', 6)
    run('right', 14)
    run('', 40)
  }
  run('right', 90)
  assert.ok(h.x > place(92, 0).x && h.y <= place(0, 24).y + 2, 'she is at ' + squareOf(h))
  // And from the hall up into the attic, without any tool.
  run('right', 400, () => h.x > place(106, 0).x)
  run('', 40)
  run('jump', 40)
  run('', 40)
  run('left+jump', 34)
  run('', 40)
  run('jump', 40)
  run('', 60)
  assert.equal(squareOf(h)[1], 16, 'she is at ' + squareOf(h))
})

test('The lid of the well opens from below only, and stays open', () => {
  const above = stand(252, 28)
  above.run('left', 60, () => above.h.x < place(249, 0).x)
  above.run('', 30)
  above.run('down', 8)
  above.run('', 60)
  assert.equal(squareOf(above.h)[1], 27)
  assert.ok(!above.w.on(above.land, 'well'))
  const { h, w, land, run } = open('marsh', place(248, 40))
  Object.assign(h, { vy: 0 })
  run('up', 900, () => w.on(land, 'well'))
  assert.ok(w.on(land, 'well'), 'she is at ' + squareOf(h))
  // She hangs under the lid until it has swung out of the way.
  run('up', 80)
  run('up+right+jump', 20)
  run('right', 60)
  assert.ok(h.y <= place(0, 28).y + 2 && !!h.ground, 'she is at ' + squareOf(h))
})

test('Both crawls open for somebody who comes from the west', () => {
  for (const [name, from, door, floor] of [
    ['the panel of the cloakroom', 96, 104, 47],
    ['the plug before the hares', 318, 333, 50],
  ]) {
    const { h, run } = open('marsh', place(from, floor))
    const past = (col) => () => h.x > place(col, 0).x
    run('right+down', 1200, past(door - 1))
    run('', 30)
    run('use', 2)
    run('right+down', 600, past(door + 2))
    assert.ok(past(door + 2)(), `${name}: she is at ${squareOf(h)}`)
  }
})

test('Rain opens the drain and fog the lid of the hares, and once used they stay open', () => {
  for (const [col, sky, signal] of [
    [285, 'rain', 'drain'],
    [336, 'fog', 'lid'],
  ]) {
    const { h, w, land, run } = stand(col, 28)
    run('down', 8)
    run('', 60)
    assert.ok(h.y <= place(0, 28).y + 2, signal + ' is shut')
    w.sky.setWeather(sky, 600)
    run('', 1800)
    run('down', 8)
    run('', 240)
    assert.ok(h.y > place(0, 29).y, signal + ' let her through')
    assert.ok(w.on(land, signal), signal)
  }
})
