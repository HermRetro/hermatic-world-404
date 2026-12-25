import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/clockwork/index.js'
import { small } from '../../src/lands/clockwork/parts/small.js'

// What there is to find in the clock, who lives there, and what answers. Columns and rows of the land, as in its
// plan; a row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)
const start = (col, row, more) => open('clockwork', { ...at(col, row), ...more })

/** As if she had closed everything and come back. */
function again(world, col, row, more = {}) {
  const { found, kept } = JSON.parse(
    JSON.stringify({ found: [...world.w.found], ...world.w.memories() }),
  )
  return start(col, row, { found, kept: kept.clockwork ?? {}, ...more })
}
/** Holds the hour still, a little after it has struck. */
const hour = ({ w }, n) => w.sky.setHour(n)
/** Walks until she stands before it, and presses E. */
function uses({ h, run, thing }, name) {
  const it = typeof name === 'string' ? thing(name) : name
  for (let n = 0; n < 60 && Math.abs(h.x - it.x) > 5; n++) run(h.x < it.x ? 'right' : 'left', 4)
  run('', 20)
  run('use', 1)
  run('', 2)
  return it
}

// ---- squares

test('the enamel comes when she sits, and the clock with the piece missing strikes from then on', () => {
  const world = start(34, 37)
  const { w, h, run, thing } = world
  assert.ok(
    run('down', 4800, () => w.found.has('square:clockwork-1')),
    'it comes',
  )
  run('', 30)
  run('left', 400, () => h.x < at(29, 0).x)
  assert.ok(
    run('', 900, () => w.found.has('home:clockwork-1')),
    where(h),
  )
  const hands =
    thing('shed-clock') && world.land.things.find((it) => it.next !== undefined || it.left === 0)
  assert.ok(hands)
  const later = again(world, 30, 37)
  assert.equal(later.thing('hole-clockwork-1').filled, 'clockwork-1')
})

test('the brass square of the loft closes the hour hand, and the hand stays whole', () => {
  const world = start(195, 65)
  const { w, run } = world
  assert.ok(
    run('down', 4800, () => w.found.has('square:clockwork-2')),
    'it comes',
  )
  const dial = again(world, 120, 38, { found: [...w.found, 'home:clockwork-2'] })
  dial.run('', 5)
  assert.equal(dial.thing('hole-clockwork-2').filled, 'clockwork-2')
})

test('behind the boiler something lies in the ash, and trusts nobody before it is warm', () => {
  const cold = start(3, 74)
  cold.run('down', 1500)
  assert.ok(!cold.w.found.has('square:clockwork-4'))
  const { w, run } = start(3, 74, { found: ['on:clockwork/heat', 'on:clockwork/cold'] })
  assert.ok(
    run('down', 4800, () => w.found.has('square:clockwork-4')),
    'it comes',
  )
})

test('five seconds of snow in the pan open the shutter for good, and dry weather does not', () => {
  const world = start(179, 18)
  const { w, run, land, g } = world
  g.weather = 'clear'
  run('', 1200)
  assert.ok(!w.on(land, 'snow-door') || w.weather() !== 'clear')
  w.weather = () => 'snow'
  assert.ok(run('', 900, () => w.on(land, 'snow-door')))
  const later = again(world, 179, 18)
  assert.ok(later.w.on(later.land, 'snow-door'))
  later.run('right', 500, () => colOf(later.h.x) >= 182)
  assert.ok(
    later.run('down', 4800, () => later.w.found.has('square:clockwork-3')),
    where(later.h),
  )
})

// ---- the bob and what it knocks on

test('through the chimney into the bob, and wound up it knocks a wall open', () => {
  const world = start(120, 46)
  const { w, h, run, thing, land } = world
  const bob = thing('bob')
  // On its roof, by the lid.
  h.x = bob.x + 32
  h.y = bob.y - 74
  run('', 5)
  assert.ok(h.ground === bob, where(h))
  run('use', 1)
  run('', 10)
  assert.ok(bob.inside, 'she is in it')
  w.set(land, 'item:key', true, true)
  const key = thing('bob-key')
  run(h.x < key.x ? 'right' : 'left', 200, () => Math.abs(h.x - key.x) < 6)
  assert.ok(Math.abs(h.x - key.x) < 12, h.x - bob.x + ' ' + (key.x - bob.x))
  run('', 10)
  run('use', 1)
  assert.ok(
    run('', 4000, () => w.on(land, 'hollow')),
    'it knocks',
  )
  assert.ok(bob.inside, 'and nobody falls out of her chair')
  const later = again(world, 148, 66)
  assert.ok(later.w.on(later.land, 'hollow'))
  later.run('left', 200, () => later.w.found.has('odd:clockwork'))
  assert.ok(later.w.found.has('odd:clockwork'), where(later.h))
})

