import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import bench from '../benches/animals.js'
import home from '../benches/creatures.js'
import { look } from '../../helpers/look.js'
import * as life from '../../../src/lands/kit/parts/creatures/index.js'
import { lamp } from '../../../src/lands/kit/parts/lamps/lamp.js'
import { lantern } from '../../../src/lands/kit/parts/loads/lantern.js'
import { loaf } from '../../../src/lands/kit/parts/loads/loaf.js'
import { stone } from '../../../src/lands/kit/parts/loads/stone.js'

const { flock, hush, goat, hare, squirrel, sheep, dog, duck, otter, goose, pigeon, puffin, digger } =
  life
const [left, top] = [64000, 6404]
const at = (col, row = 18) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const full = '#'.repeat(40)
const air = '#......................................#'

/** A room of forty by twenty that ends in the given rows; what is above them is open. */
function den(rows, things, start = at(3), options = {}) {
  const map = [full, ...Array(19 - rows.length).fill(air), ...rows].join('\n')
  const land = { id: 'den', at: [left, top], look, rooms: [{ at: [0, 0], map, things }] }
  return open(land, { ...start, ...options })
}
const flat = (row) => [row, full, full]
const seated = (it) => it.sits
const second = 120

test('Finches come one by one to whoever sits still, weigh down the bough and leave at a jump', () => {
  const { h, w, land, run, thing } = open(bench, { x: bench.at[0] + 220, y: bench.at[1] + 228 })
  const [finches, bough] = [thing('finches'), thing('bough')]
  Object.assign(h, { x: bough.x, y: bough.y - 60 })
  run('down', 60)
  assert.ok(h.ground === bough)
  assert.equal(seated(finches), 0)
  const start = bough.y
  const counts = new Set()
  run('down', 12 * second, () => (counts.add(seated(finches)), false))
  assert.equal(seated(finches), 8)
  assert.ok(counts.size >= 6, 'they do not arrive all at once')
  assert.ok(bough.y - start >= 20, String(bough.y - start))
  assert.ok(w.on(land, 'finches'))
  run('', 10)
  run('jump', 3 * second)
  assert.equal(seated(finches), 0)
  assert.equal(!!w.on(land, 'finches'), false)
  run('', second)
  assert.ok(Math.abs(bough.y - start) < 2, 'the bough comes up again')
})

test('A loud noise and a thrown stone send a flock away, walking softly does not', () => {
  const things = {
    f: flock({ id: 'birds', goal: [0, 0], n: 5, near: 500, home: [0, -200] }),
    s: stone({ id: 'stone' }),
  }
  const { w, run, thing } = den(flat('#...s...............f..................#'), things)
  const birds = thing('birds')
  run('', 8 * second)
  assert.equal(seated(birds), 5)
  w.call('thud', birds.x, birds.y, null)
  run('', second)
  assert.equal(seated(birds), 0)
  run('', 12 * second)
  assert.equal(seated(birds), 5, 'and after a while they are back')
  const load = thing('stone')
  Object.assign(load, { x: birds.x - 60, y: birds.y - 40, vx: 200, vy: -40, under: null })
  run('', second)
  assert.equal(seated(birds), 0)
})

test('Moths dim the lamp they sit on, leave when it goes out and follow the lantern she carries', () => {
  const things = {
    l: lantern({ id: 'lantern' }),
    a: lamp({ id: 'near', look: 'street', when: '!dark' }),
    m: flock({ id: 'moths', art: 'moth', n: 40, goal: 'lamp', near: 600, dy: -57 }),
    b: lamp({ id: 'far', look: 'street' }),
  }
  const { w, h, land, run, thing } = den(flat('#...l..........m..a...............b....#'), things)
  const moths = thing('moths')
  const shine = (name) => w.lights.filter((one) => Math.abs(one.x - thing(name).x) < 12)[0]?.radius ?? 0
  run('', 5)
  const bright = shine('near')
  assert.ok(bright > 0)
  run('', 15 * second)
  assert.ok(shine('near') < bright * 0.75, shine('near') + ' of ' + bright)
  w.set(land, 'dark', true)
  run('', 20 * second)
  assert.ok(Math.abs(moths.x - thing('lantern').x) < 20, 'they have gone to the nearest light')
  run('use', 2)
  assert.equal(w.carried?.what, 'lantern')
  run('right', 3 * second)
  run('', 2 * second)
  assert.ok(Math.abs(moths.x - h.x) < 30, 'and they come along with it: ' + (moths.x - h.x))
  assert.ok(seated(moths) > 20)
})

