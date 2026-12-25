import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import places from '../benches/places.js'
import { coils, origin } from '../benches/guide-moving.js'
import { coil } from '../../../src/lands/kit/parts/gates/coil.js'
import { hatch } from '../../../src/lands/kit/parts/gates/hatch.js'
import { reached } from '../../../src/lands/kit/parts/places/reached.js'

const [left, top] = places.at
const size = 16
/** She stands at a column of the bench, on the floor whose first solid row is `row`. */
const start = (col, row, more) =>
  open(places, { x: left + col * size + 8, y: top + row * size, ...more })
const colOf = (h) => (h.x - left) / size
const rowOf = (h) => (h.y - top) / size
const on = (game, name) => !!game.w.on(game.land, name)
/** The same game, saved and loaded: she stands somewhere else then. */
const again = (game, col, row) => start(col, row, { found: [...game.w.found] })

// ---- Ropes

test('Kicked over the edge a rope hangs beside it, and she climbs down and up again', () => {
  const game = start(11, 8)
  const { h, w, run, thing } = game
  assert.ok(!thing('edge-rope').kind.rope(thing('edge-rope')))
  run('')
  assert.equal(w.target(h)?.it.name, 'edge-rope')
  run('use')
  assert.ok(on(game, 'down') && w.kept(thing('edge-rope')))
  run('', 60)
  assert.equal(w.target(h), null, 'it lies there no more')
  run('right', 60, () => !h.ground)
  run('down', 30)
  assert.equal(h.hold?.kind, 'rope')
  run('down', 200)
  assert.ok(h.hold && rowOf(h) > 16, 'at its end she hangs a hand above the ground')
  run('down+jump', 60, () => !!h.ground)
  assert.equal(rowOf(h), 17)
  run('jump+up', 40, () => h.hold?.kind === 'rope')
  assert.equal(h.hold?.kind, 'rope')
  run('up+left', 300, () => !!h.ground)
  assert.equal(rowOf(h), 8)
  assert.ok(colOf(h) < 12)
})

test('Through boards she goes down on it, and up it sets her on them', () => {
  const game = start(20, 8)
  const { h, run } = game
  run('right', 20, () => colOf(h) > 20.6)
  run('use')
  run('', 60)
  run('left', 30, () => colOf(h) < 21.6)
  run('right', 30, () => Math.abs(colOf(h) - 21.5) < 0.2)
  run('down', 200, () => rowOf(h) > 13)
  assert.equal(h.hold?.kind, 'rope')
  run('up', 200, () => !!h.ground)
  assert.equal(rowOf(h), 8)
})

test('Hung on a hook it waits for its signal, falls, and is there when the game is loaded', () => {
  const game = start(24, 17)
  const { h, run, thing } = game
  const it = thing('hook-rope')
  run('', 60)
  assert.equal(it.kind.rope(it), null)
  run('use')
  run('', 90)
  assert.ok(on(game, 'lever'))
  assert.deepEqual(it.kind.rope(it), [left + 33 * size + 8, top + 2 * size, top + 15 * size])
  run('right', 200, () => Math.abs(h.x - it.x) < 4)
  run('jump+up', 40, () => h.hold?.kind === 'rope')
  run('up', 60)
  assert.ok(rowOf(h) < 12)
  const loaded = again(game, 24, 17)
  const there = loaded.thing('hook-rope')
  assert.equal(there.out, there.long, 'without falling once more')
})

test('A coil without a name, or one that nothing ever lets down, is a mistake', () => {
  assert.throws(() => coil({ long: 5 }), /needs an id/)
  assert.throws(() => coil({ id: 'lost', long: 5, hook: true }), /waits for nothing/)
})

test('The ropes of the guide: one is kicked over the edge, the other waits for a friend', () => {
  const at = (col) => origin[0] + col * size + 8
  const { h, w, run, thing } = open(coils, { x: at(3), y: origin[1] + 10 * size })
  const above = h.y
  run('right', 300, () => h.x >= at(12))
  run('use')
  run('', 90)
  run('right', 120, () => h.x >= at(13))
  run('', 60)
  assert.equal(h.y, above + 7 * size, 'in the cellar')
  run('up', 300)
  run('left', 60)
  assert.ok(h.ground && h.y === above, 'and up again')
  assert.ok(!w.kept(thing('shaft-rope')))
})

// ---- Hatches by hand

test('She lifts a flap she stands on, and it stays open', () => {
  const game = start(48, 8, { upon: 'above' })
  const { h, w, run } = game
  run('', 3)
  assert.ok(h.ground === game.thing('above'))
  assert.equal(w.target(h)?.it.name, 'above')
  run('use')
  run('', 90)
  assert.equal(rowOf(h), 13)
  assert.ok(on(game, 'way-down'))
  assert.ok(!again(game, 45, 13).thing('above').solid)
})

test('From below she pushes up the flap with a bolt, and the one with a ring only from above', () => {
  for (const [name, col, gives] of [['above', 48.5, false], ['below', 58.5, true], ['both', 68.5, true]]) {
    const { h, w, run, thing } = start(col, 13)
    assert.equal(w.target(h), null, 'nothing for E down here')
    run('', 5)
    assert.ok(thing(name).solid)
    run('jump', 40)
    assert.equal(thing(name).solid, !gives, name)
  } // prettier-ignore
  const { h, w, run, thing } = start(58, 8, { upon: 'below' })
  run('', 5)
  assert.ok(h.ground === thing('below') && w.target(h) === null)
})