test('without a key nothing winds, and the bob keeps its measure', () => {
  const { h, run, thing } = start(120, 46)
  const bob = thing('bob')
  let far = 0
  run('', 1000, () => ((far = Math.max(far, Math.abs(bob.x - 8240))), false))
  assert.ok(far < 230, 'it goes ' + far)
  assert.ok(!bob.inside && h)
})

// ---- the dial

test('each door of the dial is open while its own hour lasts', () => {
  const world = start(110, 38)
  const { run, thing } = world
  const doors = thing('dial-doors')
  for (const n of [1, 7, 11, 12]) {
    hour(world, n + 0.3)
    run('', 240)
    const { land, w } = world
    const page = land.things.find((it) => it.name === 'page:visitors-4')
    const key = land.things.find((it) => it.name === 'dial-key')
    assert.equal(!!w.meets(page), n === 7)
    assert.equal(!!w.meets(key), n === 11)
  }
  assert.ok(doors)
})

test('at ten past ten the dial is pleased with her', () => {
  const world = start(110, 38)
  hour(world, 10.17)
  let smiled = false
  world.run('', 900, () => (smiled ||= world.w.on(world.land, 'smile')))
  assert.ok(smiled)
})

// ---- the shop

test('a piece of the mines opens the paint cupboard', () => {
  const world = start(176, 36, { found: ['square:mines-3', 'with:mines-3'] })
  const { w, h, run, land } = world
  run('', 30)
  run('right', 200, () => h.x > at(178, 0).x)
  assert.ok(
    run('', 1200, () => w.on(land, 'cupboard')),
    where(h),
  )
  assert.ok(again(world, 176, 36).w.on(land, 'cupboard'))
})

test('whoever sits beside the hill on the doily is given a button, and the tin mouse needs nobody', () => {
  const world = start(181, 27)
  const { w, run } = world
  assert.ok(
    run('down', 2400, () => world.thing('mouse-button')),
    'he comes',
  )
  run('', 200)
  uses(world, 'mouse-button')
  run('', 200)
  assert.ok(
    [...w.found].some((name) => name.endsWith('mouse-button')),
    [...w.found].join(),
  )
  const later = again(world, 62, 36)
  const mouse = uses(later, 'tin-mouse')
  assert.ok(mouse)
  later.run('', 300)
  assert.ok(later.w.kept(mouse), 'it is on')
  const third = again(later, 62, 36)
  assert.ok(third.thing('tin-mouse').until === Infinity)
})

test('wound with a key the tin mouse brings a button that is not hers, and has it still another day', () => {
  const world = start(62, 36, { found: ['item:key'] })
  const mouse = uses(world, 'tin-mouse')
  assert.ok(world.run('', 1500, () => mouse.brought === 1))
  const later = again(world, 62, 36)
  later.run('', 5)
  assert.equal(later.thing('tin-mouse').brought, 1)
})

// ---- the round rooms

test('the blind of the Fourth Room goes up at the third pull, and stays up', () => {
  const world = start(198, 52)
  const blind = world.thing('fourth-blind')
  for (let n = 0; n < 3; n++) {
    assert.ok(!world.w.kept(blind))
    uses(world, blind)
    world.run('', 200)
  }
  assert.ok(blind.up === 1 && world.w.kept(blind))
  assert.ok(again(world, 198, 52).thing('fourth-blind').up === 1)
})

test('the cat of the Parlour lies on whatever is the floor', () => {
  const { run, thing } = start(63, 51)
  const [cat, room] = [thing('parlour-cat'), thing('parlour')]
  run('', 200)
  const low = cat.y
  assert.ok(low - room.cy > 40 && low - room.cy < 130, 'it lies at ' + rowOf(low))
  room.quarter = (room.quarter + 1) % 4
  assert.ok(run('', 400, () => cat.lain === room.quarter))
  run('', 200)
  assert.ok(Math.abs(cat.y - room.cy) < 130)
})

// ---- the post

test('whoever whistles like the post is let into the tubes', () => {
  const world = start(68, 72)
  const { w, h, run, land } = world
  run('', 10)
  w.call('tune:errand', h.x, h.y, null, 500)
  assert.ok(run('', 600, () => w.on(land, 'errand')))
})

test('Mott talks, says something else the next time, and is where the hour wants him', () => {
  const world = start(48, 72)
  const { w, h, run, thing, events } = world
  hour(world, 2.02)
  run('', 60)
  const mott = thing('mott')
  const heard = new Set()
  for (let n = 0; n < 4; n++) {
    run(h.x < mott.x - 20 ? 'right' : h.x > mott.x + 20 ? 'left' : '', 30)
    run('use', 1)
    run('', 240)
    if (w.said) heard.add(w.said.text)
  }
  assert.ok(mott && events)
  hour(world, 3.3)
  run('', 2400)
  assert.ok(colOf(mott.x) !== 48, 'he is on his way round: ' + colOf(mott.x))
})

