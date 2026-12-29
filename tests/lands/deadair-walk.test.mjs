import assert from 'node:assert/strict'
import test from 'node:test'
import { field } from '../helpers/field.mjs'
import { tune } from '../../src/lands/deadair/channels.js'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/deadair/index.js'

// The whole round through Dead Air as far as it is open without a puzzle, with keys: from the rungs of the harbour
// through the snow, up the back stairs and through the house, over the roofs into the black room, across the
// Aerials, down past the fire and behind the sets, and out where she came in.
const X = (col) => def.at[0] + 16 * col
const rowOf = (y) => Math.round((y - def.at[1]) / 16)

/** Somebody who goes from square to square: `to(columns, floor)` runs and leaps there and says if she arrived. */
function walker(world) {
  const { h, run } = world
  const place = () => ((h.x - def.at[0]) / 16).toFixed(1) + ',' + rowOf(h.y)
  function to([c0, c1], row) {
    const middle = (X(c0) + X(c1 + 1)) / 2
    const there = () => h.ground && rowOf(h.y) === row && h.x > X(c0) - 4 && h.x < X(c1 + 1) + 4
    const way = () => (Math.abs(middle - h.x) < 5 ? '' : middle > h.x ? 'right' : 'left')
    let stuck = 0
    for (let n = 0; n < 1500 && !there(); n++) {
      const before = h.x
      // Up: a leap as soon as it is near enough to be reached. Where a wall is in the way, one as well.
      const higher = rowOf(h.y) > row && Math.abs(middle - h.x) < 90
      const leaping = !h.ground || higher || stuck > 6
      if (h.ground && rowOf(h.y) < row && !way()) {
        run('down', 3)
        run('', 20)
      } else if (h.ground && leaping) {
        stuck = 0
        run([way(), 'jump'].filter(Boolean).join('+'), 1)
        run([way(), 'jump'].filter(Boolean).join('+'), 1)
      } else run([way(), !h.ground && h.vy < 0 ? 'jump' : ''].filter(Boolean).join('+'), 1)
      stuck = h.ground && Math.abs(h.x - before) < 0.2 ? stuck + 1 : 0
    }
    assert.ok(there(), `to ${c0}-${c1},${row}: she is at ${place()}`)
    run('', 20)
  }
  const all = (way) => way.forEach(([c0, c1, row]) => to([c0, c1], row))
  return { ...world, to, all, place }
}

const chimney = [
  [90, 91, 66],
  [88, 89, 64],
  [86, 87, 62],
  [83, 84, 60],
  [70, 71, 58],
  [72, 73, 56],
  [70, 71, 54],
  [72, 73, 52],
  // Over the roofs and out through the chimney.
  [75, 76, 50],
  [78, 79, 48],
  [82, 83, 46],
  [80, 81, 44],
  [82, 83, 42],
  [80, 81, 40],
  [82, 83, 38],
  [80, 81, 36],
  [86, 87, 36],
]

test('She walks once round the land with nothing but her feet', () => {
  const world = open('deadair', { x: X(130) + 8, y: def.at[1] + 16 * 96 - 2 })
  const { h, land, run, to, all, place, thing } = walker(world)
  const crawl = (col) =>
    assert.ok(
      run('right+down', 1500, () => h.x > X(col)),
      place(),
    )
  const use = () => {
    run('use', 1)
    run('', 70)
  }
  all([
    [118, 119, 96],
    [100, 101, 94],
    [90, 90, 94],
  ])
  use()
  assert.equal(land.state.shown, 'serial', place())
  // The back stairs, up into somebody's hall.
  all([
    [84, 85, 94],
    [82, 83, 92],
    [86, 87, 90],
    [82, 85, 87],
    [86, 87, 84],
    [82, 83, 82],
    [86, 87, 80],
    [82, 83, 78],
    [78, 80, 76],
  ])
  // The stairs to the kitchen, to the attic and through the skylight.
  all([[64, 65, 74], [66, 67, 72], [68, 69, 70], [73, 75, 68], ...chimney])
  crawl(99)
  // The black room, both halves of the Aerials, and down the shelves to the fire.
  all([[113, 114, 36]])
  crawl(123)
  all([
    [126, 127, 36],
    [147, 148, 36],
    [150, 153, 39],
    [146, 149, 41],
    [152, 155, 44],
    [146, 149, 47],
    [152, 155, 50],
    [144, 147, 53],
    [149, 150, 56],
  ])
  // The flap behind the lever, the crawl through the mast, and the shaft to the first room.
  to([129, 129], 56)
  use()
  to([124, 125], 74)
  to([128, 128], 72)
  crawl(147)
  to([148, 149], 72)
  use()
  assert.ok(thing('shaft').open, 'shaft still shut at ' + place())
  to([150, 152], 96)
  to([130, 131], 96)
})

function toDeck(scene, withTools) {
  const { all } = walker(scene)
  const { w, run, thing, walk, cast, land, to, has } = scene
  const valve = w.carried
  assert.ok(valve)
  if (withTools) {
    walk('right+jump:24 :72 right+jump:26')
    assert.ok(cast('flag').hit)
    run('', 110)
  } else {
    all([
      [146, 147, 34],
      [150, 151, 32],
    ])
    walk('right+jump:37 :70')
  }
  assert.equal(land.state.shown, 'now')
  all([
    [148, 151, 29],
    [142, 145, 28],
    [134, 137, 28],
  ])
  assert.ok(run('', 1250, () => land.state.shown === 'quiz'))
  if (withTools) {
    to(135)
    assert.ok(cast('fork').hit)
    walk('left:112 :70')
  } else walk('left+down:340 :70')
  assert.equal(land.state.shown, 'quiz')
  all([
    [120, 123, 26],
    [123, 124, 23],
    [128, 131, 22],
    [130, 131, 19],
    [128, 131, 16],
  ])
  to(130)
  assert.equal(w.carried, valve)
  walk('use :90')
  assert.equal(thing('socket-2-4').has, valve)
  assert.ok(has('cage'))
}

test('From the kitchen lamp through both throats to a live socket, without ever putting down the glass', () => {
  const scene = field(def, 79, 68, { gear: ['umbrella'], found: ['item:flag', 'item:fork'], settle: 0 })
  const { land, w, walk, cast, thing, to } = scene
  tune(land, w, 2)
  walk(':60')
  assert.ok(cast('umbrella').hit)
  walk(':120 left:16 :14 use :60')
  assert.equal(w.carried, thing('valve-s'))
  walker(scene).all(chimney)
  walk('right+down:1120')
  to(145)
  for (let i = 0; i < 2; i++) {
    assert.ok(cast().hit)
    walk(':100')
  }
  assert.equal(land.state.shown, 'quiz')
  assert.equal(w.carried, thing('valve-s'))
  toDeck(scene, true)
})

test('A valve left at the foot of the Aerials also goes up with only running, jumping and crawling', () => {
  const scene = field(def, 144.5, 36, { kept: { props: ['valve-n,2320,576,4'] }, settle: 0 })
  tune(scene.land, scene.w, 4)
  scene.walk(':60 use :60')
  assert.equal(scene.w.carried, scene.thing('valve-n'))
  toDeck(scene, false)
})