test('They dim whatever lamp a rule of the land sends them to', () => {
  const goal = (it) => {
    const one = it.land.things.find((other) => other.name === 'far')
    return { x: one.x, y: one.y - 40, on: null, it: one, dy: -40 }
  }
  const { run, thing } = den(flat('#..............m.........b.............#'), {
    m: flock({ id: 'moths', art: 'moth', n: 40, goal, dims: true, bold: true, dy: -57 }),
    b: lamp({ id: 'far', look: 'street' }),
  })
  run('', 15 * second)
  assert.equal(thing('far').cover, 1)
})

test('A flock that is loaded again begins at home, with nobody on the lamp', () => {
  const { w, run, thing } = open(bench, { x: bench.at[0] + 900, y: bench.at[1] + 288 })
  const moths = thing('moths')
  run('', 15 * second)
  assert.ok(seated(moths) > 20)
  w.begin(moths)
  assert.equal(seated(moths), 0)
})

test('Forty moths cost less than a tenth of a millisecond a step', () => {
  const things = {
    a: lamp({ id: 'lamp', look: 'street' }),
    m: flock({ id: 'moths', art: 'moth', n: 40, goal: 'lamp', near: 600, dy: -57 }),
  }
  const { w, run, thing } = den(flat('#..............m..a....................#'), things)
  const moths = thing('moths')
  run('', 300)
  const start = process.cpuUsage()
  for (let i = 0; i < 6000; i++) moths.kind.step(moths, w, 1 / 120)
  const cost = process.cpuUsage(start).user / 1000 / 6000
  assert.ok(cost < 0.1, cost + ' ms')
})

test('An animal looks up once when something was done, and falls silent when told', () => {
  const { w, run, thing } = den(flat('#..............p......q................#'), {
    p: pigeon({ id: 'one', range: 0 }),
    q: pigeon({ id: 'two', range: 0, minds: false }),
  })
  const [one, two] = [thing('one'), thing('two')]
  run('', 60)
  one.kind.regard(one, w, one.x + 80)
  two.kind.regard(two, w, one.x + 80)
  assert.equal(one.dir, 1)
  assert.ok(one.awe > 0)
  assert.equal(two.awe, 0)
  const { awe } = one
  run('', 30)
  one.kind.regard(one, w, one.x - 80)
  assert.ok(one.awe < awe, 'a second time changes nothing')
  assert.equal(one.dir, 1)
  run('', 2 * second)
  assert.equal(one.awe, 0)
  assert.ok(one.kind.hum(one, w))
  hush(w, { x: one.x + 300, y: one.y, seconds: 2 })
  assert.equal(one.kind.hum(one, w), null)
  assert.ok(two.kind.hum(two, w))
  run('', 3 * second)
  assert.ok(one.kind.hum(one, w))
})

test('Animals sleep at their hours, and a noise wakes them for a while', () => {
  const { w, run, thing } = den(flat('#..............p.......................#'), {
    p: pigeon({ id: 'bird', naps: [22, 6] }),
  })
  const bird = thing('bird')
  let hour = 12
  w.hour = () => hour
  run('', 60)
  assert.equal(bird.dreams, false)
  hour = 23
  run('', 60)
  assert.equal(bird.dreams, true)
  const { x } = bird
  run('', 10 * second)
  assert.equal(bird.x, x)
  w.call('thud', bird.x, bird.y, null)
  run('', 60)
  assert.equal(bird.dreams, false)
  run('', 25 * second)
  assert.equal(bird.dreams, true)
  hour = 7
  run('', 60)
  assert.equal(bird.dreams, false)
})

test('Whoever sits still gets company, one after the other and never closer than forty pixels', () => {
  const { h, run, thing } = den(
    flat('#..............p..r..s.................#'),
    { p: pigeon({ id: 'a' }), r: hare({ id: 'b' }), s: sheep({ id: 'c' }) },
    at(10),
  )
  const all = ['a', 'b', 'c'].map(thing)
  run('down', 14 * second)
  const gaps = all.map((it) => Math.abs(it.x - h.x)).sort((a, b) => a - b)
  assert.ok(gaps[0] >= 34, String(gaps))
  assert.ok(gaps[2] < 100, String(gaps))
  assert.ok(gaps[1] - gaps[0] > 10 && gaps[2] - gaps[1] > 10, String(gaps))
})

test('A goat goes its way in sight, sleeps on the chimney and carries on after it was called', () => {
  const { w, run, thing } = open(bench, { x: bench.at[0] + 1320, y: bench.at[1] + 288 })
  const it = thing('goat')
  const pot = thing('pot')
  let far = 0
  let last = [it.x, it.y]
  const heard = new Set()
  const { noise } = w
  w.noise = (name, ...rest) => (heard.add(name), noise(name, ...rest))
  const watch = () => {
    far = Math.max(far, Math.hypot(it.x - last[0], it.y - last[1]))
    last = [it.x, it.y]
    return it.mood === 'nap' && it.sunk > 4
  }
  assert.ok(run('', 40 * second, watch), it.mood)
  assert.ok(far < 9, 'it never jumps out of sight: ' + far)
  assert.ok(Math.abs(it.x - pot.x) < 6)
  assert.ok(it.under === pot)
  assert.ok(heard.has('hooves') && !heard.has('land'), 'it comes down on its hooves')
  w.call('bell', it.homeX, it.homeY, null, 900)
  assert.ok(run('', 20 * second, () => it.spot === 0 && it.mood === 'stand'))
  assert.ok(Math.abs(it.x - it.homeX) < 8)
})

