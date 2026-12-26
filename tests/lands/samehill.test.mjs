import assert from 'node:assert/strict'
import test from 'node:test'
import { playtest } from '../helpers/playtest.mjs'
import { open } from '../helpers/land.mjs'
import { check } from '../../tools/lands/check.mjs'
import { explore } from '../../tools/lands/explore.mjs'
import { load } from '../../tools/lands/read.mjs'
import { faults } from '../../tools/lands/whole.mjs'
import { newGame } from '../../src/game/index.js'
import { answer, lampLit, step, unfold } from '../../src/lands/samehill/fold.js'
import { lands } from '../../src/stream/rules.js'
import { climb, ledge, solid } from '../../src/lands/kit/tiles.js'

const hill = await load('samehill')
const [left, top] = hill.def.at
const cols = 240
const place = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const colOf = (h) => (h.x - left) / 16
const rowOf = (h) => (h.y - top) / 16

/** She stands on the floor of a square, in one of the hills, and the land has settled. */
function stand(col, row, { hill = 1, answered = false, ...more } = {}) {
  const world = open('samehill', { ...place(col, row), ...more })
  world.land.kept.hill = hill
  world.run('', 60)
  if (answered) answer(world.land, world.w)
  return world
}

test('What the checker says about the hill is about what is built later', () => {
  const said = check(hill.def, hill).filter((one) => one.grave)
  // The flower that keeps the tree tall comes later.
  const later = /evergreen/
  assert.deepEqual(
    said.map((one) => one.text).filter((text) => !later.test(text)),
    [],
  )
})

test('The openings of the hill lie where its neighbours expect them', () => {
  const said = faults([hill])
  // Finds, people and signals come after the ground.
  assert.deepEqual(
    said.filter((line) => !/^samehill (has no|never sets) /.test(line)),
    [],
  )
})

// ---- where she can get

/** Ground and things out of reach, by square, and why. */
const beyond = {
  '138,4':
    'the upper end of the clothesline hangs on a bough of the tall tree, and the tree is small here',
  ...Object.fromEntries(
    ['137,7', '133,7', '143,7', '147,7', '130,4', '150,4'].map((square) => [
      square,
      'in the crown of the tall tree, and the tree is small here',
    ]),
  ),
  ...Object.fromEntries(
    ['25,16', '20,16', '23,16', '22,16'].map((square) => [
      square,
      'in the nest, which only the warm air over the fire reaches: tests/lands/samehill-life.test.mjs',
    ]),
  ),
  '9,32': 'in the office, whose door is on the old page: tests/lands/samehill-life.test.mjs',
}
const squareOf = ({ x, y }) => [Math.floor((x - left) / 16), Math.floor((y - top - 1) / 16)]
const tools = ['handheld', 'cable', 'umbrella']

for (const gear of [[], ...tools.map((name) => [name]), tools])
  playtest(
    `With ${gear.join(' and ') || 'no tool'} she gets everywhere on the ground, and out again`,
    () => {
      const result = explore(hill.def, { from: 'right', gear })
      assert.equal(result.lost.length, 0)
      // What is only painted over the whole hill has no place of its own.
      const missed = result.missed
        .filter((it) => it.x || it.y)
        .map((it) => [it.name, String(squareOf(it))])
      assert.deepEqual(
        missed.filter(([, square]) => !(square in beyond)),
        [],
      )
      assert.ok(result.signals.includes('hatch'))
    },
  )

playtest('From the lookout she gets back to the marsh as well', () => {
  const from = Object.values(place(5, 24))
  assert.equal(explore(hill.def, { from }).lost.length, 0)
})

// ---- the fold

/** She walks one way until she has been moved, or for so many steps. */
function walk(world, way, ticks = 1500) {
  const { h, run } = world
  let before = h.x
  let moved = 0
  for (let n = 0; n < ticks && !moved; n++) {
    run(way + (n % 40 === 0 ? '+jump' : ''), 1)
    if (Math.abs(h.x - before) > 200) moved = Math.round((h.x - before) / 16)
    before = h.x
  }
  return moved
}

test('A hill she has not answered is there again in the west, and lets her out in the east', () => {
  const west = stand(104, 28)
  assert.equal(walk(west, 'left'), 80)
  assert.equal(west.land.kept.hill, 1)
  const east = stand(176, 28)
  assert.equal(walk(east, 'right', 400), 0)
  assert.ok(colOf(east.h) > 181)
  assert.equal(east.land.kept.hill, 1)
})

