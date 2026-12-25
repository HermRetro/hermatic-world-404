import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import bench from '../benches/movers.js'
import { fits } from '../../../src/lands/kit/body.js'
import { hand } from '../../../src/lands/kit/parts/loads/load.js'

const size = 16
const [left, top] = bench.at
const at = (col, row = 16) => ({ x: left + col * size + 8, y: top + row * size })
const start = (col, row, more) => open(bench, { ...at(col, row), ...more })
const squeezed = ({ w, h }) => !fits(w, h, Math.round(h.x), Math.round(h.y))
/** Puts her on the deck of a machine, `aside` pixels from its middle. */
function board({ h, run }, it, aside = 0) {
  Object.assign(h, { x: it.x + aside, y: it.y - it.h, vx: 0, vy: 0, ground: null, hold: null })
  run('', 4)
  assert.ok(h.ground === it, 'she stands on it')
}
const put = ({ w }, it, on, aside = 0) => hand(w, it, on.x + aside, Math.round(on.y) - on.h)
function heard(w, it) {
  const names = []
  const call = w.call
  w.call = (name, x, y, by, ...rest) => {
    if (!it || by === it) names.push(name)
    return call(name, x, y, by, ...rest)
  }
  return names
}

// ---- What weighs

test('A pan rises with less than it lifts, stands with as much and sinks with more', () => {
  const game = start(6)
  const { w, run, thing, land } = game
  const pan = thing('pan')
  const names = heard(w)
  run('', 30)
  assert.ok(pan.y < pan.homeY, 'empty it rises')
  put(game, thing('crate'), pan)
  board(game, pan)
  run('', 60)
  const y = pan.y
  run('', 120)
  assert.equal(pan.y, y, 'she and a crate are two: it hangs still, half way')
  assert.ok(pan.part > 0 && pan.part < 1)
  thing('crate').weight = 2
  run('', 200)
  assert.equal(pan.y, pan.homeY, 'one more and it is down')
  thing('crate').weight = 0.5
  run('', 70)
  const before = pan.y
  run('', 60)
  assert.ok(Math.abs(before - pan.y - 30) < 2, 'sixty pixels a second: ' + (before - pan.y))
  run('', 300)
  assert.equal(pan.y, pan.homeY - 9 * size)
  assert.ok(w.on(land, 'high'))
  assert.ok(names.filter((name) => name === 'bell').length >= 3, 'it rings when it leaves and arrives')
  assert.ok(!squeezed(game))
})

test('A crate left on a pan weighs as much while nobody is near', () => {
  const game = start(6)
  const { w, run, thing, land } = game
  const pan = thing('pan')
  put(game, thing('stone'), pan, -8)
  run('', 60)
  const y = pan.y
  Object.assign(w.hero, at(70, 60))
  run('', 60)
  assert.ok(!w.awake.includes(thing('stone')), 'the stone sleeps')
  assert.ok(land.things.includes(pan) && w.awake.includes(pan))
  assert.equal(pan.y, y)
  assert.equal(pan.load, 2)
})

test('A cord pulls a basket down whatever it wants, and lets it go again', () => {
  const game = start(21)
  const { w, run, thing, land } = game
  const basket = thing('basket')
  run('', 400)
  assert.equal(basket.y, basket.homeY - 8 * size)
  w.set(land, 'down', true)
  run('', 400)
  assert.equal(basket.y, basket.homeY)
  w.set(land, 'down', false)
  run('', 40)
  assert.equal(basket.y, basket.homeY, 'it waits half a second')
  run('', 60)
  assert.ok(basket.y < basket.homeY)
})

// ---- What goes as she behaves

test('The walker goes while she stands still, stops when she walks, and turns round at the end', () => {
  const game = start(36)
  const { h, run, thing } = game
  const it = thing('walker')
  board(game, it)
  run('', 60)
  assert.equal(it.x, it.homeX, 'it does not believe her yet')
  run('', 240)
  const far = it.x - it.homeX
  assert.ok(far > 100 && far < 140, 'it went ' + far)
  assert.ok(Math.abs(h.x - it.x) < 1)
  run('left', 20)
  run('right', 20)
  const x = it.x
  run('left', 8)
  assert.ok(Math.abs(it.x - x) < 5)
  run('', 120 * 7)
  assert.equal(it.x, it.homeX + 25 * size)
  run('', 120 * 9)
  assert.equal(it.x, it.homeX, 'and back')
  assert.ok(h.ground === it && !squeezed(game))
})