test('A goat does not leave with her on its back, and carries her down when it lies down', () => {
  const { h, run, thing } = open(bench, { x: bench.at[0] + 1320, y: bench.at[1] + 288 })
  const it = thing('goat')
  assert.ok(run('', 20 * second, () => it.spot === 1 && it.mood === 'stand'))
  Object.assign(h, { x: it.x, y: it.y - 20, vy: 0, ground: null })
  run('', 60)
  assert.ok(h.ground === it)
  run('', 20 * second)
  assert.ok(h.ground === it)
  assert.equal(it.spot, 1)
})

test('A goat that was lured from its way finds back to it', () => {
  const { w, run, thing } = open(bench, { x: bench.at[0] + 1900, y: bench.at[1] + 288 })
  const it = thing('goat')
  Object.assign(thing('loaf'), { x: it.homeX - 40, y: it.homeY })
  assert.ok(run('', 20 * second, () => it.fed))
  assert.ok(run('', 40 * second, () => it.spot === 2 && !!it.under))
  assert.ok(w.awake.includes(it))
})

test('A hare goes to ground when it is loud and comes out again, ears first', () => {
  const { w, run, thing } = den(flat('#..............h.......................#'), {
    h: hare({ id: 'hare', den: 48 }),
  })
  const it = thing('hare')
  run('', 60)
  w.call('thud', it.x, it.y, null)
  assert.ok(run('', 4 * second, () => it.hid > 0))
  assert.ok(Math.abs(it.x - it.homeX - 48) < 8)
  assert.ok(run('', 8 * second, () => it.hid <= 0))
})

test('A dog walks behind her, stops after she does and lets her go at the end of its ground', () => {
  const { h, run, thing } = den(
    flat('#...d..................................#'),
    { d: dog({ id: 'dog', follows: true, range: 300 }) },
    at(6),
  )
  const it = thing('dog')
  run('right', 120)
  assert.ok(it.x > it.homeX + 40)
  assert.ok(it.x < h.x - 30)
  run('', 2)
  const stopped = it.x
  assert.ok(Math.abs(it.pace) > 0)
  run('', 2 * second)
  assert.ok(it.x > stopped)
  assert.ok(it.sits)
  assert.ok(Math.abs(h.x - it.x) >= 40, String(h.x - it.x))
  run('right', 4 * second)
  assert.ok(it.x < it.homeX + 330)
})

test('A goose pushes whoever comes too near, but leaves the sitting and the jumping alone', () => {
  const things = { g: goose({ id: 'goose' }) }
  const { h, run, thing } = den(flat('#..............g.......................#'), things, at(13))
  const it = thing('goose')
  const { x } = h
  run('', 3 * second)
  assert.ok(h.x < x - 8, 'shown out: ' + (h.x - x))
  assert.ok(Math.abs(it.x - it.homeX) <= 50)
  const calm = den(flat('#..............g.......................#'), things, at(13))
  calm.run('down', 6 * second)
  assert.equal(calm.thing('goose').cross, 0)
  const over = den(flat('#..............g.......................#'), things, at(10))
  over.run('right', 34)
  over.run('right+jump', 60)
  over.run('right', 3 * second)
  assert.ok(over.h.x > over.thing('goose').homeX + 40, 'nobody is kept out: ' + over.h.x)
})

test('Ducks and otters stay on the water, and a duck follows whoever swims', () => {
  const rows = [
    '#......................................#',
    '######~~~~~~~~~~~~~~~~~~~~~~############',
    '######~~~~~~~~~~~~~~~~~~~~~~############',
    '######~~~~~~~~~~~~~~~~~~~~~~############',
    full,
  ]
  const { h, run, thing } = den(
    [rows[0], '######~d~~~~o~~~~~~~~~~~~~~~############', ...rows.slice(2)],
    { d: duck({ id: 'duck' }), o: otter({ id: 'otter' }) },
    { x: at(24).x, y: at(0, 17).y },
  )
  const [bird, other] = [thing('duck'), thing('otter')]
  run('', 60)
  assert.ok(bird.afloat && other.afloat)
  run('left', 2 * second)
  assert.ok(h.swimming)
  run('', 6 * second)
  assert.ok(Math.abs(bird.x - h.x) < 60, String(bird.x - h.x))
  for (const it of [bird, other]) {
    assert.ok(it.afloat)
    assert.ok(it.x > at(6).x && it.x < at(28).x)
  }
})

