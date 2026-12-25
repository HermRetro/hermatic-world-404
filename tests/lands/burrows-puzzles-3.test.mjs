import assert from 'node:assert/strict'
import test from 'node:test'
import { names } from '../../src/lands/burrows/parts/dials.js'
import { x, y, at, col, row, walk, reload, go } from '../helpers/burrows.mjs'

// The puzzles 11, 12 and 13 and the last seed, played with keys.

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

test('In the low water she comes up beside the tub, never for good under it', () => {
  for (const keys of ['right', 'down+right']) {
    const game = at(62, 74)
    game.run('', 120)
    game.run(keys, 200)
    for (let i = 0; i < 4 && !(game.h.ground && row(game.h) < 74.1); i++) {
      game.run('right+jump', 60)
      game.run('', 10)
    }
    assert.ok(game.h.ground && row(game.h) < 74.1, keys + ' ' + col(game.h) + ',' + row(game.h))
  }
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
