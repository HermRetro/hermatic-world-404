import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { explore } from '../../tools/lands/explore.mjs'
import { load } from '../../tools/lands/read.mjs'
import { faults } from '../../tools/lands/whole.mjs'
import { ledge, solid } from '../../src/lands/kit/tiles.js'

const edge = await load('edge')
const [left, top] = edge.def.at
const cols = 240
/** The middle of a column, on the floor of a row. */
const place = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const squareOf = ({ x, y }) => [Math.floor((x - left) / 16), Math.floor((y - top - 1) / 16)]

/** She stands on the ground, or on a slab that is at home there. */
function stand(col, row, more) {
  const world = open('edge', { ...place(col, row), ...more })
  world.run('', 5)
  Object.assign(world.h, place(col, row), { vx: 0, vy: 0 })
  world.run('', 5)
  return world
}

test('The openings of the edge lie where its neighbours expect them', () => {
  const said = faults([edge])
  // Finds, people and signals come after the ground. Whatever else is said here is about the ground.
  assert.deepEqual(
    said.filter((line) => !/^edge (has no|never sets) /.test(line)),
    [],
  )
})

// ---- measures that puzzles and jumps depend on

const { land: ground } = stand(20, 34)
const bits = (col, row, page = 'now') => ground.pages.get(page).bits[row * cols + col]

/** What is promised or designed for a place: column, the row of the floor, and the page if it is the old one. */
const kept = {
  'square:edge-1, below its hole': [97, 50],
  'square:edge-2, below the pipe': [105, 88],
  'square:edge-4, by the bed of the guest room': [64, 22, 'then'],
  'hole:unfinished-2': [12, 34],
  'girl:edge': [198, 34, 'then'],
  'page:nell-8, in the guest room': [66, 22, 'then'],
  'page:visitors-2, under the seat at the end of the road': [90, 34],
  'the milestone': [7, 34],
  'the road sign': [31, 34],
  "the Lodger's table, with odd:edge": [18, 46],
  'the lens stand': [88, 34],
  'the night lamp': [93, 34],
  "the seat of the lantern, at the road's end": [90, 34],
  'the chalk stone in the Horn tunnel': [63, 34],
  'the chalk stone of the Keys': [68, 73],
  'the chalk stone on the Porch': [87, 56],
  'the chalk stone on the island': [168, 44],
  'the rick of hay': [117, 72],
  "Somebody's Chair and its stone": [134, 61],
  'Ori at his bench': [90, 50],
  "the stranger's bed": [55, 88],
  "the stranger's hat stand": [63, 88],
  'the bath tub with the tenth glove': [86, 88],
  'the last grass, in pencil': [234, 52],
}

test('Every place that is kept for later has a floor and room for her', () => {
  const wrong = Object.entries(kept).filter(([, [col, row, page]]) => {
    const under = bits(col, row, page) & (solid | ledge)
    const above = [1, 2, 3].filter((n) => bits(col, row - n, page) & solid)
    // A hole for a loose square may be deeper than she is tall.
    return !under || (above.length && col !== 12)
  })
  assert.deepEqual(wrong, [])
})

test('What later parts are built on has its exact place and size', () => {
  const thick = (col, row) => (bits(col, row) & solid) > 0
  const floors = {
    'the paving up to the end of the road': [52, 96, 34],
    'the terrace': [84, 97, 50],
    'the porch': [84, 89, 56],
    'the top of the needle that the house slides on': [128, 145, 61],
    'the halt': [96, 103, 88],
    'the rock with the hay': [112, 127, 72],
    'the floor of the eye': [203, 216, 49],
    'the lower road of the keys, near end': [47, 50, 73],
    'the lower road of the keys, far end': [67, 70, 73],
  }
  for (const [name, [from, to, row]] of Object.entries(floors))
    for (let col = from; col <= to; col++)
      assert.ok(thick(col, row) && !thick(col, row - 1), `${name}, column ${col}`)
  // The slot of the letterbox, four high in the western face, and the open air before it.
  for (let row = 79; row <= 82; row++) for (let col = 91; col <= 118; col++) assert.ok(!thick(col, row))
  assert.ok(thick(113, 78) && thick(112, 83))
  // The lip of the island, with nothing below it but a back.
  assert.ok(thick(155, 59) && !thick(155, 64))
  // The way of the coach, and of the sheet that crosses the sky.
  for (const [col, row] of [
    [140, 55],
    [117, 55],
    [110, 62],
    [104, 78],
  ])
    assert.ok(!thick(col, row), `free for the coach at ${col},${row}`)
})