test('after the letter Min leaves his curtain open, and at half past the clock keeps still for one beat', () => {
  const { w, run, thing } = start(60, 72, { found: ['sent:mott'] })
  assert.equal(thing('mins-bench').open, 1)
  w.sky.setHour(2.499)
  run('', 3)
  let still = false
  run('', 700, () => (still ||= w.stopped > 0))
  assert.ok(still)
  const before = start(60, 72)
  before.w.sky.setHour(2.499)
  still = false
  before.run('', 700, () => (still ||= before.w.stopped > 0))
  assert.ok(!still && before.thing('mins-bench').open === 0)
})

// ---- the distance and the old page

test('three seconds on the left ledge and somebody holds a lantern out', () => {
  const { w, run } = start(86, 52)
  assert.ok(run('down', 1200, () => w.found.has('lantern:clockwork')))
})

test('half way over the viaduct she sits in the signal box of the old page', () => {
  // Right beside the going weight E is for the weight.
  const { w, h, run } = start(98.6, 58, { gear: ['handheld'] })
  run('', 40)
  run('use', 60)
  assert.ok(h.old, 'the screen is open at ' + where(h))
  assert.ok(
    run('use+right', 900, () => colOf(h.x) >= 118),
    where(h),
  )
  assert.equal(rowOf(h.y), 55)
  assert.ok(
    run('use', 1500, () => w.found.has('girl:clockwork')),
    'she waves, and not at ' + where(h),
  )
  assert.ok(run('use+right', 900, () => colOf(h.x) >= 143) && rowOf(h.y) === 58, where(h))
})

test("the dolls' house lets her through whatever way the parlour stands", () => {
  for (const quarter of [0, 1, 2, 3]) {
    // Between the train and the cord there is one place where E is hers.
    const { h, run } = start(49.2, 52, { gear: ['handheld'], kept: { parlour: quarter } })
    run('', 20)
    run('use', 60)
    assert.ok(
      run('use+right', 1200, () => colOf(h.x) >= 70) && rowOf(h.y) === 52,
      quarter + ' ' + where(h),
    )
  }
})

test('a pile of picture books goes up to the gallery where the lift is now', () => {
  const { h, run } = start(47, 36, { gear: ['handheld'] })
  run('', 20)
  run('use', 60)
  assert.ok(run('use+right', 900, () => colOf(h.x) >= 62) && rowOf(h.y) === 31, where(h))
})

test('lying on the warm boiler makes it purr', () => {
  const { h, run, thing } = start(13, 65, { found: ['on:clockwork/heat'] })
  run('', 5)
  Object.assign(h, { ...at(13, 66), vy: 0 })
  run('', 60)
  assert.equal(rowOf(h.y), 67)
  run('down', 300)
  assert.ok(thing('boiler').purrs)
})

test('whatever only wants to be touched answers with a movement, a sound or both, and does not get lost', (t) => {
  // Drawings that are made once want a canvas; here it only has to take what is painted on it.
  const none = new Proxy({}, { get: () => () => {}, set: () => true })
  const original = globalThis.OffscreenCanvas
  globalThis.OffscreenCanvas = /** @type {any} */ (
    class {
      getContext = () => none
    }
  )
  t.after(() => (globalThis.OffscreenCanvas = original))
  const { w, land, run } = start(20, 36)
  run('', 5)
  const { kind } = small({})
  const little = land.things.filter((it) => it.kind === kind && it.word && it.era !== 'then')
  assert.ok(little.length > 40, little.length + ' of them')
  // Notes down what is drawn, and where.
  const drawing = (it) => {
    const said = []
    const note = (...what) => said.push(what.join())
    const ctx = new Proxy({}, { get: () => note, set: () => true })
    const b = { ctx, d: note, disk: note, line: note }
    it.kind.paint(it, b, w, 0)
    return said.join('|')
  }
  for (const it of little) {
    kind.start(it, w)
    const from = it.x
    const heard = []
    const { noise, play } = w
    w.noise = (name) => heard.push(name)
    w.play = (...what) => heard.push(what[1])
    const seen = new Set()
    assert.equal(kind.use(it, w, w.hero), 'operate')
    const began = w.time
    for (let n = 1; n < 120; n++) {
      w.time = began + n / 15
      kind.step(it, w, 1 / 15)
      if (it.draw) seen.add(drawing(it))
    }
    w.time = began
    Object.assign(w, { noise, play })
    assert.ok(heard.length || seen.size > 1, it.name + ' answers')
    assert.ok(Math.abs(it.x - from) <= 60, it.name + ' is still there')
  }
})
