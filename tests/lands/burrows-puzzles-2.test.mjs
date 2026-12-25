import assert from 'node:assert/strict'
import test from 'node:test'
import { upright } from '../../src/lands/burrows/parts/pattern.js'
import { x, y, at, col, row, walk, hop, reload, go } from '../helpers/burrows.mjs'

// The puzzles 8, 9, 10 and 14, played with keys.

test('8: she lights the way for the moths, they cover the lamp, and up the caps she comes to the flap', () => {
  const game = at(133, 55)
  const { h, w, land, run, thing } = game
  const caps = land.things.filter((it) => it.shy && it.open !== undefined)
  run('', 60)
  assert.ok(caps.every((one) => one.open < 0.75))
  walk(game, 131)
  run('use', 5)
  assert.equal(w.carried?.name, 'spare-lantern')
  // Up over the boards to the shelf.
  walk(game, 131)
  run('left', 10)
  run('left+jump', 60)
  run('', 40)
  assert.ok(row(h) < 52.2, 'on the boards: ' + col(h) + ',' + row(h))
  run('left+jump', 70)
  run('', 30)
  assert.ok(thing('moths').goal, 'the moths have noticed')
  run('', 240)
  // With them down again and on to the lamp.
  walk(game, 132)
  run('', 200)
  walk(game, 136)
  assert.ok(
    run('', 900, () => thing('moths').settled),
    'they stay with hers',
  )
  run('', 200)
  // She brings her own light along, and nothing is won.
  walk(game, 139)
  run('right+jump', 60)
  run('right', 20)
  run('', 200)
  assert.ok(caps[0].open < 0.75, 'folds before her lantern')
  // Back and set down at the other end.
  walk(game, 143.3)
  run('left+jump', 70)
  walk(game, 134)
  run('down+use', 3)
  run('', 20)
  assert.equal(w.carried, null)
  walk(game, 139)
  run('right+jump', 60)
  run('', 240)
  assert.ok(w.on(land, 'moths'))
  assert.ok(caps.every((one) => one.open === 1))
  walk(game, 146)
  for (const [to, floor] of [
    [146, 53],
    [149, 50],
    [146, 47],
    [151.5, 45],
  ]) {
    if (to === 146 && floor === 53) run('jump', 60)
    else hop(game, to)
    run('', 30)
    assert.ok(Math.abs(row(h) - floor) < 0.2, 'up to ' + floor + ': ' + col(h) + ',' + row(h))
  }
  reload(game, 146, 56)
  run('', 200)
  assert.ok(
    w.on(land, 'moths') &&
      land.things.filter((it) => it.shy && it.open !== undefined).every((one) => one.open === 1),
  )
})

const lift = ({ run, w }, what) => {
  run('use', 4)
  run('', 30)
  assert.equal(w.carried?.what, what, 'lifted')
}
/** Sets down what she carries, one square before her. */
const put = ({ run, w }) => {
  run('down+use', 3)
  run('', 50)
  assert.equal(w.carried, null)
}

test('9: pots in the wrong order make some tune, five in the right one undo the knots', () => {
  const game = at(47, 74)
  const { w, h, land, run, thing } = game
  const gate = () => land.things.find((it) => it.when === 'kitchen')
  const carry = (from, to) => {
    walk(game, from)
    lift(game, 'pot')
    walk(game, to)
    put(game)
  }
  run('', 120 * 14)
  assert.ok(!w.on(land, 'kitchen') && gate().kind.box(gate()))
  assert.equal(thing('kitchen').told.right, false)
  walk(game, 44.4)
  carry(45, 46.6)
  carry(49, 46.3)
  walk(game, 42.5)
  carry(43, 48)
  // The two from elsewhere, as if she had brought them.
  for (const [id, c] of [['pot-4', 42], ['pot-5', 44]])
    Object.assign(thing(id), { x: x(c), y: y(74), vy: 0, under: null, pose: 0 }) // prettier-ignore
  run('', 20)
  walk(game, 45)
  carry(44, 43.7)
  carry(42, 41.7)
  assert.deepEqual(land.kept.pots.map((one) => one.slice(-1)), [4, 5, 3, 2, 1].map(String)) // prettier-ignore
  run('', 120 * 22)
  assert.ok(w.on(land, 'kitchen') && !gate().kind.box(gate()))
  reload(game, 47, 74)
  assert.deepEqual(land.things.filter((it) => it.what === 'pot').map((it) => Math.round(col(it) - 0.5)).sort(), [41, 43, 45, 47, 49]) // prettier-ignore
  // One she takes away for good comes home, and nothing is shut again.
  walk(game, 49)
  lift(game, 'pot')
  Object.assign(h, { x: x(22), y: y(76) - 2 })
  run('', 60)
  put(game)
  Object.assign(h, { x: x(140), y: y(15) - 2 })
  run('', 1600)
  Object.assign(h, { x: x(22), y: y(76) - 2 })
  run('', 30)
  Object.assign(h, { x: x(47), y: y(74) - 2 })
  run('', 60)
  assert.ok(land.kept.pots[4] === '' && Math.round(col(thing('pot-1')) - 0.5) === 43)
  assert.ok(!gate().kind.box(gate()))
})