// ---- where she can get

/** Where nobody can stand yet, and why. */
const later = {
  '4,1': 'the queue and the ninth note, which are on the old page only: with the handheld',
  '5,1': 'the Landing on top of the needle: only by glider',
  '5,3': 'the flanks of the needle and of the last step',
}
/** The guest room: only a stone through its slot brings its floor down. The explorer does not throw. */
const thrown = ['guest', 'candle', 'bunk', 'edge-4', 'page:nell-8', 'guest-window', 'bounce']
/** What waits on the Landing. */
const flownTo = [
  'strip',
  'landing-cup',
  ...['birds', 'cup-2', 'flag', 'kettle', 'mat'].map((name) => 'landing-' + name),
]
/** Behind the door with a star on it, which wants its key. */
const starred = ['sky:stars', 'star-bucket', 'telescopes']
/** In the air between the stones of the bridge, for nobody to touch. */
const inAir = ['crumbs']
// What opens from below and stays open; the explorer does not push with her head. Tested by itself further down.
const pushed = ['hatch', 'keys']

/** Where slabs take her that somebody steers, which the explorer does not: see the flights further down. */
const flown = [place(156, 43), place(48, 52)].map(({ x, y }) => [x, y])
// It does not find the first leap from the back in the White either. The test of the White does.
const onBack = (node) => node.ride?.name === 'holder'

// The same with each tool, with all of them, from the other end and from the ledge in the hall was tried by hand
// when the ground was made. It takes minutes, for there is a great deal of air to fall through here.
test('With no tool she gets everywhere from the road, and out again', () => {
  const result = explore(edge.def, { from: 'left', also: flown, on: pushed, seconds: 600 })
  assert.ok(result.seconds < 600, 'there was time enough to try everything')
  // Below the last rock is the White, where she is wound back.
  const lost = result.lost.filter((node) => !onBack(node)).map(squareOf)
  assert.deepEqual(
    lost.filter(([, row]) => row < 97),
    [],
  )
  // What stands on the old page only is for the handheld, and what is hidden only makes a sound.
  const missed = result.missed.filter((it) => it.era !== 'then' && !it.hidden).map((it) => it.name)
  assert.deepEqual([...new Set(missed)].sort(), [...thrown, ...flownTo, ...starred, ...inAir].sort())
  const never = result.rooms.filter(({ all, been }) => all && !been).map(({ room }) => String(room.at))
  assert.deepEqual(
    never.filter((name) => !later[name]),
    [],
  )
})

test('From the old road she runs in over the hillocks without a jump, as far as the Horn', () => {
  const { h, run } = stand(1, 34)
  run('right', 900, () => h.x > place(56, 0).x)
  assert.ok(h.x > place(56, 0).x && h.y === place(0, 34).y, 'she is at ' + squareOf(h))
})

test('A bell lifts the town that lies in the White, and it settles again', () => {
  const { land, run, thing, h } = stand(94, 88)
  const town = land.state.behind.far.find((it) => it.act.name === 'landed')
  h.x = thing('shelf-bell').x
  run('', 60)
  assert.ok(town.lifts.every((one) => one === 0))
  run('use', 2)
  run('', 540)
  assert.ok(town.lifts.every((one) => one === 1))
  run('', 720)
  assert.ok(town.lifts.every((one) => one === 0))
})

// ---- the ground that leaves

const resting = (it) => ['lies', 'gone', 'heeds'].includes(it.mode)

/** She stands on a slab so far out that it leans by this much, and goes wherever that takes it. */
function fly(name, lean, more) {
  const world = open('edge', { ...place(20, 34), ...more })
  world.run('', 2)
  const it = world.thing(name)
  Object.assign(world.h, { x: it.x + lean * (it.w / 2 - 8), y: it.y - 16, vx: 0, vy: 0 })
  world.run('', 5400, () => resting(it))
  return { ...world, it }
}

