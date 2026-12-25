import assert from 'node:assert/strict'
import test from 'node:test'
import burrows from '../../src/lands/burrows/index.js'
import { names } from '../../src/lands/burrows/parts/dials.js'
import { upright } from '../../src/lands/burrows/parts/pattern.js'
import { open } from '../helpers/land.mjs'

// Puzzles 8 to 14, played with keys.
const x = (col) => burrows.at[0] + 16 * col + 8
const y = (floor) => burrows.at[1] + 16 * floor
const at = (col, floor, more = {}) => open('burrows', { x: x(col), y: y(floor) - 2, ...more })
const col = (h) => (h.x - burrows.at[0]) / 16
const row = (h) => (h.y - burrows.at[1]) / 16
/** Runs to a column of the land and stands still there. */
function walk({ h, run }, to, most = 900) {
  const goal = x(to)
  const way = goal > h.x ? 'right' : 'left'
  assert.ok(run(way, most, () => (way === 'right' ? h.x >= goal - 3 : h.x <= goal + 3)), 'to ' + to + ': ' + col(h) + ',' + row(h)) // prettier-ignore
  run('', 12)
}
/** One jump, held to the top, that goes to the side only as far as a column. */
function hop({ h, run }, to) {
  const goal = x(to)
  const way = goal > h.x ? 'right' : 'left'
  run(way + '+jump', 86, () => (way === 'right' ? h.x >= goal - 6 : h.x <= goal + 6))
  run('jump', 40, () => h.vy > 0)
  run('', 60)
}
/** Loads the game as it was saved now, and sets her down there. */
function reload(game, c, floor) {
  const saved = [...game.w.found]
  const { kept } = structuredClone(game.w.memories())
  game.w.restore(saved, kept)
  Object.assign(game.h, { x: x(c), y: y(floor) - 2, vx: 0, vy: 0, ground: null })
  game.run('', 30)
}

