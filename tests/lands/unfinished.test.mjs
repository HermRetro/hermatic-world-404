import assert from 'node:assert/strict'
import test from 'node:test'
import { playtest } from '../helpers/playtest.mjs'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/unfinished/index.js'
import { lift } from '../../src/lands/unfinished/parts/ink.js'
import { potsOf } from '../../src/lands/unfinished/parts/pot.js'
import { check, report } from '../../tools/lands/check.mjs'
import { explore } from '../../tools/lands/explore.mjs'
import { load } from '../../tools/lands/read.mjs'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)
// What is only written or drawn on a wall need not be reached, nor what has no name and only says where it stands: a mug,
// a lamp under the ceiling, something small to touch. Nothing can wait for it.
const picture = ({ kind, name }) =>
  /(^|\/)\d+,\d+$/.test(name) || Object.keys(kind).every((key) => ['layer', 'paint'].includes(key))
const names = (list) =>
  list
    .filter((it) => !picture(it))
    .map((it) => it.name.split('/').at(-1))
    .sort()

const bottle = ['item:ink']
/** She stands somewhere with some of the four pots on her head, the ones named by number. */
function start(col, row, { pots = [], ...more } = {}) {
  const game = open('unfinished', { ...at(col, row), ...more })
  const { w, h, land, run } = game
  run('', 2)
  const all = potsOf(land)
  for (const n of pots) {
    const one = all.find((it) => it.number === n)
    Object.assign(one, { x: h.x, y: h.y, vx: 0, vy: 0 })
    run('', 1)
    if (!w.carried) w.gear.tools.carry.lift(one)
    else game.thing('ink-shelf').kind.pile?.(one)
  }
  run('', 40)
  return game
}
const gone = ({ land }, name) => land.things.find((it) => it.name === name).gone
/** All four pots of the land, however they are: as many as there are, on her head, loose or on a ring. */
const total = ({ w, land }) =>
  potsOf(land).filter((one) => !one.gone).length + (w.carried ? (w.carried.n ?? 1) - 1 : 0)
const real = (game, name) => !!game.thing(name).real
function pourHere(game) {
  game.run('use', 1)
  game.run('', 200)
}

test('Its maps have no faults, and whatever waits for a signal gets it', async () => {
  const { source } = await load('unfinished')
  const left = report(check(def, { source }).filter((one) => one.grave)).filter(
    // In the west lies the Edge, which this test does not know.
    (text) => !/room 0,\d.* open at the left/.test(text),
  )
  assert.deepEqual(left, [])
})

// What stands behind a drawing and is reached with ink, puzzle by puzzle in the files beside this one.
const behindInk = [
  ...['big', 'pin', 'kitchen-steps', 'loft', 'desk', 'version-3', 'string'],
  ...['bird', 'bird-ride', 'hole-edge-3', 'plane', 'nest-string', 'nest-chair', 'blind'],
  ...['pot-3', 'draught', 'pot-4', 'flap-cord', 'daylight', '167,47', 'heap', 'odd:unfinished'],
  ...['mouse', 'jugs', 'folded', 'page:visitors-8', 'hole-unfinished-1', 'white-line'],
  // Up under the batten and on the great sheet, where she comes over the cliff or by gliding.
  ...['dolls-high', 'moths', 'litter', 'pinwheel', 'mobile-birds', 'mobile-fish'],
]
// On a full computer it takes long, and whoever is stopped on the way seems to be lost.
const patience = 900
const never = ['big', 'loft', 'pot-3', 'pot-4']

playtest('Without ink she walks from the Edge to the last line and back, and is caught nowhere', () => {
  const { missed, lost } = explore(def, { from: at2(1, 52), seconds: patience })
  const list = names(missed)
  assert.deepEqual(
    list.filter((name) => !behindInk.includes(name)),
    [],
  )
  for (const name of [...never, 'bird', 'plane']) assert.ok(list.includes(name), name)
  assert.deepEqual(
    lost.map((one) => where(one)),
    [],
  )
})
function at2(col, row) {
  const { x, y } = at(col, row)
  return [x, y]
}

playtest(
  'Who glides in above comes to everything as well, and the plane is there for the way back',
  () => {
    for (const gear of [[], ['umbrella'], ['cable'], ['handheld'], ['umbrella', 'cable', 'handheld']]) {
      const { missed, lost } = explore(def, { from: at2(10, 34), gear, seconds: patience })
      assert.deepEqual(
        names(missed).filter((name) => !behindInk.includes(name)),
        [],
        String(gear),
      )
      assert.deepEqual(
        lost.map((one) => where(one)),
        [],
        String(gear),
      )
    }
  },
)

