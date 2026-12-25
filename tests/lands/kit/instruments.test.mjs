import assert from 'node:assert/strict'
import test from 'node:test'
import { cost } from '../../helpers/cost.mjs'
import { open } from '../../helpers/land.mjs'
import bench from '../benches/instruments.js'
import { hand } from '../../../src/lands/kit/parts/loads/load.js'
import {
  beam,
  beamAt,
  drain,
  keyhole,
  lensRing,
  outline,
  rings,
} from '../../../src/lands/kit/parts/instruments/index.js'
import { outlined } from '../../../src/lands/kit/parts/instruments/outline.js'

const [left, top] = bench.at
/** A spot in the bench: a square, counted from its upper left corner. */
const at = (col, row = 16) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const colOf = (h) => (h.x - left) / 16
const all = ['item:key', 'item:fork', 'item:lens', 'item:ink']
// One step, so that the things around her are awake.
function start(col, row, found = all) {
  const game = open(bench, { ...at(col, row), found })
  game.run()
  return game
}
const on = (game, name) => !!game.w.on(game.land, name)
/** What E would do here, in the word the button shows. */
const offer = ({ w, h }) => {
  const it = w.target(h)
  return it ? [it.it.name.split('/').at(-1), it.label] : null
}
const heard = (w) => {
  const names = []
  for (const way of ['call', 'noise']) {
    const old = w[way]
    w[way] = (name, ...rest) => {
      names.push(name)
      old(name, ...rest)
    }
  }
  return names
}
const put = ({ w, thing }, name, col, row) => {
  const it = thing(name)
  const { x, y } = at(col, row)
  hand(w, it, x, y)
  return it
}
const seconds = (n) => Math.round(n * 120)

const dark = 36
const paper = 57

// ---- Key

test('Three turns of the key open a gate, and it falls shut when the wings are back', () => {
  const game = start(5)
  const { h, w, run, thing } = game
  const names = heard(w)
  assert.deepEqual(offer(game), ['gatekey', 'Wind'])
  run('use')
  assert.equal(h.hold?.kind, 'keyhole')
  run('', 80)
  assert.ok(!on(game, 'gate'), 'not before the third turn')
  assert.ok(run('', 60, () => on(game, 'gate')))
  assert.ok(!h.hold, 'and her hands are free again')
  assert.equal(names.filter((name) => name === 'key-ratchet').length, 3)
  run('', seconds(5.5))
  assert.ok(on(game, 'gate'))
  assert.ok(run('', 120, () => !on(game, 'gate')))
  assert.ok(names.includes('key-tock'))
  assert.ok(!thing('gatekey').done)
})

test('Without the key the wings twitch and nothing turns', () => {
  const game = start(5, 16, [])
  const { h, run, events } = game
  assert.deepEqual(offer(game), ['gatekey', 'Try'])
  run('use')
  assert.ok(events.includes('locked'))
  run('', 240)
  assert.ok(!h.hold && !on(game, 'gate'))
})

test('Letting go of the key halfway runs it back, whichever way she leaves', () => {
  for (const key of ['left', 'right', 'jump', 'down']) {
    const game = start(5)
    const { h, w, run, thing } = game
    const names = heard(w)
    run('use')
    run('', 60)
    run(key, 3)
    assert.ok(!h.hold, key)
    assert.equal(thing('gatekey').wound, 0)
    assert.ok(names.includes('key-spring'))
    run('', 180)
    assert.ok(!on(game, 'gate'))
  }
})

test('A key held down from running does not pull her off the keyhole', () => {
  const game = start(4)
  const { h, run } = game
  run('right', 60, () => colOf(h) > 5.2)
  run('right+use')
  assert.ok(run('right', 120, () => on(game, 'gate')))
})

