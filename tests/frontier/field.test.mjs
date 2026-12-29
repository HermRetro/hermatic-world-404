import test from 'node:test'
import assert from 'node:assert/strict'
import { anchor } from '../../src/frontier/travel.js'
import { sail } from '../helpers/coast.mjs'
import { journal, journey } from '../../src/frontier/journey.js'

function earned({ g }) {
  const { id } = g.away.zone
  const back = journey(JSON.parse(JSON.stringify(journal(g.journey))))
  assert.ok(back.puzzles.solved(id) || back.trials.solved(id), id)
  assert.ok(!back.tales.state(id).restored)
  assert.equal(g.notice, 'Constellation found')
}

test('A peal can travel under the other arches. Sounding a stored note uses its own bell', () => {
  const s = sail('drowned', 860)
  const { cast, press, station, g, read } = s
  cast('fork')
  assert.equal(g.away.echo.index, 2)
  assert.deepEqual(read(), [0])
  station(0)
  cast('fork')
  assert.equal(g.away.rang.index, 2)
  assert.deepEqual(read(), [1])
  press('use')
  cast('fork')
  station(1)
  press('use')
  assert.equal(g.away.rang.index, 1)
  cast('fork')
  assert.equal(g.away.rang.index, 0)
  station(2)
  press('use')
  earned(s)
})

test('A plug can release water from across the bank, but a broken joint admits the tide', () => {
  const s = sail('shore', 642)
  const { station, press, cast, read, to } = s
  cast()
  assert.deepEqual(read(), [1, 2, 2])
  station(0)
  press('use')
  press('use')
  to(643)
  cast()
  assert.deepEqual(read(), [3, 1, 2])
  station(2)
  cast()
  cast()
  earned(s)
})

test('The gust spins the loose sail and the thread pulls back the last one', () => {
  const s = sail('amber', 524)
  s.cast('umbrella')
  assert.deepEqual(s.read(), [1, 3, 2])
  s.station(2)
  s.cast()
  earned(s)
})

test('A cable brings sap to the far cap without feeding the middle', () => {
  const s = sail('root', 580)
  const { cast, press, read, station, g } = s
  cast('cable')
  assert.ok(g.away.link)
  cast('cable')
  assert.ok(!g.away.link)
  assert.deepEqual(read(), [0, 1, 2])
  cast('cable')
  station(2)
  cast('cable')
  assert.deepEqual(read(), [1, 1, 3])
  station(0)
  press('use')
  press('use')
  earned(s)
})

test('Pulling on the empty east cradle brings ice back through the long channel', () => {
  const s = sail('frost', 860)
  const { cast, press, read, station } = s
  cast()
  assert.deepEqual(read(), [4, 1, 1])
  cast()
  assert.deepEqual(read(), [3, 1, 2])
  station(0)
  press('use')
  earned(s)
})

test('The lens holds a dark mirror steady until the advancing beam catches it', () => {
  const s = sail('glass', 580, true)
  const { cast, press, read, station, g } = s
  cast()
  cast('lens')
  assert.deepEqual(read(), [0, 2, 3])
  assert.equal(g.away.brace.index, 0)
  station(2)
  press('use')
  press('use')
  assert.ok(!g.journey.puzzles.lights('glass')[0])
  assert.equal(g.away.brace.index, 0)
  station(1)
  press('use')
  assert.equal(g.away.brace, null)
  earned(s)
})

test('A footprint stops the ratchet and a wound spring turns after she walks away', () => {
  const s = sail('silent', 860)
  const { cast, press, read, station, g } = s
  cast('ink')
  station(0)
  cast('key')
  station(2)
  assert.deepEqual(read(), [4, 3, 0])
  assert.ok(g.away.spring)
  press('', 375)
  assert.deepEqual(read(), [5, 4, 0])
  assert.ok(!g.away.spring && !g.away.brace)
  cast('ink')
  station(0)
  press('use')
  assert.deepEqual(read(), [0, 5, 0])
  station(2)
  cast('ink')
  station(1)
  press('use')
  earned(s)
})