test('Puffins lie flat while it is loud, and get up', () => {
  const { w, run, thing } = den(flat('#..............p.......................#'), {
    p: puffin({ id: 'it' }),
  })
  const it = thing('it')
  run('', 60)
  w.call('thud', it.x, it.y, null)
  run('', 10)
  assert.ok(it.low)
  run('', 4 * second)
  assert.equal(it.low, false)
})

test('A mole digs only while nobody looks', () => {
  const { h, run, thing } = den(
    flat('#..............m.......................#'),
    { m: digger({ id: 'mole' }) },
    at(10),
  )
  const it = thing('mole')
  h.dir = 1
  run('', 3 * second)
  assert.ok(it.caught > 1)
  const { dug } = it
  run('', second)
  assert.equal(it.dug, dug)
  h.dir = -1
  run('', 3 * second)
  assert.ok(it.dug > dug)
})

test('Where one sheep jumped over nothing the next one jumps too', () => {
  const { run, thing } = den(flat('#..............s..t....................#'), {
    s: sheep({ id: 'a', stays: 0.5 }),
    t: sheep({ id: 'b', stays: 0.5 }),
  })
  const [a, b] = [thing('a'), thing('b')]
  a.fence = b.homeX + 20
  assert.ok(run('', 60 * second, () => b.fence === a.fence && b.hop !== null))
})

test('Squirrels, pigeons and hares keep within their range, on their floor', () => {
  const rows = [
    '#.......=========================......#',
    '#.......=========================......#',
    full,
    full,
  ]
  const { land, run } = den(
    ['#..............q...p...h...............#', ...rows],
    { q: squirrel({}), p: pigeon({}), h: hare({}) },
    at(3),
  )
  const all = land.things
  run('', 60 * second, () => {
    for (const it of all)
      assert.ok(Math.abs(it.x - it.homeX) < it.range + 8 && it.y === it.homeY, it.name)
    return false
  })
})

test('Lamp beetles go dark for three seconds when somebody runs past', () => {
  const { w, run, thing } = den(flat('#..............b.......................#'), {
    b: life.beetles({ id: 'b', lamps: true }),
  })
  const it = thing('b')
  run('', 4 * second)
  const lit = () => w.lights.some((one) => Math.abs(one.x - it.x) < 130 && one.radius === 26)
  assert.ok(lit())
  w.call('thud', it.x, it.y, null)
  run('', 60)
  assert.equal(lit(), false)
  run('', 5 * second)
  assert.ok(lit())
})

test('A loaf is still a loaf for a goat without a way', () => {
  const { run, thing } = den(flat('#..............g.....l.................#'), {
    g: goat({ id: 'goat' }),
    l: loaf({ id: 'loaf' }),
  })
  assert.ok(run('', 12 * second, () => thing('goat').fed))
})

test('The rooms of the creatures lead into each other', () => {
  const { h, land } = open(home, { x: home.at[0] + 40, y: home.at[1] + 280 })
  assert.ok(h && land.things.length > 20)
  for (let n = 0; n + 1 < home.rooms.length; n++) {
    const rows = (i) => home.rooms[i].map.trim().split('\n')
    const [a, b] = [rows(n), rows(n + 1)]
    const both = a.map((row, i) => row[39] === '.' && b[i][0] === '.')
    const floor = both.lastIndexOf(true)
    const tall = floor - both.lastIndexOf(false, floor)
    assert.ok(tall >= 3, `room ${n} to ${n + 1}: ${tall} rows open`)
    assert.ok('#='.includes(a[floor + 1][39]) && '#='.includes(b[floor + 1][0]), 'level at ' + n)
  }
})

test('She can walk, swim and climb from the goat to the cave of the bats, and back', () => {
  const { h, run } = open(home, { x: home.at[0] + 640 * 2 - 100, y: home.at[1] + 288 })
  const over = (keys, there) => {
    for (let n = 0; n < 120 && !there(); n++) run(n % 2 ? keys : keys + '+jump', 30, there)
    return there()
  }
  assert.ok(
    over('right', () => h.x > home.at[0] + 640 * 3 + 120 && !!h.ground),
    'there: ' + h.x,
  )
  assert.ok(
    over('left', () => h.x < home.at[0] + 640 * 2 - 120 && !!h.ground),
    'and back: ' + h.x,
  )
})

test('With reduced motion a flock still comes, sits and leaves', () => {
  const { w, run, thing } = den(flat('#...................f..................#'), {
    f: flock({ id: 'birds', goal: [0, 0], n: 5, near: 500 }),
  })
  w.reduced = true
  run('', 10 * second)
  const birds = thing('birds')
  assert.equal(seated(birds), 5)
  w.call('thud', birds.x, birds.y, null)
  run('', second)
  assert.equal(seated(birds), 0)
})