test('Winding again fills it up, and a second winding does not add to the first', () => {
  const game = start(5)
  const { run } = game
  run('use')
  run('', seconds(4))
  assert.ok(on(game, 'gate'))
  run('use')
  run('', seconds(5))
  assert.ok(on(game, 'gate'), 'it would have run down by now')
  assert.ok(run('', seconds(2.5), () => !on(game, 'gate')))
})

test('While she winds it once more it does not run down under her hand', () => {
  const game = start(5)
  const { h, run } = game
  run('use')
  run('', 140)
  assert.ok(on(game, 'gate'))
  run('', 120 * 60, () => game.thing('gatekey').until - game.w.time < 0.3)
  run('use')
  const seen = new Set()
  run('', 140, () => (seen.add(on(game, 'gate')), !h.hold))
  assert.deepEqual([...seen], [true])
})

test('A hole that is wound for good stays so after loading, one that runs does not', () => {
  const game = start(18)
  const { w, run, thing } = game
  run('use')
  run('', 140)
  assert.ok(on(game, 'forgood'))
  assert.notDeepEqual(offer(game)?.[0], 'forgood', 'nothing more to do here')
  w.set(game.land, 'gate', true)
  w.restore([...w.found])
  run('', 2)
  assert.ok(on(game, 'forgood') && thing('forgood').done)
  assert.ok(!on(game, 'gate'))
  w.restore(all)
  run('', 2)
  assert.ok(!on(game, 'forgood') && !thing('forgood').done, 'an older save knows nothing of it')
})

test('A keyhole on a lift and one on a walking back go along', () => {
  const lift = start(22, 15)
  lift.run('', 5)
  const hole = lift.thing('onlift')
  const before = hole.y
  assert.deepEqual(offer(lift), ['onlift', 'Wind'])
  lift.run('use')
  lift.run('', 300)
  assert.ok(hole.y < before - 30)
  assert.equal(hole.y, Math.round(lift.thing('lift').y - 22))

  const back = start(29)
  const man = back.thing('tinman')
  back.run('use')
  back.run('', seconds(3))
  assert.ok(man.x > back.h.x + 60)
  assert.equal(back.thing('inback').x, Math.round(man.x - 2))
  back.run('', seconds(4))
  const x = man.x
  back.run('', 120)
  assert.equal(man.x, x, 'wound down he stands')
})

test('With a load on her head she can still wind, and a load near the hole is not taken instead', () => {
  const game = start(9)
  const { w, h, run, thing } = game
  run('use')
  assert.ok(w.carried === thing('crate'))
  assert.ok(run('left', 180, () => colOf(h) < 5.6))
  run('', 20)
  assert.equal(w.target(h)?.it.name.split('/').at(-1), 'gatekey')
  run('use')
  assert.ok(run('', 140, () => on(game, 'gate')))
})

// ---- Fork

test('The fork makes a jar hum, and only then it gives way, for good', () => {
  const game = start(45)
  const { w, run, thing } = game
  const names = heard(w)
  assert.deepEqual(offer(game), ['jar', 'Strike'])
  run('use')
  assert.equal(thing('jar').shows.name, 'fork')
  run('', seconds(1.2))
  assert.ok(!on(game, 'jar'))
  run('', seconds(0.4))
  assert.ok(on(game, 'jar') && thing('jar').open)
  assert.ok(names.includes('fork-hum'))
  assert.equal(offer(game), null)
  w.restore([...w.found])
  run('', 2)
  assert.ok(on(game, 'jar') && thing('jar').open)
})

test('Struck and left at once, it gives way all the same', () => {
  const game = start(45)
  game.run('use')
  game.run('right', 200)
  assert.ok(on(game, 'jar'))
})

test('A knuckle on the glass is dull and changes nothing', () => {
  const game = start(45, 16, [])
  const names = heard(game.w)
  assert.deepEqual(offer(game), ['jar', 'Tap'])
  game.run('use')
  game.run('', 240)
  assert.ok(game.events.includes('locked') && !on(game, 'jar'))
  assert.ok(names.includes(game.thing('jar').look.dull))
})