test('9: the tune from her handheld lays the table too', () => {
  const game = at(47, 74)
  const { w, h, land, run } = game
  run('', 30)
  w.call('tune:evergreen', h.x, h.y - 20, h, 300)
  run('', 600)
  assert.ok(w.on(land, 'kitchen'))
})

test('10: a feather out of the free bed goes up the grey root, he sneezes, the cork flies, and he turns', () => {
  const game = at(102, 72)
  const { w, h, land, run, thing } = game
  run('', 60)
  walk(game, 98.5)
  lift(game, 'feather')
  assert.ok(land.things.some((it) => it.n === 0 && it.wake) || land.things.some((it) => it.up > 0), 'the ward is up') // prettier-ignore
  // Dropped in the worst place it is found on the pillow again.
  go(game, 107, 72)
  run('', 240)
  put(game)
  go(game, 22, 76)
  run('', 400)
  go(game, 102, 72)
  walk(game, 98.5)
  lift(game, 'feather')
  // Over the sill and down to the grey mouth.
  go(game, 56, 73)
  walk(game, 52.2)
  put(game)
  const root = land.things.find((it) => it.id === 'burrows/grey-root')
  assert.ok(
    run('', 1200, () => root.inside?.load.what === 'feather'),
    'it is drawn in as he breathes',
  )
  assert.ok(
    run('', 3000, () => w.on(land, 'sneeze')),
    'he sneezes',
  )
  assert.ok(!w.on(land, 'giant'))
  reload(game, 47, 74)
  assert.ok(w.on(land, 'sneeze'))
  assert.ok(
    run('', 2400, () => w.on(land, 'giant')),
    'he turns',
  )
  run('', 60)
  assert.ok(land.state.turned)
  reload(game, 47, 74)
  assert.ok(land.state.turned)
})

test('10: by hand at his nose, while she stands in his way he waits, and the cork is hers', () => {
  const game = at(14, 90)
  const { w, h, land, run, thing } = game
  run('', 60)
  assert.equal(w.carried, null)
  const feather = thing('feather')
  w.gear.tools.carry.lift(feather)
  run('', 200)
  assert.ok(!w.on(land, 'sneeze') && thing('nose').t < 0, 'on her head it does nothing')
  put(game)
  assert.ok(run('', 900, () => w.on(land, 'sneeze')))
  // Where his shoulder is going to be.
  go(game, 33, 88)
  assert.ok(!run('', 2400, () => w.on(land, 'giant')) || land.state.turned)
  go(game, 2, 92)
  assert.ok(run('', 900, () => w.on(land, 'giant')))
  assert.ok(!thing('nose') || !w.meets(thing('nose')))
})

test('10: she walks to his nose with the feather, and E before his face is enough', () => {
  const game = at(56, 90)
  const { w, h, land, run, thing } = game
  run('', 60)
  w.gear.tools.carry.lift(thing('feather'))
  walk(game, 20, 1500)
  walk(game, 15)
  run('left', 60)
  run('use')
  assert.equal(w.carried, null)
  assert.ok(
    run('', 900, () => w.on(land, 'sneeze')),
    'he sneezes at ' + col(h),
  )
})

test('10: once he has turned she walks from his beard over his chest and back', () => {
  const game = at(20, 92, { found: ['on:burrows/sneeze', 'on:burrows/giant'] })
  game.run('', 60)
  assert.ok(game.land.state.turned)
  walk(game, 50)
  walk(game, 20)
})