test('8: she lights the way for the moths, they cover the lamp, and up the caps she comes to the flap', () => {
  const game = at(133, 55)
  const { h, w, land, run, thing } = game
  const caps = land.things.filter((it) => it.shy)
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
  assert.ok(w.on(land, 'moths') && land.things.filter((it) => it.shy).every((one) => one.open === 1))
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
  Object.assign(h, { x: x(20), y: y(76) - 2 })
  run('', 60)
  put(game)
  Object.assign(h, { x: x(140), y: y(15) - 2 })
  run('', 1600)
  Object.assign(h, { x: x(20), y: y(76) - 2 })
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

const go = ({ h, run }, c, floor) => {
  Object.assign(h, { x: x(c), y: y(floor) - 2, vx: 0, vy: 0, ground: null })
  run('', 40)
}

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
  go(game, 20, 76)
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

test('13: with the main open the tub carries her up to the shelf, and without it nothing does', () => {
  const dry = at(67, 74)
  const low = dry.thing('tub').y
  dry.run('', 60)
  dry.run('down', 900)
  assert.equal(dry.w.carried, null)
  assert.ok(Math.abs(row(dry.thing('burrows-2')) - 68) < 0.2, 'it sleeps on')
  dry.run('jump', 60)
  assert.ok(!dry.w.found.has('square:burrows-2'))
  const game = at(57, 73, { found: ['on:waterworks/main'] })
  const { w, h, run, thing } = game
  run('', 500)
  assert.ok(thing('tub').y < low - 60, 'it floats up here')
  // Out onto the bank, on to the tub, and up through the boards.
  run('right+jump', 60)
  run('', 30)
  run('right', 200, () => col(h) > 64.5)
  for (let i = 0; i < 6 && h.ground !== thing('tub'); i++) {
    run('right+jump', 60, () => h.x > thing('tub').x - 6)
    run('', 40)
  }
  assert.ok(h.ground === thing('tub'), 'on the tub ' + col(h) + ',' + row(h))
  run('jump', 60)
  run('', 40)
  assert.ok(Math.abs(row(h) - 68) < 0.1, 'on the shelf ' + col(h) + ',' + row(h))
  run('down', 400)
  assert.ok(w.found.has('square:burrows-2'), 'it wakes')
  // It follows her to the ward, and the bed is whole.
  go(game, 101, 72)
  run('', 600)
  assert.ok(w.found.has('home:burrows-2'))
})

test('13: she swims across the full bath both ways, and out of it', () => {
  const game = at(57, 73, { found: ['on:waterworks/main'] })
  const { h, run } = game
  run('', 500)
  run('right+jump', 60)
  run('', 30)
  const dry = (way, c) => () => h.ground && (way > 0 ? col(h) > c : col(h) < c)
  run('right', 700, () => col(h) > 71)
  for (let i = 0; i < 8 && !dry(1, 73)(); i++) run('right+jump', 60, dry(1, 73))
  assert.ok(col(h) > 73 && row(h) < 72.2, col(h) + ',' + row(h))
  run('left', 900, () => col(h) < 60.8)
  for (let i = 0; i < 8 && !dry(-1, 60)(); i++) run('left+jump', 60, dry(-1, 60))
  assert.ok(col(h) < 60 && row(h) < 73.2, col(h) + ',' + row(h))
})

/** Takes the stone from the cupboard's door, and stands before the slow root or the tub with it. */
function fetch(game, to) {
  walk(game, 128.6)
  game.run('right', 20)
  game.run('use', 4)
  game.run('', 20)
  assert.equal(game.w.carried?.name, 'doorstop')
  walk(game, to)
  game.run('use', 4)
  game.run('', 10)
}

test('11: a stone that comes later pulls her up through the rock, and a loose board leads out', () => {
  const game = at(126, 72, { gear: ['handheld'] })
  const { h, w, run, thing } = game
  run('', 60)
  fetch(game, 121)
  assert.equal(w.carried, null)
  walk(game, 128)
  run('use', 700, () => thing('tub-11').has)
  assert.ok(h.old && row(h) > 71.8, 'she waits in the cage')
  run('use', 480, () => thing('tub-11').part === 1)
  run('use', 20)
  assert.ok(Math.abs(row(h) - 65) < 0.1, 'up: ' + row(h))
  run('', 40)
  assert.ok(!h.old && Math.abs(row(h) - 65) < 0.1, 'and it is a room: ' + row(h))
  walk(game, 125)
  assert.ok(!w.found.has('on:burrows/pantry'))
  run('left', 120)
  run('', 30)
  assert.ok(w.found.has('on:burrows/pantry'))
  run('right', 60, () => row(h) > 66)
  run('', 200)
  assert.ok(row(h) > 65.5, 'down: ' + row(h))
  // From now on one gets in and out.
  reload(game, 123, 72)
  run('jump', 30)
  run('jump+up', 60, () => h.hold)
  run('up', 700, () => row(h) < 64.6)
  assert.ok(row(h) < 65, 'back in: ' + row(h))
})

test('11: by hand the cage is gone at once, and it comes back for whoever takes the stone out', () => {
  const game = at(126, 72, { gear: ['handheld'] })
  const { h, w, run, thing } = game
  run('', 60)
  fetch(game, 125)
  const [tub, cage] = [thing('tub-11'), thing('cage')]
  assert.equal(tub.has?.name, 'doorstop')
  walk(game, 128)
  run('use', 500, () => tub.part === 1)
  run('use', 30)
  assert.ok(row(cage) < 65.1 && row(h) > 71.9, 'it hangs over her')
  run('', 30)
  walk(game, 124)
  run('use', 4)
  assert.equal(w.carried?.name, 'doorstop')
  run('', 400)
  assert.ok(row(cage) > 71.9)
  // What weighs too little stays lying in it, and she goes nowhere.
  assert.equal(tub.has, null)
})

test('11: whoever lets go half way up is let out at the top, and nobody is left in the rock', () => {
  const game = at(126, 72, { gear: ['handheld'] })
  const { h, run, thing } = game
  run('', 60)
  fetch(game, 121)
  walk(game, 128)
  run('use', 1000, () => row(h) < 67.5)
  run('', 400)
  assert.ok(!h.old, 'the window has closed')
  assert.ok(row(h) < 65.1 || row(h) > 71.9, row(h) + '')
  // Low in the shaft it is air today, and she only comes down again.
  const again = at(126, 72, { gear: ['handheld'] })
  again.run('', 60)
  fetch(again, 121)
  walk(again, 128)
  again.run('use', 1000, () => row(again.h) < 70.5)
  again.run('', 200)
  assert.ok(!again.h.old && row(again.h) > 71.9, row(again.h) + '')
  // Nobody has to leave the stone there: a saved game has it back at the cupboard.
  reload(again, 126, 72)
  assert.equal(again.thing('tub-11').has, null)
  assert.ok(Math.abs(col(again.thing('doorstop')) - 130.5) < 0.1)
  assert.equal(thing('tub-11').part, 1)
})

/** Turns the four dials of the archive to these names and pulls the handle. */
function file(game, wanted) {
  const { run, land } = game
  for (const [n, name] of wanted.entries()) {
    walk(game, 23.2 + 1.25 * n)
    for (let k = 0; k < 12 && names[land.kept.dials[n]] !== name; k++) {
      run('use', 3)
      run('', 12)
    }
    assert.equal(names[land.kept.dials[n]], name)
  }
  walk(game, 21.9)
  run('use', 3)
  // The box thinks about it first.
  run('', 150)
}

test('12: filed by the wrong name nothing opens, and she is told how many were right', () => {
  const game = at(26, 70)
  const { w, run, thing } = game
  run('', 60)
  // What everybody tries first: the ship is a boat, the sleeper a house, and so on.
  file(game, ['boat', 'mouse', 'wave', 'house'])
  const it = thing('filing')
  assert.equal(it.told?.right, 1)
  assert.ok(!w.found.has('on:burrows/archive'))
  // Asked too often, and left in the middle: nothing gets stuck, and the dials stay as she left them.
  for (let n = 0; n < 6; n++) run('use', 3) && run('', 9)
  run('', 800)
  assert.equal(it.told, null)
  reload(game, 26, 70)
  assert.deepEqual(
    game.land.kept.dials.map((n) => names[n]),
    ['boat', 'mouse', 'wave', 'house'],
  )
  file(game, ['key', 'boat', 'wave', 'house'])
  assert.equal(thing('filing').told?.right, 3)
})

test('12: key, boat, wave and mouse open the archive for good', () => {
  const game = at(26, 70)
  const { h, w, run } = game
  run('', 60)
  file(game, ['key', 'boat', 'wave', 'mouse'])
  assert.ok(w.found.has('on:burrows/archive'))
  // The dials hold now.
  walk(game, 24)
  run('use', 3)
  run('', 120)
  assert.deepEqual(
    game.land.kept.dials.map((n) => names[n]),
    ['key', 'boat', 'wave', 'mouse'],
  )
  walk(game, 26.4)
  run('right', 14)
  run('right+jump', 60)
  run('right', 90, () => col(h) > 34)
  assert.ok(col(h) > 34 && Math.abs(row(h) - 69) < 0.1, 'in: ' + col(h) + ',' + row(h))
  // And out again, over the way down.
  run('left', 200, () => col(h) < 31.4)
  run('left', 100, () => row(h) > 72)
  assert.ok(row(h) > 70 || col(h) < 28, col(h) + ',' + row(h))
  reload(game, 34, 69)
  assert.ok(w.found.has('on:burrows/archive'))
})

test('14: the seed behind the wall wants the foot of the great root, and nothing else will do', () => {
  const game = at(5, 32, { found: ['on:burrows/sock'] })
  const { h, w, run, thing } = game
  run('', 60)
  walk(game, 2.4)
  run('use', 4)
  run('', 20)
  assert.equal(w.carried?.name, 'last-seed')
  // Laid down here it only lies there, and forgotten it is back in its jar.
  run('down', 10)
  run('down+use', 4)
  run('', 200)
  assert.ok(!thing('last-seed').gone && !w.found.has('on:burrows/bloom'))
  const again = at(5, 32, { found: ['on:burrows/sock'] })
  again.run('', 60)
  walk(again, 2.4)
  again.run('use', 4)
  again.run('', 20)
  // Carried across the hall, which has tests of its own.
  Object.assign(again.h, { x: x(74), y: y(56) - 2, vx: 0, vy: 0, ground: null })
  again.run('', 40)
  walk(again, 79)
  assert.ok(!again.w.found.has('on:burrows/bloom'), 'not before she lets go of it')
  again.run('use', 4)
  again.run('', 200)
  assert.ok(again.w.found.has('on:burrows/bloom') && again.w.found.has('burrows/bloom'))
  assert.ok(again.thing('bloom').flowers.length > 90)
  reload(again, 74, 56)
  assert.ok(again.thing('bloom').since < 0, 'in flower at once')
  again.run('', 60)
  assert.ok(!h.ride)
})
