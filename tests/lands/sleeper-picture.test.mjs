import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { light } from '../../src/lands/sleeper/look/evening.js'
import { besideAt } from '../../src/lands/sleeper/behind/beside.js'
import { go, hookOf, lineOf, stop, wide } from '../../src/lands/sleeper/line.js'

const [left, top] = [6960, -2236]
const second = 120

/** She stands in a column on the floor of a row. */
const stand = (col, row, more = {}) =>
  open('sleeper', { x: left + col * 16 + 8, y: top + row * 16, ...more })

const actor = ({ land }, name) => {
  const { far, close } = land.state.behind
  return [...far, ...close].find((it) => it.name === name || it.name === name + '1')
}

/** Presses E at something she stands beside. */
function press({ run }, ticks = 10) {
  run('use', 2)
  run('', ticks)
}

test('The birds go up when the country starts or stops, and come down again', () => {
  const world = stand(135, 20)
  const { land, run } = world
  run('', 10)
  const { birds } = land.state.folk
  assert.equal(birds.up, 0)
  stop(land)
  run('', second)
  assert.ok(birds.up > 0.9, 'they are in the air')
  run('', 12 * second)
  assert.equal(birds.up, 0)
  go(land)
  run('', second)
  assert.ok(birds.up > 0.9, 'and up again when it goes on')
})

test('Who waits on the hill holds out a hand when the country stands, and sits when she does', () => {
  const { land, run } = stand(345, 34)
  run('', 10)
  const { hitcher } = land.state.folk
  assert.equal(hitcher.hand, 0)
  stop(land)
  run('', 4 * second)
  assert.equal(hitcher.hand, 1)
  run('down', 3 * second)
  assert.equal(hitcher.low, 1)
})

test('The other train is there once the country has stood for a long while, and leaves with it', () => {
  const world = stand(100, 18)
  const { land, run } = world
  const train = actor(world, 'longtrain')
  run('', second)
  stop(land)
  run('', 15 * second)
  assert.ok(!train.here, 'not yet')
  run('', 12 * second)
  assert.ok(train.here, 'now it is there')
  run('down', 4 * second)
  assert.equal(train.cup, 1, 'the cup is lifted while she sits')
  go(land)
  run('', second)
  assert.ok(!train.here)
  stop(land)
  run('', 30 * second)
  assert.ok(!train.here, 'nor does it come back at once')
})

test('The great arrow comes on the third visit, presses a cord, and the country goes on by itself', () => {
  const world = stand(72, 34)
  const { land, run, w } = world
  const arrow = actor(world, 'cursor')
  assert.equal(arrow.comes.from, 3)
  arrow.comes = { rooms: arrow.comes.rooms, once: true, after: 0.1, chance: 1 }
  run('', 12 * second, () => arrow.pressed)
  assert.ok(arrow.pressed, 'it has pressed')
  assert.equal(land.state.stop?.id, 'cursor')
  run('', 3 * second)
  assert.equal(lineOf(land).speed, 0)
  run('', 6 * second)
  assert.equal(land.state.stop, null)
  assert.ok(lineOf(land).speed > 0, 'nobody has to pull again')
  run('', 20 * second)
  assert.ok(w.on(land, 'cursor'))
})

test('A knock on the heating is answered with one more', () => {
  const world = stand(265, 34)
  const { land, run } = world
  const pipe = land.things.find((it) => it.name === 'pipe-265')
  run('', 10)
  press(world)
  press(world)
  assert.equal(pipe.knocks, 2)
  run('', 1.2 * second)
  // The first of three has been given.
  assert.equal(pipe.owed, 2)
  run('', 2 * second)
  assert.equal(pipe.owed, 0)
})

test('A blind keeps the evening out, and lets it in again', () => {
  const world = stand(67, 34)
  const { land, run } = world
  run('', 10)
  press(world, second)
  assert.equal(land.state.blinds['65,33'], 1)
  press(world, second)
  assert.equal(land.state.blinds['65,33'], 0)
})

test('With reduced motion whoever lives on the country stands beside a carriage, not between two', () => {
  const { land, run } = stand(60, 34)
  for (let n = 0; n < 40; n++) {
    run('', 60)
    for (const letter of land.kept.order.replace('x', '')) {
      const x = besideAt(land, letter, true)
      if (x !== null) assert.equal((x - land.left) % wide, 0)
      assert.ok(hookOf(land, letter) >= 0)
    }
  }
})

test('The evening falls in below the windows of a carriage, and nothing does from inside the hill', () => {
  const world = stand(60, 34)
  const { land, w } = world
  const line = lineOf(land)
  const bars = (letter) => {
    line.phi = (hookOf(land, letter) + 9) * wide
    let count = 0
    const ctx = { globalAlpha: 1, fillRect: () => count++ }
    // The view of a carriage at the tail, all of it.
    light(ctx, { land, w, t: 0, ox: land.left + wide, oy: land.top + 320, W: 600, H: 320 })
    return count
  }
  assert.ok(bars('h') > 20)
  assert.equal(bars('t'), 0)
})

test('What stands on the long floor answers E', () => {
  const van = stand(27, 34)
  press(van)
  const brake = van.land.things.find((it) => it.name === 'hand-brake')
  assert.ok(brake.angle > 0)
  van.run('', 5 * second)
  assert.equal(brake.pace, 0)

  const cold = stand(90, 34)
  press(cold, second)
  const chest = cold.land.things.find((it) => it.name === 'ice-chest')
  assert.equal(chest.lid, 1)
  press(cold, second)
  assert.equal(chest.lid, 0)

  const mail = stand(147, 34)
  const stamp = mail.land.things.find((it) => it.name === 'stamp')
  const before = stamp.letters
  press(mail, second)
  assert.equal(stamp.letters, before + 1)
})
