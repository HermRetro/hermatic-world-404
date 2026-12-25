import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/deadair/index.js'
import { tune } from '../../src/lands/deadair/channels.js'

// Dead Air, puzzles 3 to 7, played as somebody would who does not know them yet: right, wrong, and left in the
// middle.
const X = (col) => def.at[0] + 16 * col
const Y = (row) => def.at[1] + 16 * row
const colOf = (x) => (x - def.at[0]) / 16
const rowOf = (y) => (y - def.at[1]) / 16

/** She stands on the floor of a row, with the knob where a player has turned it. */
function there(col, floor, knob, more = {}) {
  const world = open('deadair', { x: X(col) + 8, y: Y(floor) - 2, ...more })
  const { w, h, land, run } = world
  tune(land, w, knob)
  run('', 60)
  const place = () => `${colOf(h.x).toFixed(1)},${rowOf(h.y).toFixed(1)}`
  const find = (name) => land.things.find((it) => it.name === name)
  function walk(col, ticks = 900) {
    const way = X(col) > h.x ? 'right' : 'left'
    const done = () => (way === 'right' ? h.x >= X(col) : h.x <= X(col))
    assert.ok(run(way, ticks, done), `walks to ${col}: ${place()}`)
    run('', 1)
  }
  const use = () => {
    run('use', 1)
    run('', 1)
  }
  return { ...world, place, find, walk, use }
}

test('Quite Still: the walkers go while she stands, and one of them bears her over', () => {
  const { h, w, run, find, place } = there(53, 60, 3)
  const walkers = [0, 1, 2].map((n) => find('walker-' + (n + 1)))
  assert.ok(walkers.every(Boolean))
  const one = () => walkers.find((it) => it.mode === 'waits' && Math.abs(it.x - X(57)) < 20)
  assert.ok(run('', 3000, one), walkers.map((it) => it.mode + colOf(it.x)).join(' '))
  assert.ok(
    run('right', 200, () => h.x > X(54)),
    place(),
  )
  run('right+jump', 30)
  run('', 40)
  const mine = one()
  assert.ok(w.rests(h.ground, mine), place())
  const from = h.x
  run('', 600)
  assert.ok(h.x > from + 150, 'it goes: ' + place())
  // Each step stops it.
  const before = mine.x
  for (let i = 0; i < 12; i++) run(i % 2 ? 'right' : 'left', 8)
  assert.ok(mine.x - before < 12, String(mine.x - before))
  assert.ok(
    run('', 1500, () => mine.mode === 'arrived'),
    place(),
  )
  run('', 600)
  assert.equal(mine.mode, 'arrived', 'it waits until she is off')
  run('right', 60)
  run('right+jump', 60)
  run('right', 30)
  run('', 30)
  assert.ok(h.ground && rowOf(h.y) === 56, place())
  assert.ok(w.found.has('deadair/walker-1'), [...w.found].join(' '))
})

test('Quite Still: whoever fidgets, falls or turns the knob on the way only has to walk back up', () => {
  const { h, w, land, run, find, place } = there(55, 60, 3)
  const walkers = [1, 2, 3].map((n) => find('walker-' + n))
  // Running about, she never sees one go.
  run('right', 5)
  const before = walkers.map((it) => it.x)
  for (let i = 0; i < 20; i++) run(i % 2 ? 'right' : 'left', 25)
  assert.deepEqual(
    walkers.map((it) => it.x),
    before,
  )
  const one = () => walkers.find((it) => it.mode === 'waits' && Math.abs(it.x - X(57)) < 20)
  assert.ok(run('', 3000, one))
  run('right+jump', 30)
  run('', 700)
  const mine = w.awake.find((it) => w.rests(h.ground, it))
  assert.ok(walkers.includes(mine), place())
  // Another programme: no walker, no back, and a long way down.
  tune(land, w, 1)
  run('', 400)
  assert.ok(h.ground && rowOf(h.y) > 58, place())
  tune(land, w, 3)
  run('', 200)
  assert.ok(walkers.every((it) => !it.gone))
  assert.ok(!w.found.has('deadair/walker-1'))
  // Nobody stands inside of anything.
  assert.ok(!w.plane.filled(h.x, h.y - 30, h.y - 2), place())
})

const birds = (find, side) => find('birds-' + side)

test('Starlings: the thump of a leap sends the picture one on, and the next step is there', () => {
  const { h, land, run, find, place } = there(141, 28, 4)
  const right = birds(find, 'right')
  assert.equal(right.up, null)
  // From the right side, as somebody comes up: the last step of the Quiz, and nothing after it.
  h.x = X(154)
  h.y = Y(31) - 40
  run('', 60)
  assert.ok(h.ground && rowOf(h.y) === 31, place())
  const upAt = right.up
  assert.ok(upAt !== null || run('left+jump', 60, () => right.up !== null), 'a landing frightens them')
  assert.equal(land.state.shown, 'now')
  // They come back by themselves, and with them the Quiz.
  run('', 120 * 9)
  assert.equal(right.up, null)
  assert.equal(land.state.shown, 'quiz')
  assert.ok(h.y < Y(34) + 4, place())
})