/** Where a flight may end, and how she goes on from there: columns and rows from and to. */
const ends = {
  doormat: [[44, 42, 57, 44, 'the cave of the bell']],
  lodger: [[13, 43, 28, 46, "the Lodger's room, with a bell and a door"]],
  swallows: [[44, 52, 79, 58, 'the hall, with a bell and two ways out']],
  guest: [[52, 32, 74, 34, 'the tunnel through the Horn']],
  porch: [
    [
      64,
      80,
      127,
      89,
      'the home of the stranger, the Shelf before it, or the slot in the rock above that',
    ],
    [105, 69, 130, 72, 'the rock with the hay, from which one falls to the Shelf'],
  ],
  horn: [
    [72, 12, 82, 16, 'back against the Horn, two steps below its top'],
    [72, 21, 80, 24, 'a step in the face of the Horn, with the road below it'],
    [64, 32, 97, 34, 'the road, or the tunnel through the Horn'],
    [84, 48, 124, 50, "the terrace, or Ori's own ground"],
    [97, 40, 124, 46, 'the roof of the hut'],
    [120, 58, 150, 61, 'the needle with the chair, and its slab down to the hay'],
    [100, 33, 176, 47, 'the bridge or the island'],
    [105, 66, 130, 72, 'the rock with the hay'],
    [84, 80, 127, 88, 'the Shelf'],
  ],
}

test('Wherever a slab may take her she can go on from there', () => {
  for (const [name, places] of Object.entries(ends))
    for (let n = -5; n <= 5; n++) {
      const { it, h } = fly(name, n / 5)
      const [col, row] = squareOf(h)
      const at = `${name} at lean ${n / 5}: ${it.mode}, she is at ${col},${row}`
      // Gone into the White she is wound back to where she last stood.
      if (it.mode !== 'lies') {
        assert.ok(h.ground, at)
        continue
      }
      const end = places.find(([a, b, c, d]) => col >= a && col <= c && row >= b - 1 && row < d)
      assert.ok(end, at)
    }
})

test('A bell brings a slab home along its own way, with her on it, and it does not leave again by itself', () => {
  const { it, h, w, run, thing } = fly('doormat', 0)
  assert.equal(it.mode, 'lies')
  const bell = thing('cave-bell')
  run('right', 200, () => Math.abs(h.x - bell.x) < 8)
  run('use', 2)
  run('left+jump', 70, () => h.x < it.x + 20)
  run('', 40)
  assert.ok(w.rests(h.ground, it), 'she is on it again in time')
  run('', 600, () => it.mode === 'home')
  assert.equal(it.mode, 'home')
  assert.deepEqual(squareOf(h)[1], 33)
  run('', 240)
  assert.equal(it.mode, 'home')
  // Only once it has been empty.
  run('right', 120, () => h.x > it.x + 60)
  run('', 10)
  run('left', 120, () => h.x < it.x + 10)
  run('', 240)
  assert.notEqual(it.mode, 'home')
})

test('The far end of the swallows takes her to the ledge, their middle does not', () => {
  const { h, w, run, thing } = open('edge', place(57, 44))
  run('', 2)
  const it = thing('swallows')
  Object.assign(h, { ...place(64, 45), vx: 0, vy: 0 })
  run('', 900, () => it.x - it.w / 2 < place(52, 0).x + 16 || resting(it))
  run('left+jump', 90)
  assert.deepEqual(squareOf(h), [squareOf(h)[0], 51])
  assert.ok(squareOf(h)[0] <= 50 && h.ground && !w.rests(h.ground, it))
})

test('Whoever runs over the keys lays the floor below them, and the lid at its end opens', () => {
  const { h, w, land, run, thing } = stand(49, 65)
  run('right', 240, () => h.x > place(69, 0).x)
  assert.equal(squareOf(h)[1], 64)
  run('', 240)
  for (let n = 0; n < 8; n++) {
    const it = thing('key-' + n)
    assert.equal(it.mode, 'lies')
    assert.ok(Math.abs(it.y - place(0, 74).y) <= 2, `key ${n} fills the trough`)
  }
  assert.ok(w.on(land, 'keys'))
  // Down the boards and back over them.
  run('right', 60)
  run('', 60)
  h.x = place(68, 0).x
  h.y = place(0, 73).y
  run('left', 420, () => h.x < place(47, 0).x)
  assert.ok(h.x < place(47, 0).x + 8, 'she walks back: ' + squareOf(h))
  run('left', 20)
  run('', 200)
  assert.ok(h.y > place(0, 75).y, 'and through the lid: ' + squareOf(h))
})