test('A hill she has answered is another one at either end, and out of the ring as well', () => {
  const west = stand(104, 28, { answered: true })
  assert.equal(walk(west, 'left'), 80)
  assert.deepEqual([west.land.kept.hill, west.land.kept.answered], [2, false])
  const east = stand(176, 28, { hill: 3, answered: true })
  assert.equal(walk(east, 'right'), -80)
  assert.equal(east.land.kept.hill, 4)
  const outside = stand(184, 28, { hill: 3, answered: true })
  walk(outside, 'left', 120)
  assert.equal(outside.land.kept.hill, 4)
})

test('The fifth hill goes on where all the others end', () => {
  const west = stand(104, 28, { hill: 5 })
  assert.equal(walk(west, 'left'), 80)
  assert.equal(west.land.kept.hill, 5)
  const east = stand(176, 28, { hill: 5 })
  assert.equal(walk(east, 'right'), -80)
  assert.equal(east.land.kept.hill, 6)
})

test('Once it is as it was, and always in the time before, the road goes on', () => {
  const solved = stand(104, 28, { hill: 8 })
  unfold(solved.land, solved.w)
  assert.equal(walk(solved, 'left', 300), 0)
  assert.ok(colOf(solved.h) < 99)
  const then = stand(104, 28, { gear: ['handheld'] })
  const { h, land, w } = then
  h.old = true
  h.x = place(99, 28).x
  step(land, w)
  assert.equal(h.x, place(99, 28).x)
})

test('What is above the crest can be left eastwards from every hill in good time', () => {
  for (let hill = 1; hill <= 8; hill++)
    for (const answered of [false, true]) {
      const world = stand(104, 28, { hill, answered })
      let ticks = 0
      while (ticks < 3000 && colOf(world.h) < 204) {
        // She jumps when a bank stops her.
        const stopped = ticks > 9 && world.h.ground && Math.abs(world.h.vx) < 20
        const long = stopped ? 30 : 10
        world.run(stopped ? 'right+jump' : 'right', long)
        ticks += long
      }
      assert.ok(ticks < 3000, `hill ${hill}, ${answered}: at ${squareOf(world.h)} after ${ticks}`)
    }
})

test('The hill she has come to is still there on the next day', () => {
  const { w } = stand(104, 28, { hill: 4, answered: true })
  const saved = JSON.parse(JSON.stringify(w.memories()))
  const next = lands().wake(newGame(), { found: [...w.found], ...saved })
  const { kept, state } = next.raise(hill.def)
  assert.deepEqual([kept.hill, kept.answered, state.tree], [4, true, 'tall'])
})

test('The ground of the ring is the same at both of its ends', () => {
  const { land } = stand(220, 26)
  const bits = land.pages.get('now').bits
  for (let row = 0; row < 30; row++)
    for (let col = 80; col < 120; col++)
      assert.equal(bits[row * cols + col], bits[row * cols + col + 80], `at ${col},${row}`)
})

// ---- the tree

test('The tree is a way up from the third hill on, and stands on the other side in the fifth', () => {
  const boughs = [
    [17, 130, 133],
    [14, 134, 138],
    [11, 129, 133],
    [8, 133, 138],
    [5, 130, 138],
  ]
  const { land } = stand(220, 26)
  const at = (page, col, row) => land.pages.get(page).bits[row * cols + col] & ledge
  for (const [row, from, to] of boughs)
    for (let col = from; col <= to; col++) {
      assert.ok(at('tall', col, row) && !at('now', col, row), `${col},${row}`)
      assert.ok(at('turned', 280 - col, row), `mirrored ${col},${row}`)
    }
})

playtest('From the right on the third hill she reaches the Crown and can leave it again', () => {
  const result = explore({ ...hill.def, fresh: { hill: 3, answered: false } }, { from: 'right' })
  assert.equal(result.lost.length, 0)
  assert.ok(result.rooms.find(({ room }) => room.name === 'The Crown').been > 0)
})

test('The tree never grows into her', () => {
  const { w, land, h, run } = stand(132, 21, { hill: 2, answered: true })
  Object.assign(h, { x: place(131, 0).x, y: place(0, 17).y })
  land.kept.hill = 3
  run('', 90)
  assert.ok(w && h.ground)
})