test('With a signal as well, whichever comes first opens it', () => {
  const game = start(64, 8)
  game.w.set(game.land, 'let-in', true)
  game.run('', 5)
  assert.ok(!game.thing('both').solid)
  assert.throws(() => hatch({ opens: 'left' }), /from above, from below/)
})

test('The camera looks at a hatch that opens far away, and not at one that shuts', () => {
  const { w, land, run } = start(5, 8)
  const it = w.add(land, {
    ...hatch({ id: 'far', when: 'far' }),
    x: left + 55 * size,
    y: top + 6 * size,
  })
  const asked = []
  w.glance = (x) => asked.push(x)
  w.set(land, 'far', true)
  run('', 5)
  assert.deepEqual(asked, [it.x])
  it.shown = false
  w.set(land, 'far', false)
  run('', 60)
  assert.ok(it.solid)
  assert.equal(asked.length, 1)
})

// ---- Places

test('She sits down, the world grows quiet, and any key gets her up in front of the seat', () => {
  const { h, w, run, thing } = start(80 + 5, 17)
  const it = thing('stool')
  run('')
  assert.equal(w.target(h)?.it.name, 'stool')
  run('use')
  run('', 200)
  assert.equal(h.hold?.stance, 'sit')
  assert.equal(h.y, it.y - 12)
  assert.equal(h.dir, 1)
  assert.equal(w.quiet, 1)
  run('left', 10)
  assert.ok(!h.hold && h.ground && !h.sit)
  assert.equal(h.y, it.y)
})

test('A seat on something that moves takes her along', () => {
  const { h, run, thing } = start(80 + 22, 17, { upon: 'cradle' })
  run('', 3)
  run('use')
  assert.equal(h.hold?.kind, 'seat')
  const xs = []
  run('', 700, () => void xs.push(h.x - Math.round(thing('cradle').x)))
  assert.ok(xs.slice(5).every((dx) => Math.abs(dx) <= 1))
  assert.equal(h.y, thing('cradle').y - 8 - 12)
  run('jump', 3)
  assert.ok(!h.hold)
  run('', 120)
  assert.ok(h.ground === thing('cradle'))
})

test('With something on her head she stays on her feet', () => {
  const { h, w, run, thing } = start(80 + 5, 17)
  run('', 2)
  w.gear.tools.carry.lift(thing('crate'))
  run('', 3)
  assert.ok(w.carried && w.target(h)?.it.name !== 'stool')
})

test('A place is found once she stands there, not when she flies past or looks through the handheld', () => {
  const game = start(80 + 30, 17)
  const { h, run, thing } = game
  const it = thing('ledge')
  Object.assign(h, { x: it.x, y: it.y - 20, vy: -200, ground: null })
  run('', 4)
  assert.ok(!on(game, 'was-there'))
  run('', 120, () => !!h.ground)
  run('', 2)
  assert.ok(on(game, 'was-there') && game.w.kept(it))
})

test('Where she has to sit, standing about is not enough', () => {
  const { w, h, land, run } = start(80 + 5, 17)
  const it = w.add(land, { ...reached({ id: 'bench', sits: 1 }), x: h.x, y: h.y })
  run('', 200)
  assert.ok(!w.kept(it))
  run('down', 100)
  assert.ok(!w.kept(it))
  run('down', 80)
  assert.ok(w.kept(it))
  run('left', 30)
  const other = w.add(land, { ...reached({ id: 'on-stool', sits: 1 }), x: left + 85 * size, y: h.y })
  run('right', 60, () => w.target(h)?.it.name === 'stool')
  run('use')
  run('', 160)
  assert.ok(w.kept(other), 'a seat counts as well')
  assert.throws(() => reached({}), /needs an id/)
})

test('Voices are heard one after another by whoever stays, and begin again for whoever comes back', () => {
  const { w, h, run } = start(80 + 5, 17)
  const heard = []
  const { say } = w
  w.say = (text, ...rest) => (heard.push(text), say(text, ...rest))
  run('', 400)
  assert.deepEqual(heard, [])
  h.x = left + 111 * size
  run('', 60)
  assert.deepEqual(heard, [])
  run('', 120 * 30)
  assert.deepEqual(heard.slice(0, 4), ['One.', 'Two.', 'Three.', 'One.'])
})

test('A drop falls onto the ground, or onto the crate that stands under it', () => {
  const game = start(80 + 16, 17)
  const { w, land, run, thing } = game
  const [plain, other] = [thing('drip'), thing('onto-crate')]
  const fell = []
  plain.onDrop = (it, _, on) => fell.push([it.foot, on])
  run('', 120 * 5)
  assert.ok(fell.length === 3 || fell.length === 4, String(fell.length))
  assert.deepEqual(fell[0], [top + 17 * size, null])
  assert.equal(plain.top, top + 2 * size)
  assert.ok(!other.fall && other.hit < 0, 'it is dry')
  const onto = []
  other.onDrop = (it, _, on) => onto.push(on?.name)
  w.set(land, 'wet', true)
  run('', 120 * 5)
  assert.ok(onto.length > 0 && onto.every((name) => name === 'crate'))
  assert.equal(other.foot, thing('crate').y - thing('crate').h)
})