// What is real, and from where she goes on her way home to the roller.
const states = [
  ['a tower and the zip', ['tower-a<tower-a'], [105, 18]],
  ['the other tower', ['tower-b<tower-b'], [116, 13]],
  ['both towers and the loft', ['tower-a<tower-a', 'tower-b<tower-a'], [111, 17]],
  ['the bookcase', ['bookcase<bookcase'], [110, 46]],
  ['the cellar', ['manhole<manhole'], [168, 48]],
  ['the nest', ['cupboard<cupboard', 'hatch<cupboard'], [130, 57]],
  ['the house', ['house<house'], [194, 24]],
  ['cliff and tree', ['stair<stair', 'tree<tree'], [50, 26]],
  ['the ruler', ['tower-b<tower-b', 'kitchen-steps<kitchen-steps'], [126, 8]],
]
playtest('Whatever has ink, she comes back to the roller from wherever that led her', () => {
  for (const [name, fills, [col, row]] of states) {
    const { lost, reached } = explore(
      { ...def, fresh: { ...def.fresh, fills } },
      { from: at2(col, row), seconds: patience },
    )
    assert.deepEqual(
      lost.map((one) => where(one)),
      [],
      name,
    )
    assert.ok(reached[53 * 240 + 43], name + ': the roller')
  }
})

test('Out of the cellar a cord opens the flap, and from above it is a floor', () => {
  const above = open('unfinished', at(174, 36))
  above.run('', 10)
  above.run('right', 400, () => colOf(above.h.x) === 178)
  above.run('down', 1)
  above.run('', 60)
  assert.equal(where(above.h), '178,36')
  const { h, run, w, land } = start(176, 42)
  run('', 10)
  assert.equal(w.target(h)?.label, 'Pull')
  run('use', 1)
  run('', 60)
  assert.ok(w.on(land, 'flap'))
  run('right+jump', 60)
  run('', 60)
  assert.equal(where(h).split(',')[1], '39')
  run('left+jump', 60)
  run('left', 30)
  assert.equal(rowOf(h.y), 36, where(h))
})

test('One pot fills one drawing, and to take it back is one press', () => {
  const game = start(124, 54, { pots: [1] })
  const { w, run } = game
  assert.ok(w.carried)
  pourHere(game)
  assert.ok(real(game, 'cupboard') && !real(game, 'hatch') && !w.carried)
  assert.equal(total(game), 4)
  pourHere(game)
  assert.ok(!real(game, 'cupboard') && w.carried)
  assert.equal(total(game), 4)
  // With the line between them gone the hatch fills as well, though it has no ring.
  w.set(game.land, 'lid', true)
  pourHere(game)
  assert.ok(real(game, 'cupboard') && real(game, 'hatch'))
  run('right', 60)
  run('', 90)
  assert.ok(rowOf(game.h.y) >= 57, where(game.h))
})

test('Out of a gap the ink runs, and a pot that stands in it holds it', () => {
  const game = start(98, 54, { pots: [1] })
  pourHere(game)
  assert.ok(!real(game, 'bookcase'))
  assert.equal(total(game), 4)
  const [, two, three] = potsOf(game.land)
  pourHere(game)
  for (const [n, one] of [two, three].entries()) Object.assign(one, { ...at(102 + n, 54), vx: 0, vy: 0 })
  game.run('', 30)
  pourHere(game)
  assert.ok(real(game, 'bookcase'))
})

test('Only one tower stands at a time, unless the same ink is in both', () => {
  const game = start(102, 36, { found: bottle })
  const { w, h, run } = game
  // Two pots stand in the gap of the broad one, as the dog would lie there.
  const shut = () => {
    for (const [n, one] of potsOf(game.land).slice(0, 2).entries()) {
      const { x, y } = at(118 + n, 36)
      Object.assign(one, { x, y, homeX: x, homeY: y })
    }
  }
  pourHere(game)
  assert.ok(real(game, 'tower-a') && !gone(game, 'string'))
  Object.assign(h, at(122, 36))
  run('', 5)
  shut()
  run('', 30)
  pourHere(game)
  assert.ok(real(game, 'tower-b') && !real(game, 'tower-a') && gone(game, 'string'))
  assert.ok(!game.thing('loft').there)
  lift(game.thing('tower-b'), w)
  run('', 120)
  assert.ok(!real(game, 'tower-b') && !real(game, 'tower-a'))
  w.set(game.land, 'foot', true)
  shut()
  run('', 30)
  Object.assign(h, at(102, 36))
  run('', 30)
  pourHere(game)
  assert.ok(real(game, 'tower-b') && real(game, 'tower-a'))
  // Through the door of the one she comes into the room of the other, and its far wall is a wall.
  Object.assign(h, at(105, 18))
  run('', 10)
  run('right+jump', 20)
  run('right', 200)
  assert.equal(where(h), '114,17')
  run('left', 130)
  assert.ok(colOf(h.x) < 107, where(h))
})