test('10: the lullaby alone is enough', () => {
  const game = at(4, 93)
  const { w, h, land, run } = game
  run('', 60)
  w.call('tune:lullaby', h.x, h.y - 20, h, 300)
  assert.ok(run('', 1200, () => w.on(land, 'giant')))
  assert.ok(w.on(land, 'sneeze'))
  run('', 200)
  assert.ok(land.state.turned && row(h) < 94)
})

const n = (r, c) => (r - 1) * 8 + c - 1

test('the beans look out of a drawer that was never quite shut, and there is always one more', () => {
  const game = at(16, 32)
  const { w, h, land, run, thing } = game
  run('', 60)
  walk(game, 7.4)
  lift(game, 'seed')
  assert.equal(w.carried.sort, 'bean')
  walk(game, 14)
  put(game)
  run('', 60)
  walk(game, 7.4)
  lift(game, 'seed')
  // Laid back where it was, it is the only one there.
  put(game)
  run('', 200)
  // Down is one row lower than standing.
  run('down', 40)
  run('down+use', 4)
  run('', 60)
  assert.equal(thing('cabinet').open[n(8, 2)], false)
  reload(game, 16, 32)
  assert.equal(thing('cabinet').open[n(8, 2)], false)
})

/** Shuts or opens one drawer with E, standing, bent down or out of a jump, from the floor or a drawer. */
function pull(game, r, c) {
  const { h, run, thing } = game
  const [box, goal] = [thing('cabinet'), n(r, c)]
  const there = () => box.aim === goal
  const edge = box.x - 64 + (c - 0.5) * 16
  const steer = () => (h.x < edge - 4 ? 'right' : h.x > edge + 4 ? 'left' : '')
  const before = box.open[goal]
  const press = (keys) => {
    run((keys ? keys + '+' : '') + 'use', 2)
    run('', 50)
    return box.open[goal] !== before
  }
  const leap = () => {
    let first = true
    for (let i = 0; i < 80 && !there(); i++) {
      const way = steer()
      run(first || h.vy < 0 ? (way ? way + '+jump' : 'jump') : way, 1)
      first = false
    }
    return there() && press('')
  }
  // From up here there is no walking to it.
  if (row(h) < 31.9 && leap()) return true
  for (let turn = 0; turn < 4; turn++) {
    for (let i = 0; i < 200 && steer(); i++) run(steer(), 1)
    run('', 10)
    if (there()) return press('')
    run('down', 30)
    if (there()) return press('down')
    run('', 8)
    if (leap()) return true
    run('', 40)
  }
  return false
}
/** Taps her down through drawers to the floor. */
const down = ({ h, run }) => {
  for (let i = 0; i < 9 && row(h) < 31.9; i++) {
    run('down', 3)
    run('', 40)
  }
}

/** Up through the open drawers of the middle, as far as they go. */
const climb = ({ h, run, thing }) => {
  const middle = thing('cabinet').x - 8
  for (let turn = 0; turn < 4 && row(h) > 27.1; turn++) {
    for (let i = 0; i < 100 && Math.abs(h.x - middle) > 4; i++) run(h.x < middle ? 'right' : 'left', 1)
    run('jump', 60)
    run('', 60)
  }
}

test('14: the band on his foot, turned upright, opens the wall beside the cabinet', () => {
  const game = at(10, 32, { found: ['on:burrows/giant', 'burrows/sleeper'] })
  const { w, h, land, run, thing } = game
  run('', 60)
  const box = thing('cabinet')
  assert.ok(pull(game, 8, 2), 'the beans are shut')
  const wanted = upright.flatMap((line, r) => line.flatMap((on, c) => (on ? [[r + 1, c + 1]] : [])))
  assert.equal(wanted.length, 26)
  for (const [r, c] of wanted.toReversed()) {
    if (r > 2) down(game)
    else climb(game)
    assert.ok(!w.on(land, 'sock'))
    assert.ok(pull(game, r, c), 'R' + r + 'C' + c + ' from ' + col(h) + ',' + row(h))
  }
  assert.ok(w.on(land, 'sock'))
  // Afterwards they are drawers again, and the wall stays open.
  down(game)
  assert.ok(pull(game, 7, 3))
  assert.ok(w.on(land, 'sock'))
  reload(game, 10, 32)
  walk(game, 2)
  assert.ok(col(h) < 3)
})
