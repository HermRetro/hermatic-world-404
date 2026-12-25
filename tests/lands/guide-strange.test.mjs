import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import bench, { along, middle } from './benches/guide-strange.js'
import { spot } from './guide-strange-rooms.js'

// Every recipe of docs/parts/strange.md once, from its door to what it promises, with her own keys.

const kit = ['key', 'fork', 'lens', 'ink'].map((one) => 'item:' + one)
const play = (name, col, more = {}) => {
  const game = open(bench, { ...spot(name, col), ...more })
  game.run('', 40)
  return { ...game, name }
}
const seconds = (n) => Math.round(n * 120)
const place =
  (it, more = 0) =>
  () =>
    Math.abs(it.x - more) < 6
/** She walks to a square of the room and stands there. */
function go(game, col, most = 6) {
  const { h, run, name } = game
  const { x } = name ? spot(name, col) : along(col)
  run(x > h.x ? 'right' : 'left', seconds(most), place(h, x))
  run('', 40)
  return Math.abs(h.x - x) < 30
}
const on = ({ w, land }, name) => !!w.on(land, name)
/** The same land out of the save. */
const again = (game, col) => play(game.name, col, { found: [...game.w.found] })
const has = ({ w }, id) =>
  w.found.has('guide-strange/' + id) || [...w.found].some((one) => one.endsWith(id))

test('A find lies in rock that lets her in', () => {
  const game = play('hidden', 26)
  assert.ok(game.land.veils.length === 1 && !game.land.veils[0].found)
  go(game, 35)
  assert.ok(game.land.veils[0].found)
  assert.ok(has(game, 'button'))
  assert.ok(again(game, 26).land.veils[0].open === 1)
})

test('The bridge is only there while she looks through the handheld', () => {
  const game = play('bridge', 11, { gear: ['handheld'] })
  const { h, run, events } = game
  run('use', 40)
  assert.ok(h.old)
  run('use+right', seconds(6), place(h, spot('bridge', 29).x))
  run('', 60)
  assert.ok(!h.old && h.ground && !events.includes('rewind'))
  go(game, 38)
  assert.ok(has(game, 'shell'))
})

test('A lever turns the room to its other page, and the crate and she come up with the ground', () => {
  const game = play('rising', 5)
  const { h, run, thing, land } = game
  run('use')
  run('', 60)
  assert.ok(land.state.up)
  const box = thing('box')
  assert.ok(Math.round(box.y) === spot('rising', 0, 13).y, String(box.y))
  run('right+jump', 60)
  go(game, 16)
  assert.ok(Math.round(h.y) === spot('rising', 0, 13).y)
  run('right+jump', 60)
  run('right+jump', 60)
  go(game, 27)
  run('right+jump', 90)
  assert.ok(h.y <= spot('rising', 0, 11).y, 'on the ledge')
})

test('A wall that hums opens for good, and is open after loading', () => {
  const game = play('cracked', 17, { found: kit })
  const { run, land } = game
  go(game, 18.5)
  run('use')
  run('', seconds(3))
  assert.ok(land.state.cracked)
  go(game, 38)
  assert.ok(has(game, 'bolt'))
  const loaded = again(game, 17)
  go(loaded, 30)
  assert.ok(loaded.h.x > spot('cracked', 28).x)
})

test('A loose square mends the wall, and that opens the gate', () => {
  const game = play('missing', 14)
  const { run, thing } = game
  run('down', seconds(30), () => thing('brick').trusts)
  go(game, 23)
  assert.ok(run('', seconds(15), () => on(game, 'mended')))
  run('', 120)
  go(game, 38)
  assert.ok(has(game, 'spoon'))
  assert.ok(on(again(game, 30), 'mended'))
})

test('A step in ink leads onto the ledge', () => {
  const game = play('drawn', 18, { found: kit })
  const { h, run } = game
  go(game, 22.5)
  run('use')
  run('', seconds(2))
  run('jump', 1)
  run('jump+right', 50)
  run('', 60)
  assert.ok(h.ground && h.y < spot('drawn', 0).y - 20, 'on the step')
  run('jump+right', 60)
  run('', 60)
  go(game, 32)
  assert.ok(has(game, 'stamp'))
})

test('The lamp, the glass and the eye open a gate together', () => {
  const game = play('beamed', 9, { found: kit })
  const { run } = game
  go(game, 8.4)
  run('use')
  run('', seconds(1.5))
  assert.ok(!on(game, 'seen'), 'it looks up first')
  run('use')
  assert.ok(run('', seconds(4), () => on(game, 'seen')))
  run('', 120)
  go(game, 38)
  assert.ok(has(game, 'marble'))
})

test('The gate stays long enough, and the lever behind it keeps it open', () => {
  const game = play('wound', 5, { found: kit })
  const { run } = game
  run('use')
  assert.ok(run('', seconds(2), () => on(game, 'wound')))
  go(game, 31)
  run('use')
  run('', seconds(8))
  assert.ok(!on(game, 'wound') && on(game, 'stays'))
  assert.ok(go(game, 20))
})

test('A door opens to the croak of a frog that she has recorded', () => {
  const game = play('croaked', 11, { gear: ['handheld'] })
  const { run, w, thing } = game
  run('down', 60)
  run('down+use', seconds(4), () => w.found.has('recorded:croak'))
  assert.ok(w.found.has('recorded:croak'))
  run('', 60)
  go(game, 22)
  run('use', 6)
  run('', seconds(2))
  assert.ok(thing('ear').open > 0.9)
  go(game, 38)
  assert.ok(has(game, 'whistle'))
})