test('A bell makes the dashes near it tremble', () => {
  const game = start(48)
  const { w, run, thing } = game
  run('', 60)
  const bell = thing('bell')
  const before = bell.trembles
  w.call('bell', bell.x + 40, bell.y, null, 200)
  assert.ok(bell.trembles > before)
  assert.ok(!bell.open)
})

test('A wire hums for its seconds and can then be struck again', () => {
  const game = start(68, 9)
  const { h, run, thing } = game
  const wire = thing('wire')
  h.x = wire.x
  h.y = top + 16 * 16
  run('', 5)
  wire.kind.use(wire, game.w, h)
  run('', seconds(1.6))
  assert.ok(on(game, 'wire'))
  run('', seconds(4))
  assert.ok(!on(game, 'wire') && !wire.open)
  wire.kind.use(wire, game.w, h)
  run('', seconds(1.6))
  assert.ok(on(game, 'wire'), 'and once more')
})

test('What another place has taught to hum is open without the fork', () => {
  const game = start(59, 16, [])
  const { w, run, thing } = game
  run('', 5)
  assert.ok(!thing('pane').open)
  w.set(game.land, 'heart', true)
  run('', 3)
  assert.ok(thing('pane').open && on(game, 'pane'))
})

// ---- Lens

test('A lamp near a lens becomes a beam that wakes what stands in it', () => {
  const game = start(8, dark)
  const { w, run, thing } = game
  const { shaft } = thing('plain')
  assert.deepEqual(offer(game), ['plain', 'Set lens'])
  run('use')
  run('', 60)
  assert.ok(!shaft.on, 'there is no light yet')
  w.set(game.land, 'lamp', true)
  run('', 400)
  assert.ok(shaft.on && on(game, 'plain'))
  assert.equal(shaft.end, null, 'it is lost in the dark before it gets to the wall')
  assert.equal(shaft.reach, 60 * 16)
  const eye = thing('eye')
  assert.equal(eye.lit, 1, 'once, not in every step')
  assert.ok(beamAt(w, eye.x, eye.y - 32) === shaft)
  assert.equal(beamAt(w, eye.x, eye.y - 32 - 17), null)
  w.set(game.land, 'lamp', false)
  run('', 120)
  assert.ok(!shaft.on && !on(game, 'plain') && !beamAt(w, eye.x, eye.y - 32))
})

test('A lantern set down beside the ring is lamp enough', () => {
  const game = start(8, dark)
  const lantern = put(game, 'lantern', 7, dark)
  lantern.lit = true
  game.run('use')
  game.run('', 120)
  assert.ok(game.thing('plain').shaft.on)
})

test('Without a lens she only looks through, and the glass lent to her will do', () => {
  const none = start(8, dark, [])
  assert.deepEqual(offer(none), ['plain', 'Look'])
  none.run('use')
  none.run('', 60)
  assert.ok(none.events.includes('locked') && !none.thing('plain').glass)
  const lent = start(8, dark, ['on:thumbnail/lent'])
  assert.deepEqual(offer(lent), ['plain', 'Set lens'])
})

test('A lens that was set is there after loading', () => {
  const game = start(8, dark)
  game.run('use')
  game.run('', 5)
  game.w.restore([...game.w.found])
  game.run('', 5)
  assert.ok(game.thing('plain').glass)
  const beams = game.land.things.filter((it) => it.of === game.thing('plain'))
  assert.equal(beams.length, 1, 'and it sends out one beam, not two')
})

test('The evening shines through a ring only while its hour holds', () => {
  const game = start(36, dark)
  const { w, run, thing } = game
  run('use')
  run('', 120)
  assert.ok(thing('turning').shaft.on)
  w.set(game.land, 'noon', true)
  run('', 120)
  assert.ok(!thing('turning').shaft.on)
})

