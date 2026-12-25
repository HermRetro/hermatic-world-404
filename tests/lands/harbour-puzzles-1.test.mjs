import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/harbour/index.js'
import { words } from '../../src/lands/harbour/look/flags.js'
import { flown, read } from '../../src/lands/harbour/parts/flags/grammar.js'
import { open } from '../helpers/land.mjs'

// The first half of the harbour's puzzles, played with keys, also in the ways that do not work.
const x = (col) => def.at[0] + 16 * col + 8
const y = (row) => def.at[1] + 16 * row
const col = (h) => Math.floor((h.x - def.at[0]) / 16)
const floor = (h) => Math.round((h.y - def.at[1]) / 16)

// Where she stands to take the line of each mast.
const feet = {
  row: [67, 37],
  lee: [90, 56],
  ada: [105, 18],
  bram: [154, 22],
  hall: [171, 40],
  crown: [219, 12],
  field: [227, 34],
  dock: [235, 52],
}

/** The harbour with her on a square or at the foot of a mast. */
function harbour(at, { on = [], ...more } = {}) {
  const spot = typeof at === 'string' ? feet[at] : at
  const game = open('harbour', { x: x(spot[0]), y: y(spot[1]), ...more })
  const { w, land, h, run } = game
  for (const name of on) w.set(land, name, true, true)
  /** The same land opened again from what it remembers. */
  game.again = (where = at, tools = more.gear) =>
    harbour(where, { gear: tools, found: [...w.found], kept: structuredClone(land.kept) })
  /** A few steps with nothing held between two presses. */
  const press = (key) => {
    run(key, 3)
    run('', 4)
  }
  game.press = press
  /** Takes the line she stands at and hoists a sentence, by keys alone. */
  game.hoist = (mast, text) => {
    const line = game.thing('line-' + mast)
    assert.ok(w.target(h)?.it === line, `she reaches the line of ${mast}, not ${w.target(h)?.it.id}`)
    press('use')
    assert.ok(line.hand, 'it is in her hands')
    const said = text.toLowerCase().split(' ').filter(Boolean)
    for (let n = 0; n < 4; n++) {
      const { clip } = line.hand
      for (let turns = 0; (line.clips[clip] ?? '') !== (said[clip] ?? ''); turns++) {
        assert.ok(turns < 12, `${said[clip]} is on the board`)
        press('right')
      }
      press('down')
    }
    press('up')
    assert.ok(
      run('', 200, () => flown(land, mast)),
      'it flies',
    )
  }
  /** Walks until the middle of her feet is at this column, or something stops her. */
  game.walk = (goal, ticks = 400) => {
    const far = () => x(goal) - h.x
    run(far() > 0 ? 'right' : 'left', ticks, () => Math.abs(far()) < 3)
    run('', 12)
    run('', 200, () => h.ground)
    return Math.abs(far()) < 12
  }
  run('', 10)
  return game
}
const seconds = (n) => n * 120

test('Every pattern of flags is read or answered with a NOT, and none has two meanings', () => {
  const all = [null, ...words]
  let readable = 0
  for (const a of all)
    for (const b of all)
      for (const c of all)
        for (const d of all) {
          const order = read([a, b, c, d])
          if (order) readable++
          const said = [a, b, c, d].filter(Boolean)
          // Where the empty clips are makes no difference.
          assert.deepEqual(order, read([...said, null]))
        }
  assert.ok(readable > 300)
  assert.deepEqual(read(['not', 'she', 'up']), { thing: 'she', except: true, act: 'up', turned: false })
  assert.deepEqual(read(['she', 'not', 'up']), { thing: 'she', except: false, act: 'up', turned: true })
  assert.deepEqual(read(['not', 'not', 'she', 'up']), read(['she', 'up']))
  assert.equal(read(['she', 'kite']), null)
  assert.equal(read(['up']), null)
})

test('A line is hoisted with the keys she walks with, and letting go loses nothing', () => {
  const { w, h, land, thing, hoist, press, run } = harbour('ada')
  const line = thing('line-ada')
  assert.equal(flown(land, 'ada').clips.filter(Boolean).join(' '), 'kettle come')
  hoist('ada', 'ship not come')
  assert.ok(flown(land, 'ada').read.turned && !h.hold)
  run('', seconds(4))
  // Taken down again it is still on the clips.
  press('use')
  assert.equal(line.clips.filter(Boolean).join(' '), 'ship not come')
  press('jump')
  assert.ok(!h.hold && h.ground, 'letting go is no jump')
  // Held keys walk her away and turn nothing.
  run('left', 60)
  assert.ok(h.x < x(105) - 20)
  // Far away from the land everything is as the keepers left it.
  Object.assign(h, { x: land.left - 900 })
  run('', 200)
  assert.equal(line.clips.filter(Boolean).join(' '), 'kettle come')
  assert.ok(w.time > 0)
})