test('The slab goes where she leans, remembers its way and flies back along it at a bell', () => {
  const game = start(12, 70)
  const { w, h, run, thing } = game
  const it = thing('slab')
  board(game, it, 40)
  run('', 240)
  assert.ok(it.x - it.homeX > 100, 'to the right: ' + (it.x - it.homeX))
  assert.ok(it.y > it.homeY, 'and lower')
  h.x = it.x
  run('', 60)
  const x = it.x
  run('', 30)
  assert.ok(Math.abs(it.x - x) < 4, 'in the middle it goes nowhere')
  const way = it.trail.map(([u, v]) => [u, v])
  assert.ok(way.length > 20)
  assert.ok(way.every(([u, v], n) => !n || Math.hypot(u - way[n - 1][0], v - way[n - 1][1]) >= 4))
  w.call('bell', h.x, h.y)
  let fastest = 0
  let last = it.x
  run('', 400, () => {
    fastest = Math.max(fastest, (last - it.x) * 120)
    last = it.x
    assert.ok(!squeezed(game))
    return !it.homing
  })
  assert.deepEqual([it.x, it.y], [it.homeX, it.homeY])
  assert.ok(h.ground === it, 'she came along')
  assert.ok(fastest > 90 && fastest < 260, 'at ' + fastest)
})

// ---- What swings and turns

test('She drives the bob with her keys, and without them it swings on as it was', () => {
  const game = start(14, 24)
  const { h, run, thing } = game
  const it = thing('bob')
  board(game, it)
  run('', 130)
  assert.equal(it.width, 0, 'it hangs still')
  // Always the key along its motion.
  const pump = (seconds, way) => {
    for (let n = 0; n < seconds * 120; n++) {
      const going = Math.cos(it.turn) >= 0 ? 1 : -1
      h.x = it.x
      h.vx = 0
      run(going * way > 0 ? 'right' : 'left')
      if (h.ground !== it) break
      assert.ok(!squeezed(game))
    }
  }
  pump(3.4 * 3, 1)
  assert.ok(h.ground === it, 'she still stands on it')
  const wide = (it.width * 180) / Math.PI
  assert.ok(wide > 12 && wide < 20, 'about six degrees a swing: ' + wide)
  h.x = it.x
  run('', 2)
  const { width } = it
  run('', 500)
  assert.equal(it.width, width)
  pump(3.4, -1)
  assert.ok(it.width < width)
})

test('A clock drives the other bob, and she never does; it ticks each time it turns', () => {
  const game = start(34, 24)
  const { w, h, run, thing } = game
  const it = thing('ticker')
  const names = heard(w)
  run('', 408)
  assert.ok(Math.abs((it.width * 180) / Math.PI - 30) < 0.01)
  assert.equal(names.filter((name) => name === 'knock').length, 2, 'twice in 3.4 seconds')
  h.y = top + 30 * size
  run('right', 100)
  assert.ok(Math.abs((it.width * 180) / Math.PI - 30) < 0.01)
})

test('The wheel waits whenever a seat has come to the stop, and says so', () => {
  const { run, thing } = start(50, 36)
  const it = thing('wheel')
  run('', 120 * 14)
  assert.ok(it.stops >= 1 && it.stops <= 3, String(it.stops))
  run('', 120 * 8, () => it.rested > 2.9)
  const { angle } = it
  run('', 200)
  assert.equal(it.angle, angle)
  run('', 240)
  assert.notEqual(it.angle, angle)
})

test('The hands of a clock are wheels with their seats in a row', () => {
  const game = start(66, 36)
  const { run, thing, land, w } = game
  run('', 360)
  const hub = thing('minutes')
  assert.ok(Math.abs(hub.angle - (w.time / 12) * 2 * Math.PI) < 0.06)
  const seats = land.things.filter((it) => it.hub === hub)
  assert.equal(seats.length, 5)
  const angles = seats.map((it) => Math.atan2(it.y - 34 - (hub.homeY - hub.radius), it.x - hub.homeX))
  for (const angle of angles) assert.ok(Math.abs(angle - angles[0]) < 0.05, String(angles))
})

// ---- What sounds and breaks

test('Each bellows throws her and sounds its own note', () => {
  const game = start(4, 56)
  const { w, h, run, thing } = game
  for (const n of [0, 3]) {
    const it = thing('note-' + n)
    Object.assign(h, { x: it.x, y: it.y - it.h - 30, vx: 0, vy: 0, ground: null })
    run('', 40)
  }
  assert.deepEqual(
    w.notes.map(({ note, by }) => [note, by.name]),
    [
      [0, 'note-0'],
      [3, 'note-3'],
    ],
  )
})