test('Starlings: over the rod on the left one crawls, and who runs falls, and climbs again', () => {
  for (const [keys, falls] of [
    ['left', true],
    ['left+down', false],
  ]) {
    const { h, land, run, find, place } = there(135, 28, 4)
    const left = birds(find, 'left')
    run(keys, 1800, () => h.x < X(123) || h.y > Y(31))
    assert.equal(h.y > Y(31), falls, keys + ' ' + place())
    assert.equal(left.up !== null, falls)
    assert.equal(land.state.shown, falls ? 'now' : 'quiz')
    if (!falls) continue
    run('', 120 * 10)
    assert.ok(h.ground, place())
    assert.equal(land.state.shown, 'quiz')
  }
})

test('Starlings: a thing thrown past them does the same', () => {
  const { land, run, find } = there(135, 28, 4)
  const chair = find('chair-left')
  Object.assign(chair, { x: X(130), y: Y(25), vx: -220, vy: 0, page: undefined })
  run('', 30)
  assert.ok(birds(find, 'left').up !== null)
  assert.equal(land.state.shown, 'now')
})

test('Still Hands: a step sends the goose down, a hand does not', () => {
  const { h, w, run, find, place, walk, use } = there(91, 72, 3)
  const goose = find('goose')
  const valve = find('valve-n')
  // Too early: the goose sits.
  use()
  assert.ok(!w.carried)
  const rises = () => goose.pose === 'looks'
  // Walking up and down she never leaves it.
  for (let i = 0; i < 24; i++) {
    run(i % 2 ? 'left' : 'right', 24)
    assert.ok(!rises())
  }
  walk(92.6)
  assert.ok(run('', 1500, rises), 'she gets up when all is still: ' + place())
  // One step, and that was that.
  run('left', 10)
  assert.ok(!rises())
  assert.ok(run('', 1500, rises))
  run('', 60)
  use()
  assert.ok(w.carried === valve, place())
  assert.ok(w.found.has('deadair/goose'))
  // It is warm, and it comes along. Another programme takes nothing out of her hands.
  tune(find('goose').land, w, 1)
  run('', 200)
  assert.ok(w.carried === valve)
})

test('Still Hands: anything round is good enough for a goose', () => {
  const { h, w, run, find, use } = there(91, 72, 3)
  const [goose, valve] = [find('goose'), find('valve-n')]
  const rises = () => goose.pose === 'looks'
  run('right', 100, () => Math.abs(h.x - goose.x) < 12)
  assert.ok(run('', 1500, rises))
  run('', 60)
  use()
  assert.ok(w.carried === valve)
  // Now she sits on nothing. Given back, it lies there as before.
  assert.ok(run('', 2000, rises), goose.pose)
  run('', 60)
  use()
  assert.ok(!w.carried)
  run('', 60)
  assert.ok(goose.has === valve)
  assert.ok(Math.abs(valve.x - goose.x) < 2)
})

test('A Chair Too Few: nobody gives up his lamp who can sit', () => {
  const { h, w, land, run, find, place, walk, use } = there(76, 68, 2)
  const [lamp, valve] = [find('kitchen-lamp'), find('valve-s')]
  const [left, right] = [find('chair-left'), find('chair-right')]
  const mode = () => land.state.kitchen.mode
  assert.equal(mode(), 'evening')
  walk(77.6)
  use()
  assert.ok(!w.carried, 'he is reading')
  // Her chair, while she is at the kettle.
  walk(80.4)
  assert.ok(run('', 2600, () => land.state.kitchen.turn > 1 && land.state.kitchen.turn < 9))
  use()
  assert.ok(w.carried === right, place() + ' ' + w.carried?.name)
  run('', 60)
  assert.equal(mode(), 'polite')
  // Anywhere but at the table.
  walk(88)
  run('down+use', 1)
  run('', 60)
  assert.ok(!w.carried, w.carried?.name)
  assert.equal(right.page, 'serial')
  walk(78)
  use()
  assert.ok(w.carried === valve, place() + ' ' + w.carried?.name)
  assert.ok(w.found.has('deadair/kitchen-lamp'))
  run('', 200)
  assert.equal(mode(), 'polite')
  assert.ok(left.page === 'serial' && !left.moved)
})

test('Sunny Spells: a wall only keeps out who is outside when it comes', () => {
  const { h, w, land, run, find, place, walk, use } = there(86, 54, 4)
  const valve = find('valve-w')
  use()
  assert.ok(w.on(land, 'clap'), 'the word lights up')
  walk(98)
  assert.ok(
    run('', 600, () => land.state.shown === 'now'),
    'the birds of the hall have had enough',
  )
  run('', 40)
  assert.ok(rowOf(h.y) === 54 && !w.plane.filled(h.x, h.y - 30, h.y - 2), place())
  run(h.x < valve.x ? 'right' : 'left', 60, () => Math.abs(h.x - valve.x) < 8)
  use()
  assert.ok(w.carried === valve, place())
  // The walls go again by themselves.
  assert.ok(run('', 1500, () => land.state.shown === 'quiz'))
  walk(90)
})