test('A string that bears her carries her up to a ledge she cannot jump to', () => {
  const { w, h, run, press, thing } = harbour([73, 56])
  assert.equal(w.target(h)?.label, 'Untie')
  // Without it the ledge is out of reach.
  run('left', 45)
  run('right+jump', 60)
  run('right', 60)
  assert.equal(floor(h), 56)
  Object.assign(h, { x: x(73), y: y(56), vx: 0, vy: 0 })
  run('', 5)
  press('use')
  assert.ok(w.carried && h.weight() === 0)
  run('left', 60)
  assert.ok(col(h) < 70)
  run('jump', 50)
  run('jump+right', 80, () => h.ground && floor(h) <= 50)
  assert.ok(floor(h) === 50 || floor(h) === 49, 'she is up')
  // Let go it rises away, and the cleat has grown another one.
  press('use')
  assert.ok(!w.carried)
  run('', seconds(9))
  assert.ok(thing('cleat-string').has)
})

test('At most three strings are about, and the first goes home when a fourth is untied', () => {
  const { w, h, land, run, press } = harbour([57, 37])
  for (let n = 0; n < 6; n++) {
    Object.assign(h, { x: x(57), y: y(37), vx: 0, vy: 0 })
    assert.ok(run('', seconds(4), () => w.target(h)?.label === 'Untie'))
    press('use')
    assert.ok(w.carried)
    run('left', 30)
    press('use')
  }
  const out = land.things.filter((it) => it.what === 'balloon' && !it.gone)
  assert.ok(out.length <= 6, out.length + ' balloons')
  run('', seconds(12))
  assert.ok(land.things.filter((it) => it.what === 'balloon' && !it.gone).length <= 3)
})

test('The deck and she weigh the same, and it flies up only without her', () => {
  const game = harbour([71, 50])
  const { w, h, run, press, walk, thing, again } = game
  const pan = thing('pan')
  const crate = thing('pan-crate')
  const rests = pan.y
  const up = () => (rests - pan.y) / 16
  run('right+jump', 20)
  walk(73)
  assert.ok(h.ground === pan, 'she stands on it')
  walk(74)
  press('use')
  assert.ok(w.carried === crate)
  run('', seconds(2))
  assert.ok(up() < 0.1, up() + 'she and the crate are too much')
  // She takes the crate away with her, and the deck flies up without either of them.
  walk(71)
  run('', seconds(5))
  assert.equal(Math.round(up()), 12)
  // The cord brings it back, for as long as it takes to step on. Alone on it she hangs still.
  walk(73)
  run('left', 8)
  press('use')
  assert.ok(!w.carried)
  aboard(game)
  assert.ok(h.ground === pan, 'she caught it at ' + col(h) + ',' + floor(h))
  run('', seconds(6))
  assert.ok(up() < 0.5)
  assert.ok(!w.kept(pan) && again().thing('pan').y === rests)
})

// Pulls the cord beside the ledge and hops on as soon as the deck is there.
function aboard({ w, h, run, press, walk, thing }) {
  const pan = thing('pan')
  walk(78)
  press('left')
  assert.ok(run('left', 60, () => w.target(h)?.label === 'Pull'))
  press('use')
  walk(78)
  assert.ok(run('', seconds(4), () => Math.abs(pan.y - pan.homeY) < 1))
  run('left+jump', 14)
  walk(76)
}

for (const tied of [false, true])
  test(
    'With a string ' + (tied ? 'tied to the deck' : 'in her hands') + ' it lifts her, for good',
    () => {
      const game = harbour([71, 50])
      const { w, h, run, press, walk, thing, again } = game
      const pan = thing('pan')
      const rests = pan.y
      const up = () => (rests - pan.y) / 16
      // The crate goes over the edge.
      run('right+jump', 20)
      walk(74)
      press('use')
      run('left', 8)
      press('use')
      // Down for the string, and up again with it.
      Object.assign(h, { x: x(73), y: y(56), vx: 0, vy: 0 })
      run('', 5)
      press('use')
      walk(67)
      run('jump', 50)
      run('jump+right', 200, () => h.ground)
      assert.equal(floor(h), 50)
      assert.ok(
        run('', seconds(4), () => up() > 11),
        'without the crate it is off',
      )
      aboard(game)
      assert.ok(h.ground === pan)
      if (tied) {
        press('use')
        assert.ok(pan.tied.length === 1 && !w.carried)
      }
      run('', seconds(6))
      assert.equal(Math.round(up()), 12)
      assert.equal(floor(h), 37)
      assert.ok(w.kept(pan), 'somebody ties a second one to it')
      // Another day two weights go up by themselves, with her or without.
      const later = again([71, 50])
      later.run('', seconds(5))
      aboard(later)
      later.run('', seconds(6))
      assert.equal(floor(later.h), 37)
    },
  )