test('A short press turns the ring on by one, round and round, and only rest wakes the bowls', () => {
  const game = start(36, dark)
  const { run, thing } = game
  const ring = thing('turning')
  const bowls = ['one', 'two', 'three'].map(thing)
  const lit = () => bowls.map((it) => it.lit)
  run('use')
  run('', 180)
  assert.deepEqual(lit(), [1, 0, 0])
  assert.ok(on(game, 'high') && !on(game, 'low'))
  const { shaft } = ring
  assert.equal(shaft.end, 'rock')
  const end = (s) =>
    [shaft.from.x + shaft.heading.dx * s, shaft.from.y + shaft.heading.dy * s].map(Math.round)
  const rock = (s) => game.w.plane.filled(end(s)[0], end(s)[1], end(s)[1] + 1)
  assert.ok(!rock(shaft.reach - 3) && rock(shaft.reach + 3), 'it ends where the wall begins')
  run('use')
  run('', 180)
  assert.equal(ring.notch, 1)
  assert.deepEqual(lit(), [1, 1, 0])
  run('use')
  run('', 180)
  assert.ok(on(game, 'low'))
  run('use')
  run('', 180)
  assert.equal(ring.notch, 0)
  assert.deepEqual(lit(), [2, 1, 1], 'the middle one was only swept over')
})

test('Holding E, Up and Down turn it and it stops at its last notch', () => {
  const game = start(36, dark)
  const { h, run, thing } = game
  run('use')
  run('', 60)
  run('use', 5)
  run('use+down', 400)
  assert.equal(thing('turning').notch, 2)
  run('use+up', 60)
  assert.equal(thing('turning').notch, 1)
  assert.equal(h.hold?.kind, 'lens')
  run('', 60)
  assert.ok(!h.hold)
  assert.equal(thing('turning').notch, 1, 'letting go does not turn it once more')
})

test('A stone in the way stops a level beam', () => {
  const game = start(8, dark)
  const { w, run, thing } = game
  w.set(game.land, 'lamp', true)
  run('use')
  run('', 240)
  assert.equal(thing('eye').lit, 1)
  const { shaft } = thing('plain')
  const far = shaft.reach
  const wall = w.add(game.land, {
    kind: { box: (it) => ({ left: it.x - 8, right: it.x + 8, top: it.y - 64, bottom: it.y }) },
    ...at(20, dark),
    w: 16,
    h: 64,
  })
  run('', 60)
  assert.equal(shaft.end, 'thing')
  assert.ok(shaft.reach < 13 * 16 && shaft.run <= shaft.reach)
  w.remove(wall)
  run('', 120)
  assert.equal(shaft.reach, far)
  assert.equal(thing('eye').lit, 2, 'it has gone and come back')
})

test('A beam eight rows wide lies on exactly those rows, and reaches what sleeps far away', () => {
  const game = start(8, dark)
  const { w, run, land } = game
  const seen = []
  const far = w.add(land, {
    kind: { hear: (_, __, { name }) => seen.push(name) },
    ...at(76, dark),
    w: 12,
    h: 20,
  })
  const { x, y } = at(38, dark)
  const wide = w.add(land, beam({ x, y: y - 64, aim: 'right', wide: 128, stops: 'rock' }))
  wide.on = true
  run('', 180)
  assert.ok(Math.abs(far.x - game.h.x) > 900, 'far enough to sleep')
  assert.deepEqual(seen, ['beam'])
  assert.ok(beamAt(w, x + 100, y - 1) === wide && beamAt(w, x + 100, y - 127) === wide)
  assert.equal(beamAt(w, x + 100, y - 129), null)
})

test('A loose lens can be taken out again, and is out after loading as well', () => {
  const game = start(20, dark)
  const { w, run, land, thing } = game
  const { x, y } = at(20, dark)
  w.add(land, { ...lensRing({ id: 'loose', loose: true, light: 'sky' }), x, y })
  run('', 2)
  run('use')
  run('', 40)
  assert.ok(thing('loose').shaft.on)
  assert.deepEqual(offer(game), ['loose', 'Take lens'])
  run('use')
  run('', 40)
  assert.ok(!thing('loose').shaft.on && !w.found.has(thing('loose').id))
})