test('A tune found on a tape opens the flower and the gate', () => {
  const game = play('bloomed', 4, { gear: ['handheld'] })
  const { run, w } = game
  go(game, 16)
  assert.ok(w.found.has('tape:lullaby'))
  run('use', 6)
  assert.ok(run('', seconds(5), () => on(game, 'open')))
  run('', 120)
  go(game, 38)
  assert.ok(has(game, 'feather'))
})

test('Three pipes in the right order open the gate', () => {
  const game = play('chord', 3)
  const { run, thing } = game
  const pipes = thing('pipes')
  for (const n of [2, 0, 1]) {
    const x = pipes.x + (n - 1) * pipes.gap
    run(x > game.h.x ? 'right' : 'left', 200, () => Math.abs(game.h.x - x) < 3)
    run('', 30)
    run('use')
    run('', 40)
  }
  assert.ok(run('', seconds(3), () => on(game, 'chord')))
  run('', 120)
  go(game, 38)
  assert.ok(has(game, 'thimble'))
})

test('Only light makes the doorway sharp', () => {
  const game = play('blurred', 10)
  const { h, run, w } = game
  go(game, 24, 3)
  assert.ok(h.x < spot('blurred', 20).x, 'a wall without light')
  go(game, 6)
  run('use')
  run('', 60)
  assert.ok(w.carried)
  go(game, 38, 8)
  assert.ok(has(game, 'tooth'))
})

test('The great square goes home and stays there', () => {
  const game = play('flown', 7)
  const { run, thing } = game
  run('use')
  assert.ok(run('', seconds(20), () => on(game, 'pane-home')))
  run('', 60)
  const { x, y } = thing('pane')
  assert.ok(thing('window').filled, 'its hole is closed')
  const later = again(game, 7)
  const loaded = later.thing('pane')
  assert.ok(loaded.x === x && loaded.y === y && later.thing('window').filled)
})

test('The fan sinks the fog', () => {
  const game = play('fogged', 5)
  const { run, land } = game
  run('use')
  run('', seconds(4))
  assert.ok(land.state.sunk === 128)
  go(game, 38)
  assert.ok(has(game, 'coin'))
})

test('In the snow the ground goes while she sits still, and she still stands on it', () => {
  const game = play('snowed', 5)
  const { run, w } = game
  run('down', seconds(3))
  assert.ok(w.quiet === 1)
  go(game, 38)
  assert.ok(has(game, 'star'))
})

test('The hall has no end until its lever is thrown', () => {
  const game = open(bench, { ...middle, found: [] })
  const { h, w, land, run } = game
  run('', 30)
  run('right', seconds(20))
  assert.ok(w.shifted !== 0 && h.x < bench.at[0] + 2 * 1280 + 60)
  const lamp = land.things.filter((it) => it.name.endsWith('/l') && it.kind.use && it.y > h.y - 40)
  const near = () => lamp.some((it) => Math.abs(it.x - h.x) < 8 && it.sets === 'awake')
  assert.ok(run('right', seconds(10), near))
  run('', 30)
  run('use')
  run('', 30)
  assert.ok(w.on(land, 'awake'))
  run('right', seconds(25), () => has(game, 'acorn'))
  assert.ok(has(game, 'acorn'))
})

// ---- the examples

const example = (col, more = {}) => {
  const game = open(bench, { ...along(col), ...more })
  game.run('', 40)
  return game
}
const uses = [
  [44, 'running'],
  [50, 'jar-open'],
  [58.6, 'shines'],
  [73, 'table'],
  [104, 'rung'],
  [250, 'tiled'],
  [256, 'read'],
  [262, 'arrived'],
]
for (const [col, signal] of uses)
  test(`E answers at the example that sets ${signal}`, () => {
    const game = example(col, { found: kit })
    game.run('use')
    assert.ok(game.run('', seconds(5), () => on(game, signal)))
  })

test('What only wants company comes round when she sits by it', () => {
  for (const [col, signal] of [
    [180, 'water'],
    [273, 'struck'],
    [282, 'flown'],
  ]) {
    const game = example(col)
    assert.ok(
      game.run('down', seconds(8), () => on(game, signal)),
      String(signal),
    )
  }
})

test('The arrow clicks the lamp, and the curve carries her', () => {
  const game = example(172)
  assert.ok(!game.thing('lit').on)
  game.run('use')
  game.run('', 30)
  assert.ok(game.thing('lit').on)
  const { h, run, thing } = example(5)
  run('jump', 60)
  run('', 60)
  assert.ok(h.ground === thing('bough'))
  assert.ok(Math.abs(h.y - (along(0).y - 40)) < 3)
})

test('She turns over and back', () => {
  const { h, run } = example(18)
  run('use')
  run('', 200)
  assert.ok(h.turned && h.ground && h.y < along(0).y - 100)
})

test('The guide shows nothing that is not played here', () => {
  const file = (name) => readFileSync(new URL(name, import.meta.url), 'utf8')
  const plain = (text) => text.replace(/\/\/ prettier-ignore/g, '').replace(/[\s,]/g, '')
  const played = plain(file('./benches/guide-strange.js') + file('./guide-strange-rooms.js'))
  const blocks = [...file('../../docs/parts/strange.md').matchAll(/```js\n([^]*?)```/g)]
  assert.ok(blocks.length > 20)
  for (const [, block] of blocks)
    for (const part of block.split(/\n\s*\n/))
      assert.ok(played.includes(plain(part)), 'nobody has played:\n' + part)
})