test('The lids over the hatch and the home of the stranger open from below, the crawl from the west', () => {
  for (const [signal, col, row, out] of [
    ['hatch', 41, 36, 34],
    ['keys', 45, 76, 73],
  ]) {
    const { h, w, land, run } = stand(col, row)
    assert.ok(w.on(land, signal), signal)
    for (let n = 0; n < 4 && h.y > place(0, out).y + 2; n++) run('right+jump', 70)
    assert.ok(h.y <= place(0, out).y + 2, `${signal}: she is at ${squareOf(h)}`)
  }
  const { h, run } = stand(26, 46)
  run('right', 120)
  run('use', 2)
  run('right', 600, () => h.x > place(38, 0).x)
  assert.ok(h.x > place(38, 0).x, 'she is at ' + squareOf(h))
})

test("Ori's house stays as long as the pin is in, and then it reaches the needle", () => {
  const { it, h, run } = fly('house', 0)
  run('', 600)
  assert.equal(it.mode, 'home')
  assert.ok(h.ground)
  const flown = open('edge', place(20, 34))
  flown.w.set(flown.land, 'pin', true, true)
  flown.run('', 2)
  const house = flown.thing('house')
  Object.assign(flown.h, { x: house.x + house.w / 2 - 24, y: house.y - 16, vx: 0, vy: 0 })
  // It leaves for whoever sits down out there.
  flown.run('down', 5400, () => resting(house))
  assert.equal(house.mode, 'lies')
  assert.equal(Math.round(house.y), Math.round(place(0, 61).y))
})

// ---- the White

test('Under the island there is something to stand on, and past it whoever falls is wound back', () => {
  const back = stand(180, 60)
  back.run('', 200)
  assert.ok(back.h.ground && back.h.y < place(0, 66).y, 'she is at ' + squareOf(back.h))
  // Up the boards in the face of the island, and onto it.
  back.run('left', 300, () => back.h.x < place(174, 0).x)
  back.run('', 20)
  for (let n = 0; n < 6; n++) {
    back.run('jump', 50)
    back.run('', 50)
  }
  back.run('left+jump', 90)
  assert.ok(back.h.ground && back.h.y <= place(0, 45).y, 'she is at ' + squareOf(back.h))
  const { h, run } = stand(126, 72)
  run('right', 60, () => !h.ground && h.y > place(0, 74).y)
  assert.ok(!h.ground)
  run('', 1200, () => !!h.ground)
  assert.ok(h.ground && h.y <= place(0, 72).y + 2, 'she is at ' + squareOf(h))
})

test('The stones of the bridge hang from the far end, three at first, and all of them once it is done', () => {
  const at = (land, col, row) => land.pages.get('now').bits[row * cols + col] & solid
  const { land, w, run } = stand(20, 34)
  assert.ok(at(land, 141, 45) && at(land, 133, 45) && !at(land, 129, 45) && !at(land, 100, 35))
  land.kept.hung = 'hk'
  run('', 5)
  assert.ok(at(land, 125, 44) && !at(land, 121, 43))
  w.set(land, 'bridge', true, true)
  run('', 5)
  assert.ok(at(land, 100, 35) && at(land, 121, 43))
})

test('She can walk over the finished bridge and on to the last step', () => {
  const { h, w, land, run, thing } = stand(94, 34)
  w.set(land, 'bridge', true, true)
  // The stone that lay in her way on the island hangs in it.
  land.kept.hung = 'i'
  run('', 40)
  // Over the island, the stones behind its kerb, and through the eye.
  run('right', 1)
  leap({ h, w, run, thing }, 170, 7)
  leap({ h, w, run, thing }, 204, 7)
  leap({ h, w, run, thing }, 236, 16)
  assert.ok(h.x > place(235, 0).x, 'she is at ' + squareOf(h))
})

/** Runs to the right as far as a column, and hops wherever the ground ends, with so many steps of the button. */
function leap({ h, w, run, thing }, col, held) {
  const slab = thing('island')
  for (let n = 0; n < 1800 && h.x < place(col, 0).x; n++) {
    const gap = h.ground && !w.rests(h.ground, slab) && !w.plane.filled(h.x + 6, h.y - 12, h.y + 20)
    run(gap ? 'right+jump' : 'right', gap ? held : 1)
  }
}