// ---- Ink

test('Ink runs round in 1.2 s, then the bench is there and holds her', () => {
  const game = start(10, paper)
  const { h, w, run, thing } = game
  const names = heard(w)
  assert.deepEqual(offer(game), ['bench', 'Pour'])
  run('use')
  run('', seconds(1.1))
  assert.ok(!thing('bench').real)
  run('', seconds(0.2))
  assert.ok(thing('bench').real && on(game, 'bench') && names.includes('ink-thud'))
  assert.equal(offer(game), null)
  run('left', 80, () => colOf(h) < 8.6)
  run('jump', 120)
  run('', 60)
  assert.equal(h.y, at(8, paper).y - 40, 'she stands on it')
  run('down', 3)
  run('', 120)
  assert.equal(h.y, at(8, paper).y, 'and can drop through')
})

test('A bench poured over her never catches her', () => {
  const game = start(9, paper)
  const { h, run } = game
  run('use')
  run('left', 40)
  run('', 160)
  assert.ok(game.thing('bench').real)
  const x = h.x
  run('left', 120)
  assert.ok(h.x < x - 40)
})

test('Poured once stays after loading, a pour in the middle of a save does not', () => {
  const game = start(10, paper)
  const { w, run, thing } = game
  run('use')
  run('', 60)
  w.restore([...w.found])
  run('', 240)
  assert.ok(!thing('bench').real, 'the ink was not in it yet')
  run('use')
  run('', 180)
  w.restore([...w.found])
  run('', 2)
  assert.ok(thing('bench').real && on(game, 'bench'))
  assert.equal(game.land.things.filter((it) => it.outline === thing('bench')).length, 1)
})

test('Colour runs outwards from the ring it was poured into, never back, until all of it is there', () => {
  const game = start(10, paper)
  const { w, run, thing } = game
  const bench = thing('bench')
  const sheet = game.land.things.find((it) => it.outline === bench)
  let clip = []
  const none = () => {}
  const ctx = new Proxy(
    { beginPath: () => (clip = []), rect: (x, y, wide, high) => clip.push([x, y, x + wide, y + high]) },
    { get: (own, name) => own[name] ?? none, set: () => true },
  )
  const b = new Proxy({ ctx }, { get: (own, name) => own[name] ?? none })
  const [X, Y] = [Math.round(bench.x), Math.round(bench.y) - 5]
  let far = null
  bench.empty = none
  bench.becomes = {
    paint: () => (far = Math.max(...clip.map(([l, t, r]) => Math.max(X - l, r - X, Math.abs(t - Y))))),
  }
  run('use')
  const seen = []
  for (let n = 0; n < 11; n++) {
    run('', 12)
    far = null
    if (!bench.real) sheet.kind.paint(sheet, b, w, w.time)
    if (far !== null) seen.push(far)
  }
  assert.ok(seen.length > 4, seen + '')
  assert.ok(seen[0] < 24 && seen.at(-1) > 24, seen + '')
  assert.deepEqual(
    seen,
    seen.toSorted((a, c) => a - c),
  )
})

test('Without ink the line only gives like a string', () => {
  const game = start(10, paper, [])
  const names = heard(game.w)
  assert.deepEqual(offer(game), ['bench', 'Touch'])
  game.run('use')
  game.run('', 240)
  assert.ok(game.events.includes('locked') && names.includes('line-twang'))
  assert.ok(!game.thing('bench').real)
})