// ---- under the hill

test('The round door opens for good for whoever covers the chimney, and from inside', () => {
  const outside = stand(123, 25)
  outside.run('right', 90)
  assert.ok(colOf(outside.h) < 126)
  outside.w.set(outside.land, 'chimney', true)
  outside.run('', 60)
  assert.ok(outside.w.on(outside.land, 'door'))
  // It is two high: she has to stoop.
  outside.run('down+right', 200)
  assert.ok(colOf(outside.h) > 128, 'at ' + squareOf(outside.h))
  const inside = stand(133, 25)
  inside.run('down+left', 300)
  assert.ok(colOf(inside.h) < 126 && inside.w.on(inside.land, 'door'))
})

test('The hatch is bolted from below', () => {
  const above = stand(143, 28)
  above.run('left', 40)
  above.run('down', 60)
  assert.ok(rowOf(above.h) <= 28.1)
  const below = stand(138, 36)
  below.h.x = place(140, 0).x
  below.run('up', 400)
  assert.ok(rowOf(below.h) < 29, 'at ' + squareOf(below.h))
  assert.ok(below.w.on(below.land, 'hatch'))
})

test('The soft way is high enough for her everywhere, and its roof low enough to be knocked at', () => {
  const { land } = stand(220, 26)
  const { bits } = land.pages.get('now')
  const at = (col, row) => bits[row * cols + col] & solid
  for (let col = 45; col <= 137; col++) {
    let floor = 34
    while (!at(col, floor)) floor++
    let roof = floor - 1
    while (!at(col, roof - 1)) roof--
    const high = floor - roof
    assert.ok(high >= 3 && high <= 5, `${high} squares high at column ${col}`)
  }
  for (const col of [60, 74, 109, 121, 134]) {
    const { h, run } = stand(col, 35)
    h.x = place(col, 0).x
    let knocked = false
    for (let n = 0; n < 60 && !knocked; n++) {
      const rising = h.vy < 0
      run('jump', 1)
      knocked = rising && h.vy >= 0 && n < 30
    }
    assert.ok(knocked, 'at column ' + col)
  }
})

test('The lamp is out in the second hill until that is answered, and in the last until it is right', () => {
  const { land, w } = stand(143, 20)
  const lit = () => [1, 2, 3, 5, 8, 0].filter((n) => ((land.kept.hill = n), lampLit(w)))
  assert.deepEqual(lit(), [1, 3, 5, 0])
  Object.assign(land.kept, { answered: true, right: 2 })
  assert.deepEqual(lit(), [1, 2, 3, 5, 8, 0])
})

// ---- the far side

test('The slope carries her down on to the roof of the shelter, and can be walked up', () => {
  const down = stand(66, 22)
  assert.ok(down.run('left', 60, () => colOf(down.h) < 64))
  assert.ok(
    down.run('', 600, () => colOf(down.h) < 45),
    'it slides by itself: ' + squareOf(down.h),
  )
  assert.ok(
    down.run('', 60, () => down.h.ground && rowOf(down.h) === 32),
    'on the canvas: ' + squareOf(down.h),
  )
  const up = stand(46, 30)
  assert.ok(
    up.run('right', 900, () => colOf(up.h) > 66),
    'at ' + squareOf(up.h),
  )
})

test('A rope leads from the hollow up to the lip', () => {
  const { h, run } = stand(43, 36)
  run('right', 8)
  assert.ok(
    run('up', 600, () => rowOf(h) < 30.2),
    'at ' + squareOf(h),
  )
  run('right+jump', 30)
  assert.ok(colOf(h) > 44.5 && rowOf(h) < 31, 'at ' + squareOf(h))
})

test('Until the hill is solved the great square brings her back to where it lay', () => {
  const { h, w, land, run, thing } = stand(33, 36)
  const it = land.things.find((one) => one.name.includes('samehill') || one.kind.big)
  assert.ok(it ?? thing)
  run('use', 2)
  assert.ok(
    run('', 60, () => !!h.ride),
    'it takes her along',
  )
  assert.ok(
    run('', 60 * 60, () => !h.ride),
    'and lets her go',
  )
  run('', 60)
  assert.ok(Math.abs(colOf(h) - 33) < 6 && rowOf(h) > 30, 'at ' + squareOf(h))
  assert.ok(!w.found.has('road/home-samehill'))
})