test('A pot thrown at the ring of the rope pours itself, and the rope is there', () => {
  const game = start(24, 56, { pots: [1] })
  const { run } = game
  assert.ok(gone(game, 'rope-hung'))
  run('up', 20)
  run('up+use', 2)
  run('up', 30)
  run('', 200)
  assert.ok(real(game, 'rope') && !gone(game, 'rope-hung'))
  assert.equal(total(game), 4)
})

test('On the bird she flies up to the Nest, and a step beside it the ink comes back', () => {
  const found = [...bottle, 'home:edge-3']
  const { h, run, ...game } = start(27, 31, { found })
  pourHere({ run })
  assert.ok(real(game, 'bird'))
  run('use', 1)
  assert.ok(h.ride)
  assert.ok(run('', 3000, () => !h.ride))
  run('', 60)
  assert.equal(rowOf(h.y), 6, where(h))
  Object.assign(h, at(29, 31))
  run('', 1500)
  run('use', 1)
  run('', 60)
  assert.ok(!real(game, 'bird'))
})

test('The roller lets everything go, and what she has found stands on the shelf', () => {
  const game = start(163, 36, { pots: [2] })
  const { h, w, run, land } = game
  pourHere(game)
  assert.ok(real(game, 'manhole'))
  Object.assign(h, at(43, 54), { vx: 0, vy: 0 })
  run('', 10)
  assert.equal(w.target(h)?.label, 'Rock')
  run('use', 1)
  run('', 200)
  assert.ok(!real(game, 'manhole'))
  const two = potsOf(land).find((one) => one.number === 2)
  assert.ok(Math.abs(colOf(two.x) - 52) <= 3 && rowOf(two.y) === 54, where(two))
  assert.equal(total(game), 4)
})

test('What had ink has it after loading, and nobody falls while it is being remembered', () => {
  const kept = {
    ...def.fresh,
    pots: ['@manhole', '', '', ''],
    fills: ['manhole<manhole', 'tower-a<tower-a'],
    good: ['tower-a'],
  }
  const game = open({ ...def, fresh: kept }, { ...at(158, 36) })
  const { h, run, land, w } = game
  run('', 30)
  assert.ok(real(game, 'manhole') && real(game, 'tower-a'))
  assert.ok(!w.plane.filled(at(164, 37).x, at(164, 37).y, at(164, 37).y + 4), 'the hole is open')
  assert.equal(total(game), 4)
  assert.equal(land.kept.fills.length, 2)
  Object.assign(h, at(163, 36))
  run('', 10)
  run('use', 1)
  run('', 200)
  assert.ok(!real(game, 'manhole') && w.carried)
})

test('What ink holds her on is there from the first moment', () => {
  const kept = {
    ...def.fresh,
    fills: ['tower-a<tower-a', 'tower-b<tower-a'],
    good: ['tower-a', 'tower-b'],
  }
  for (const [col, row] of [
    [105, 18],
    [118, 16],
    [111, 17],
  ]) {
    const { h, run } = open({ ...def, fresh: kept }, at(col, row))
    Object.assign(h, at(col, row))
    run('', 60)
    assert.equal(where(h), col + ',' + row)
  }
})

test('Ink never closes a hole on her', () => {
  const game = start(162, 36, { found: bottle })
  const { h, w, run } = game
  pourHere(game)
  Object.assign(h, at(164, 38), { vx: 0, vy: 0 })
  lift(game.thing('manhole'), w)
  run('', 2)
  assert.ok(!w.plane.filled(at(164, 37).x, at(164, 37).y, at(164, 37).y + 4), 'it waits for her')
  run('', 240)
  assert.ok(rowOf(h.y) === 48, where(h))
  assert.ok(w.plane.filled(at(164, 37).x, at(164, 37).y, at(164, 37).y + 4), 'then it is floor again')
})

test('The long side of the set square is a slide, and nobody stands on it', () => {
  const { h, run } = start(136, 14)
  run('', 400)
  assert.ok(h.ground && rowOf(h.y) >= 35, where(h))
})

test('Through the tear in the great sheet she comes down on the cliff, and over it with a leap', () => {
  const fallen = start(66, 7)
  fallen.run('left', 60)
  fallen.run('', 200)
  assert.equal(where(fallen.h).split(',')[1], '31', where(fallen.h))
  const { h, run } = start(68, 7)
  run('left', 400, () => colOf(h.x) === 64)
  run('left+jump', 90)
  assert.ok(colOf(h.x) < 58 && rowOf(h.y) <= 10, where(h))
})

test('From the street she walks up to the house without a jump', () => {
  const { h, run } = start(176, 36)
  run('right', 120)
  assert.equal(rowOf(h.y), 34, where(h))
})

test('Up the drawers she comes out of the Ink Room through the boards', () => {
  const { h, run } = start(69, 42)
  run('jump', 5)
  run('left+jump', 60)
  run('', 20)
  run('jump', 60)
  run('', 30)
  assert.equal(rowOf(h.y), 36, where(h))
})