test('Ink runs out of a gap and makes a blot, until a jar stands in it', () => {
  const game = start(16, paper)
  const { w, run, thing } = game
  const shelf = thing('shelf')
  assert.deepEqual(offer(game), ['shelf', 'Pour'])
  run('use')
  run('', 200)
  assert.ok(!shelf.real && shelf.blot)
  assert.ok(Math.abs(shelf.blot.y - at(18, paper).y) < 4)
  assert.deepEqual(offer(game), ['shelf', 'Pour'], 'nothing is used up')
  put(game, 'pot', 18, paper)
  run('', 60)
  run('use')
  run('', 200)
  assert.ok(shelf.real)
  assert.deepEqual(offer(game), ['shelf', 'Take back'])
  run('use')
  run('', 120)
  assert.ok(!shelf.real && !w.found.has(shelf.id))
})

test('A blot dries by itself', () => {
  const game = start(16, paper)
  game.run('use')
  game.run('', 200)
  assert.ok(game.thing('shelf').blot)
  game.run('', seconds(8))
  assert.equal(game.thing('shelf').blot, null)
})

test('With a line rubbed out, one bottle fills the cupboard and the lid, and both go empty again', () => {
  const alone = start(26, paper)
  alone.run('use')
  alone.run('', 200)
  assert.ok(alone.thing('cupboard').real && !alone.thing('lid').real)
  const game = start(26, paper)
  const { w, run, thing } = game
  w.set(game.land, 'rubbed', true)
  run('use')
  run('', 200)
  assert.ok(on(game, 'cupboard') && on(game, 'lid'))
  drain(thing('cupboard'), w)
  run('', 120)
  assert.ok(!thing('cupboard').real && !thing('lid').real)
  assert.ok(!on(game, 'cupboard') && !on(game, 'lid'))
})

test('An outline of a kind of its own takes ink from its neighbours and gives it back like all others', () => {
  const game = start(26, paper)
  const { w, run, thing } = game
  thing('lid').kind = { ...outlined, prompt: () => 'Pour' }
  w.set(game.land, 'rubbed', true)
  run('use')
  run('', 200)
  assert.ok(thing('cupboard').real && thing('lid').real)
  drain(thing('cupboard'), w)
  run('', 120)
  assert.ok(!thing('cupboard').real && !thing('lid').real)
})

test('A boat is not there before its outline has ink, also after loading', () => {
  const game = start(42, paper)
  const { w, run, thing, land } = game
  const boat = land.things.find((it) => it.name === 'boat')
  run('', 3)
  assert.ok(boat.gone)
  run('use')
  run('', 200)
  assert.ok(!boat.gone && thing('boat') === boat)
  w.restore([...w.found])
  run('', 2)
  assert.ok(!boat.gone)
  w.restore(all)
  run('', 2)
  assert.ok(boat.gone, 'an older save has no boat')
})

test('A tower of five floors can be climbed board by board', () => {
  const game = start(54, paper)
  const { h, run } = game
  run('use')
  run('', 200)
  run('right', 120, () => colOf(h) > 58)
  for (let floor = 1; floor < 5; floor++) {
    run('jump', 90)
    run('', 60)
    assert.equal(h.y, at(0, paper).y - 48 * floor)
  }
})

// ---- All of them

test('Every part can hang on something that moves, and goes when that goes', () => {
  const game = start(20, dark)
  const { w, run, land, thing } = game
  const cart = w.add(land, { id: 'cart', kind: {}, ...at(22, dark), w: 30, h: 20 })
  const lines = [
    [
      [0, 0],
      [20, 0],
    ],
  ]
  const spot = { on: cart.name, at: [4, -30], ...at(22, dark) }
  w.add(land, { ...keyhole({ id: 'hole' }), ...spot })
  w.add(land, { ...rings({ id: 'hum', of: 'wall' }), ...spot })
  w.add(land, { ...lensRing({ id: 'bare', look: 'bare', light: 'sky' }), ...spot })
  w.add(land, { ...outline({ id: 'line', lines, ring: [6, 0], solid: [[0, 20, 0]] }), ...spot })
  run('', 5)
  cart.x += 50
  cart.y -= 10
  run('', 5)
  const [x, y] = [cart.x + 4, cart.y - 30]
  for (const name of ['hole', 'hum', 'bare'])
    assert.deepEqual([thing(name).x, thing(name).y], [x, y], name)
  assert.deepEqual(thing('line').home, { x, y })
  assert.deepEqual(thing('bare').shaft.from, { x, y }, 'a bare ring has its middle at its foot')
  const parts = ['hole', 'hum', 'bare', 'line'].map(thing)
  w.remove(cart)
  run('', 5)
  assert.ok(parts.every((it) => it.gone || !land.things.includes(it)))
  assert.ok(!land.things.some((it) => !it.gone && (it.of === parts[2] || it.outline === parts[3])))
})