test('The other column can be wound while a chart is projected. Lower a star past zero and back', () => {
  const s = sail('basin', 580)
  const { cast, press, read, station, g } = s
  cast('lens')
  assert.ok(g.away.project)
  for (let n = 0; n < 5; n++) cast()
  assert.deepEqual(read(), [6, 6, 5])
  cast('key')
  station(2)
  press('use')
  press('use')
  station(1)
  press('', 370)
  assert.deepEqual(read(), [0, 6, 0])
  press('use')
  earned(s)
})

test('A held whistle is for one post. Leaving the train cannot take it to the next journey', () => {
  const { cast, press, read, g } = sail('rail', 394)
  assert.equal(press('use'), 'ride')
  cast('flag')
  assert.ok(g.away.ready)
  assert.ok(press('right', 500, (h) => h.x > 805))
  assert.equal(read(), 1)
  assert.ok(!g.away.ready)
  cast('flag')
  press('right', 505)
  assert.equal(read(), 5)
  press('use')
  assert.equal(g.away.ride, '')
})

test('Riding past a buoy leaves it empty until a hand or a launched hook reaches it', () => {
  const { cast, press, read, g } = sail('coast', 394)
  assert.equal(press('use'), 'ride')
  assert.equal(cast(), 'chime')
  assert.equal(read(), 1)
  assert.equal(cast(), 'locked')
  assert.equal(read(), 1)
  assert.ok(press('right', 550, (h) => h.x > 792))
  assert.equal(read(), 1)
  assert.equal(cast(), 'chime')
  assert.equal(read(), 5)
  assert.equal(g.away.caught.index, 2)
})

test('Call both swarms early. The knot follows her grip and remains beneath the boughs during repeated swings', () => {
  const s = sail('ember', 720)
  const { g, press, cast, read } = s
  assert.equal(press('use'), 'ride')
  assert.equal(cast('flag'), 'locked')
  assert.ok(press('right', 90, (h) => h.x > 805))
  assert.equal(read(), 0)
  assert.equal(cast('flag', 'right'), 'chime')
  assert.equal(read(), 2)
  press('right', 49)
  assert.ok(press('left', 240, (h) => h.x < 635))
  assert.equal(read(), 2)
  assert.equal(cast('flag', 'left'), 'chime')
  earned(s)
  for (let n = 0; n < 4500; n++) {
    const h = g.away.hero
    press(h.vx > 0 ? 'right' : 'left')
    assert.ok(h.y > 160)
    assert.ok(h.y <= g.away.zone.ground(h.x))
    const span = Math.hypot(h.x - anchor.anchorX, h.y - anchor.grip - anchor.anchorY)
    assert.ok(Math.abs(span - anchor.length) < 1e-7)
  }
  assert.equal(press('jump'), 'leave')
  press('', 170)
  assert.equal(g.away.hero.ground, g.away.zone.terrain)
})

test('The umbrella checks a dive. The thermal and the last two swarms still work after a signal at launch', () => {
  const s = sail('cloud', 422)
  const { g, press, cast, read } = s
  assert.equal(press('use'), 'ride')
  assert.ok(press('right', 100, (h) => h.x > 509))
  assert.equal(read(), 0)
  assert.equal(cast('flag', 'right'), 'chime')
  assert.equal(read(), 1)
  assert.ok(g.away.hero.vy > 0)
  assert.equal(cast('umbrella', 'right'), 'operate')
  assert.ok(g.away.hero.vy < 3)
  assert.ok(g.away.canopy)
  assert.ok(press('right', 350, () => read() === 7))
  assert.ok(!g.away.canopy)
  earned(s)
  assert.equal(press('use'), 'leave')
  press('', 160)
  assert.equal(g.away.hero.ground, g.away.zone.terrain)
})
