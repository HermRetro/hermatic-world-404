import assert from 'node:assert/strict'
import test from 'node:test'
import { at, begin, colOf, ticks } from '../helpers/mines.mjs'
import { great, passed } from '../../src/lands/mines/behind/hearing.js'

// What the painter of the mines has set down: it answers to sound, and only when the sound has got there.

/** The mine with one of those behind it called at once, and all others kept away. */
function stage(col, row, name, more = {}) {
  const game = begin(col, row, more)
  const { far, close } = game.land.state.behind
  const cast = [...far, ...close]
  for (const it of cast) {
    if (!it.comes) continue
    it.comes =
      it.name === name
        ? { after: 0, chance: 1, rest: 999, hears: it.comes.hears }
        : { when: 'nobody ever sets this' }
  }
  return { ...game, cast, it: cast.find((one) => one.name === name) }
}
const ring = ({ w }, col, row, voice = 'low', range = 480) => {
  const { x, y } = at(col, row)
  w.call('chime', x, y - 16, null, range, { voice })
}

test('Nine carts go by, and their bell is heard three seconds after they have gone', () => {
  const { it, run, w } = stage(88, 16, 'carts-high')
  assert.ok(
    run('', ticks(4), () => it.here),
    'they come',
  )
  const gone = () => it.x - 280 > it.homeX + 200
  assert.ok(run('', ticks(12), gone))
  const since = w.time
  assert.equal(it.rang, null)
  assert.ok(run('', ticks(6), () => it.rang !== null))
  assert.ok(w.time - since > 2.5 && w.time - since < 3.5, String(w.time - since))
})

test('The bats shut their eyes where a ring has got to, and open them behind it', () => {
  const game = stage(50, 67, 'bats')
  const { it, run, wait } = game
  const awake = () => it.lids?.every((lid) => lid === 1)
  assert.ok(run('', ticks(9), awake))
  ring(game, 60, 66)
  const shut = []
  for (let n = 0; n < 24; n++) {
    wait(0.1)
    shut.push(it.lids.filter((lid) => lid < 0.5).length)
  }
  assert.ok(shut[0] < 4, 'not before it is there')
  const jumps = shut.map((many, n) => many - (shut[n - 1] ?? many))
  assert.ok(Math.max(...shut) > 20 && Math.max(...jumps) < 9, 'one row after the other: ' + shut)
  assert.ok(run('', ticks(9), awake))
})

test('The other one stops for a low great stone alone, and then goes on', () => {
  const game = stage(80, 56, 'other-one')
  const { it, run, wait } = game
  assert.ok(run('', ticks(4), () => it.here))
  wait(8)
  ring(game, 70, 55, 'high')
  wait(2)
  assert.ok(it.speed > 0.9 && it.open === 0)
  ring(game, 70, 55, 'low')
  wait(3)
  assert.ok(it.speed < 0.05 && it.open > 0.9)
  const { x } = it
  wait(9)
  assert.ok(it.x > x + 100 && it.open < 0.1)
})

test('Somebody answers a great stone from her third visit on, three seconds later and in its voice', () => {
  const game = stage(57, 56, 'answer')
  const { it, run, wait } = game
  wait(2)
  assert.ok(!it.here)
  ring(game, 57, 55, 'high')
  assert.ok(run('', ticks(1), () => it.here))
  wait(2.6)
  assert.equal(it.struck, 0)
  wait(0.8)
  assert.ok(it.struck > 0 && it.voice === 'high')
})

test('The cricket on the glass leaps away when a sound gets to it', () => {
  const game = stage(60, 68, 'cricket')
  const { it, run, wait } = game
  assert.ok(run('', ticks(4), () => it.here))
  wait(4)
  assert.ok(!it.off)
  ring(game, 62, 66, 'high')
  assert.ok(run('', ticks(1.5), () => it.off))
  assert.ok(run('', ticks(2), () => !it.here))
})

test('The lens shines on the lid once the ring in the cabin is whole', () => {
  const { cast, land, w, wait } = stage(138, 14, 'nobody')
  const it = cast.find((one) => one.name === 'eyelid')
  wait(1)
  assert.equal(it.bright, 0)
  w.set(land, 'beam', true)
  wait(3)
  assert.equal(it.bright, 1)
})