test('Lands are told when something is wound, hums or is real, each time once', () => {
  const told = []
  const tell = (word) => () => told.push(word)
  for (const [part, wait] of [
    [keyhole({ id: 'x', onWound: tell('wound') }), 1],
    [rings({ id: 'x', onHum: tell('hums') }), 1.5],
    [
      outline({
        id: 'x',
        lines: [
          [
            [0, 0],
            [20, 0],
          ],
        ],
        ring: [0, -10],
        ink: () => true,
        onReal: tell('real'),
      }),
      1.3,
    ],
  ]) {
    const game = start(20, dark, ['item:key', 'item:fork'])
    game.w.add(game.land, { ...part, ...at(20, dark) })
    game.run('', 2)
    game.run('use')
    game.run('', seconds(wait + 0.5))
  }
  assert.deepEqual(told, ['wound', 'hums', 'real'])
})

test('What an outline becomes is asked like a thing: where it stands, and in which land', () => {
  const game = start(20, dark, ['item:ink'])
  const { w, run, land } = game
  const lines = [
    [
      [0, 0],
      [20, 0],
    ],
  ]
  let asked = null
  const becomes = {
    paint() {},
    light(it) {
      asked = [it.land === land, it.name, it.x, it.y]
      return null
    },
  }
  const spot = at(20, dark)
  w.add(land, { ...outline({ id: 'x', lines, ring: [4, -10], becomes }), ...spot })
  run('', 2)
  run('use')
  run('', seconds(2))
  assert.deepEqual(asked, [true, 'x', spot.x, spot.y])
})

test('A ring may have rock of its own, and may forget its lens with the save', () => {
  const game = start(20, dark)
  const { w, run, land, thing } = game
  const far = at(30, dark).x
  const ring = lensRing({
    id: 'r',
    light: 'sky',
    stops: 'rock',
    keepGlass: false,
    rock: (x) => x >= far,
  })
  w.add(land, { ...ring, ...at(20, dark) })
  run('', 2)
  run('use')
  run('', 60)
  const { shaft } = thing('r')
  assert.ok(Math.abs(shaft.from.x + shaft.reach - far) < 2)
  assert.ok(![...w.found].some((id) => id.endsWith('/r')))
})

test('With reduced motion everything ends the same', () => {
  for (const [col, row, name] of [
    [5, 16, 'gate'],
    [45, 16, 'jar'],
    [10, paper, 'bench'],
  ]) {
    const game = start(col, row)
    game.g.world.reduced = true
    game.run('use')
    game.run('', 200)
    assert.ok(on(game, name), name)
  }
  const game = start(36, dark)
  game.g.world.reduced = true
  game.run('use')
  game.run('', 2)
  const { shaft } = game.thing('turning')
  assert.equal(shaft.run, shaft.reach, 'the beam is there at once')
})

test('Nothing here costs more than a tenth of a millisecond in a step', () => {
  for (const [col, row] of [
    [9, 16],
    [50, 16],
    [36, dark],
    [30, paper],
  ]) {
    const game = start(col, row)
    game.run('use')
    game.run('', 120)
    const mine = game.land.things.filter((it) => !it.gone && it.kind.step)
    for (const it of mine) {
      const each = cost(() => it.kind.step(it, game.w, 1 / 120))
      assert.ok(each < 0.1, it.name + ' takes ' + each.toFixed(3) + ' ms')
    }
  }
})