test('A crust bears whoever walks over it and breaks when she lands on it, or a stone does', () => {
  const crossing = start(31, 56)
  crossing.run('right', 180)
  assert.ok(crossing.h.x > crossing.thing('crust').x + 80, 'she has crossed it')
  assert.equal(crossing.thing('crust').state, 'whole')
  const game = start(31, 56)
  const { h, w, run, thing } = game
  const it = thing('crust')
  board(game, it)
  run('jump', 4)
  run('', 120, () => it.state !== 'whole')
  assert.notEqual(it.state, 'whole')
  run('', 60)
  assert.ok(h.y > it.y - it.h, 'she has fallen through')
  const other = start(31, 56)
  const load = other.thing('roll')
  hand(other.w, load, other.thing('crust').x, it.y - it.h - 60)
  other.run('', 120)
  assert.notEqual(other.thing('crust').state, 'whole')
  assert.ok(w)
})

test('Icicles stop her when she comes slowly, and shatter when she runs into them', () => {
  const game = start(45, 56)
  const { w, h, run, thing } = game
  const it = thing('icicles')
  h.x = it.x - it.w / 2 - 12
  for (let n = 0; n < 40; n++) run(n % 4 ? '' : 'right')
  assert.ok(!it.broken && h.x < it.x - it.w / 2)
  h.x -= 70
  run('right', 160)
  assert.ok(it.broken && h.x > it.x)
  assert.ok(w.kept(it))
})

test('A plate for a finch wants more than nothing and less than her', () => {
  const game = start(52, 56)
  const { h, w, run, thing, land } = game
  const it = thing('finch')
  let weight = 1
  Object.defineProperty(h, 'weight', { value: () => weight })
  Object.assign(h, { x: it.x, y: it.y, vx: 0, vy: 0, ground: null })
  run('', 30)
  assert.ok(h.ground === it)
  assert.ok(!w.on(land, 'finch') && it.heavy, 'she is too heavy')
  weight = 0.25
  run('', 60)
  assert.ok(w.on(land, 'finch') && !it.heavy)
  weight = 0.1
  run('', 30)
  assert.ok(!w.on(land, 'finch'))
  assert.equal(it.load, 0.1)
})

test('A lift rings its bell when it sets off and when it is there', () => {
  const game = start(69, 56)
  const { w, run, thing } = game
  const names = heard(w, thing('lift'))
  run('', 600)
  assert.ok(thing('lift').along === thing('lift').length)
  assert.deepEqual(
    names.filter((name) => name === 'bell'),
    ['bell', 'bell'],
  )
})

test('Her hands follow the valve: they know how far it has turned', () => {
  const { h, run, thing } = start(63, 56)
  run('use', 1)
  const it = thing('valve')
  assert.equal(h.hold?.stance, 'crank')
  const turns = []
  run('use', 100, () => {
    if (h.hold) turns.push(h.hold.turn)
    return false
  })
  assert.ok(turns.length > 50 && turns.at(-1) > turns[10] && turns[10] > 0)
  assert.equal(h.hold.turn, it.turn * it.turns)
})
test('What breaks falls to the ground under it and no farther', () => {
  const crust = start(38, 54)
  const slab = crust.thing('crust')
  board(crust, slab)
  crust.run('jump', 4)
  crust.run('', 160, () => slab.state === 'gone')
  // Its hollow is two squares deep, and it takes up the upper one itself.
  assert.equal([...new Set(slab.fall)].join(), '16')
  const ice = start(45, 56)
  const it = ice.thing('icicles')
  ice.run('right', 160)
  assert.equal(it.parts.length, 18, 'six icicles in three pieces')
  const ends = it.parts.map(({ to, far }) => it.y - it.h + to + far)
  assert.equal([...new Set(ends)].join(), String(top + 56 * size))
})

test('Splinters lie on the floor they were told of', () => {
  const { w, run } = start(45, 56)
  w.puff({ x: 0, y: 0, count: 5, life: 2, gravity: 300, floor: 40, size: 2, colors: ['#123456'] })
  run('', 90)
  const mine = w.bits.list.filter((one) => one.color === '#123456')
  assert.equal(mine.map((one) => one.y).join(), '38,38,38,38,38')
})