// ---- the clothesline

test('The clothesline comes down from the crown to the dead pine, and takes her up again', () => {
  const { h, w, land, run } = stand(137, 5, { hill: 3 })
  Object.assign(h, { x: place(137, 0).x, y: place(0, 5).y })
  run('', 30)
  run('use', 2)
  assert.ok(
    run('', 60, () => !!h.ride),
    'she takes hold of it',
  )
  assert.ok(
    run('', 60 * 30, () => !h.ride),
    'and gets off',
  )
  assert.ok(colOf(h) > 215 && w.on(land, 'line'), 'at ' + squareOf(h))
  run('', 60)
  run('use', 2)
  assert.ok(
    run('', 60, () => !!h.ride),
    'and takes hold of it again',
  )
  assert.ok(run('', 60 * 60, () => !h.ride))
  assert.ok(colOf(h) < 142 && rowOf(h) < 6, 'at ' + squareOf(h))
})

// ---- measures that puzzles and jumps depend on

test('What later parts are built on has its exact place and size', () => {
  const { land } = stand(220, 26)
  const at = (col, row) => land.pages.get('now').bits[row * cols + col]
  const floor = (col, row) => !!(at(col, row) & (solid | ledge)) && !(at(col, row - 1) & solid)
  const floors = {
    'the lookout': [2, 9, 24],
    'the ledge of boards': [16, 19, 30],
    'the hollow': [28, 43, 36],
    'the canvas of the shelter': [36, 40, 32],
    'the lip': [45, 46, 30],
    'the knoll': [65, 70, 22],
    'the dip, as it comes again': [85, 95, 28],
    'the dry niche': [88, 92, 36],
    'the west half of the dip': [100, 115, 28],
    'the terrace': [118, 125, 25],
    'the landing under the hill': [132, 134, 25],
    'the room under the hill': [141, 149, 28],
    'the crest': [131, 149, 20],
    'the other terrace': [155, 162, 25],
    'the east half of the dip': [165, 180, 28],
    'Last Post': [204, 214, 24],
    'the roof of Last Post': [206, 212, 20],
    'the reeds': [230, 233, 29],
    'the way to the marsh': [234, 239, 28],
    'the nest': [19, 26, 17],
  }
  for (const [name, [from, to, row]] of Object.entries(floors))
    for (let col = from; col <= to; col++) assert.ok(floor(col, row), `${name}, column ${col}`)
  for (let col = 47; col <= 64; col++)
    assert.ok(floor(col, 22 + Math.round(((64 - col) * 8) / 18)), 'the slope at ' + col)
  for (let row = 30; row <= 35; row++) assert.ok(at(44, row) & climb, 'the rope at ' + row)
  for (let row = 24; row < 28; row++) assert.equal(at(239, row) & solid, 0)
})

/** What is designed for a place: column and the row of the floor. */
const kept = {
  'the snail in the first hill': [160, 25],
  'the milestone': [177, 28],
  'the gate': [170, 28],
  'the signpost': [112, 28],
  'the bench, left end': [139, 20],
  'the cup, and the bench, right end': [141, 20],
  'the chimney': [137, 20],
  'the hole for samehill-1': [143, 20],
  'the horn flower': [131, 20],
  'the lamp': [146, 20],
  'the cups on their hooks': [142, 28],
  'the chair with a dent': [145, 28],
  'the radio': [147, 28],
  'the coat and the outline of the window': [149, 28],
  'the chair in the dry niche': [90, 36],
  'the wash-basket': [224, 27],
  'the book of visitors': [207, 24],
  'square:samehill-2, on the canvas': [38, 32],
  'the hole for overflow-5': [36, 36],
  'the table for two': [38, 36],
  'the bench of the lookout': [5, 24],
  'the telescope in the nest': [23, 17],
}

test('Every place that is kept for later has a floor and room for her', () => {
  const { land } = stand(220, 26)
  const at = (col, row) => land.pages.get('now').bits[row * cols + col]
  const wrong = Object.entries(kept).filter(
    ([, [col, row]]) =>
      !(at(col, row) & (solid | ledge)) || [1, 2, 3].some((n) => at(col, row - n) & solid),
  )
  assert.deepEqual(wrong, [])
})