test('The first stone she strikes comes by once more on a later visit, and never again', () => {
  const first = begin(39, 14)
  const { w, land } = first
  const stone = land.things.find((it) => colOf(it.x) > 39 && colOf(it.x) < 40 && it.voice)
  stone.kind.use(stone, w)
  first.wait(0.2)
  assert.equal(land.kept.first, 'middle')
  first.wait(14)
  assert.ok(!w.found.has('mines/first-note'), 'not on the same visit')

  const later = begin(60, 56, { kept: { first: 'middle', firstVisit: 0 } })
  const rings = () => later.w.waves.filter((call) => call.name === 'first')
  assert.ok(later.run('', ticks(30), () => rings().length > 0))
  const [call] = rings()
  assert.ok(call.voice === 'middle' && call.x < later.h.x - 400, 'out of the west')
  later.wait(20)
  assert.equal(rings().length, 0)
  later.wait(15)
  assert.equal(rings().length, 0, 'once in a game')
})

test('A puddle shivers just before the ring is there, and a candle leans away from it', () => {
  const wet = begin(60, 75)
  const puddle = wet.land.things.find((it) => it.name.endsWith('puddle-55'))
  wet.wait(4)
  ring(wet, 65, 74)
  assert.ok(wet.run('', ticks(2), () => wet.w.time - puddle.shook < 0.05))
  assert.ok(passed(wet.w, puddle.x, puddle.y) > 90, 'the ring is still on its way')
  assert.ok(wet.run('', ticks(0.4), () => passed(wet.w, puddle.x, puddle.y) < 1))

  const choir = begin(20, 56)
  const candle = choir.land.things.find((it) => it.name.endsWith('candle-15'))
  for (const [col, way] of [
    [28, -1],
    [6, 1],
  ]) {
    choir.wait(20)
    ring(choir, col, 55, 'high')
    const since = choir.w.time
    assert.ok(choir.run('', ticks(3), () => candle.reached > since))
    assert.equal(candle.from, way)
  }
})

test('Every step of crystal has something it grows out of', () => {
  const { land, w } = begin(60, 56)
  const loose = []
  const leaves = land.things.filter((it) => it.name.includes('leaf-'))
  assert.ok(leaves.length >= 20)
  const rock = (x, y) => w.plane.filled(x, y, y + 1)
  const posts = land.things.filter((it) => it.name.endsWith('hoist'))
  for (const it of leaves) {
    const y = it.y - 6
    if (it.post) {
      const x = it.x + it.side * (it.w / 2 + 5)
      const near = posts.some((one) => Math.abs(Math.abs(one.x - x) - (one.w / 2 - 11)) < 6)
      if (!(near && y > posts[0].y - posts[0].h)) loose.push(it.name + ' has no post')
    } else if (it.side) {
      const beside = [18, 26, 34].some((far) => [0, 18].some((up) => rock(it.x + it.side * far, y - up)))
      if (!beside) loose.push(it.name + ' has no rock beside it')
    } else if (it.hangs) {
      const above = [0, 8, 16, 24].some((far) => rock(it.x, it.y - it.hangs - far))
      if (!above) loose.push(it.name + ' has no rock above it')
    } else {
      const wall = !!w.plane.landAt(it.x, y)
      if (!wall) loose.push(it.name + ' has no wall behind it')
    }
  }
  assert.deepEqual(loose, [])
})

test('Whatever passes behind the mine has a way to be there without moving', () => {
  const { cast } = stage(60, 56, '')
  for (const it of cast) if (it.act.passes) assert.equal(typeof it.act.hold, 'function', it.name)
  const large = cast.filter((it) => it.act.large)
  assert.ok(cast.length >= 12 && large.length >= 3)
})

test('A sound is only great when a large stone made it', () => {
  const game = begin(60, 56)
  ring(game, 60, 55, 'low', 160)
  assert.equal(great(game.w, 0), null)
  ring(game, 60, 55, 'low')
  assert.equal(great(game.w, 0), 'low')
})