test('What she carries stays where she puts it down, on the programme of that moment, and in the save', () => {
  const first = there(77, 68, 2)
  const { h, w, land, run, find, use } = first
  // The reader is out of his chair as soon as the other one is gone.
  const right = find('chair-right')
  run('right', 200, () => h.x > X(80.4))
  assert.ok(run('', 2600, () => land.state.kitchen.turn > 1 && land.state.kitchen.turn < 9))
  use()
  assert.ok(w.carried === right)
  run('right', 400, () => h.x > X(88))
  run('down+use', 1)
  run('', 120)
  assert.ok(!w.carried)
  const [x, y] = [right.x, right.y]
  // On another programme it is not there, on its own it is again.
  tune(land, w, 1)
  run('', 60)
  assert.ok(!w.here(right, false))
  tune(land, w, 2)
  run('', 60)
  assert.ok(w.here(right, false))
  const again = there(70, 60, 2, { kept: structuredClone(land.kept) })
  const same = again.find('chair-right')
  assert.ok(Math.abs(same.x - x) < 2 && Math.abs(same.y - y) < 2, `${colOf(same.x)},${rowOf(same.y)}`)
  assert.equal(same.page, 'serial')
  assert.equal(again.land.state.kitchen.mode, 'polite')
})

test('Whoever stops for today with a valve on her head finds it at her feet', () => {
  const { w, land, run, find } = there(92, 72, 3)
  assert.ok(run('', 1500, () => find('goose').pose === 'looks'))
  run('', 60)
  run('use', 1)
  assert.ok(w.carried === find('valve-n'))
  run('left', 30)
  run('', 130)
  const again = there(70, 60, 3, { kept: structuredClone(land.kept), found: [...w.found] })
  const valve = again.find('valve-n')
  assert.ok(Math.abs(valve.x - w.hero.x) < 20 && Math.abs(valve.y - w.hero.y) < 20)
  assert.ok(!again.find('goose').has)
})

test('A valve that fell out of the land is back in its place', () => {
  const { run, find } = there(92, 72, 3)
  const valve = find('valve-w')
  const home = [valve.x, valve.y]
  Object.assign(valve, { x: X(-60), y: Y(20), moved: true, page: undefined })
  run('', 130)
  assert.deepEqual([valve.x, valve.y], home)
  assert.equal(valve.page, 'now')
})

test('A chair carried down to the hall is no use to the two, and brought back it is', () => {
  const { land, run, find } = there(77, 68, 2)
  const right = find('chair-right')
  const home = right.x
  Object.assign(right, { x: X(70), y: Y(76) - 1, moved: true })
  run('', 60)
  assert.equal(land.state.kitchen.mode, 'polite')
  const left = find('chair-left')
  Object.assign(left, { x: X(74), y: Y(76) - 1, moved: true })
  run('', 200)
  assert.equal(land.state.kitchen.mode, 'dance')
  assert.ok(find('reader').away && find('cook').away, 'they dance')
  Object.assign(right, { x: home - 6, y: Y(68) - 1 })
  Object.assign(left, { x: X(74) + 6, y: Y(68) - 1 })
  run('', 60)
  assert.equal(land.state.kitchen.mode, 'evening')
  assert.equal(right.x, home)
})

/** Goes to a floor between two columns, with a leap where it is higher or something is in the way. */
function goes({ h, run, place }, [c0, c1], floor, limit = 1500) {
  const middle = (X(c0) + X(c1 + 1)) / 2
  const there = () => h.ground && rowOf(h.y) === floor && h.x > X(c0) - 4 && h.x < X(c1 + 1) + 4
  for (let n = 0; n < limit && !there(); n++) {
    const way = Math.abs(middle - h.x) < 5 ? '' : middle > h.x ? 'right' : 'left'
    const higher = rowOf(h.y) > floor && Math.abs(middle - h.x) < 130
    const leaps = h.ground ? higher : h.vy < 0
    run([way, leaps && 'jump'].filter(Boolean).join('+'), h.ground && higher ? 2 : 1)
  }
  assert.ok(there(), `to ${c0}-${c1},${floor}: she is at ${place()}`)
}

test('Starlings: from the floor of The Aerials up to the deck, by both flocks', () => {
  const world = there(144, 36, 4)
  const { h, land, run, find } = world
  goes(world, [146, 147], 34)
  goes(world, [152, 155], 31)
  if (find('birds-right').up === null) run('right', 8)
  if (find('birds-right').up === null) run('left', 16)
  assert.ok(find('birds-right').up !== null, 'they are up')
  goes(world, [148, 151], 29)
  goes(world, [142, 145], 28)
  goes(world, [134, 137], 28)
  // It is not over yet: on the left one has to wait for the Quiz and be quiet.
  assert.ok(run('', 1500, () => land.state.shown === 'quiz'))
  assert.ok(run('left+down', 1800, () => h.x < X(125)))
  assert.equal(land.state.shown, 'quiz')
  goes(world, [120, 123], 26)
  goes(world, [122, 123], 23)
  goes(world, [128, 131], 22)
  goes(world, [130, 131], 19)
  goes(world, [128, 131], 16)
})
