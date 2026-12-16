import { locals } from '../src/frontier/journey.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { advance, action, respawn, newGame } from '../src/game.js'
import { saveProgress, loadProgress } from '../src/progress.js'
import { routes } from '../src/frontier/routes.js'
import { crossing, berth } from '../src/frontier/travel.js'
import { replay } from '../tools/agent/replay.mjs'
import { guide } from '../tools/agent/frontier.mjs'

function stopAt(g, x) {
  const h = g.away.hero
  for (let i = 0; i < 1700; i++) {
    if (Math.abs(h.x - x) < 1.8) {
      for (let j = 0; j < 12; j++) advance(g, { down: true })
      return
    }
    advance(g, { right: h.x < x, left: h.x > x, down: !g.away.ride })
  }
  assert.fail('Could not reach ' + x + ' in ' + g.away.zone.id + ' at ' + h.x)
}
function use(g, event) {
  const label = action(g)
  assert.ok(label, 'Missing prompt at ' + g.away?.hero.x)
  assert.equal(advance(g, { use: true }), event, label)
}
test('An all-input expedition reaches twelve signals, sails, drives, dives and brings Pip home', () => {
  const { game: g } = replay({ route: guide().entrance })
  const memory = new Map()
  const storage = { getItem: (key) => memory.get(key), setItem: (k, v) => memory.set(k, v) }
  for (const zone of routes) {
    assert.equal(g.away.zone.id, zone.id)
    stopAt(g, 190 + g.world.zones[g.region].night * 29)
    use(g, 'talk')
    stopAt(g, 310)
    use(g, 'gather')
    if (crossing(zone)) {
      stopAt(g, 394)
      use(g, 'ride')
      assert.equal(g.away.ride, zone.ride)
      stopAt(g, berth(zone, 1036))
      use(g, 'leave')
    }
    stopAt(g, 1120)
    use(g, 'repair')
    stopAt(g, locals(g)[1].x)
    use(g, 'friend')
    assert.equal(saveProgress(g, storage), true)
    assert.deepEqual(loadProgress(storage).journey.tales.save(), g.journey.tales.save())
    if (zone.id === 'basin') break
    stopAt(g, 1410)
    use(g, 'join')
  }
  stopAt(g, 190 + g.world.zones[g.region].night * 29)
  assert.equal(action(g), 'Call Pip')
  use(g, 'talk')
  assert.match(g.notice, /Pip/)
  stopAt(g, 103)
  use(g, 'leave')
  assert.equal(g.away, null)
  assert.equal(action(g), 'Voyage')
  use(g, 'join')
  assert.equal(g.away.zone.id, 'basin')
  respawn(g)
  assert.equal(g.away, null)
  assert.equal(g.hero.x, newGame().hero.x)
})
test('Travel does not corrupt existing saves or allow crossing open water on foot', () => {
  const { game: g } = replay({ route: guide().entrance })
  stopAt(g, 394)
  for (let i = 0; i < 230; i++) advance(g, { right: true, jump: i === 0, held: true })
  assert.equal(g.away.hero.x, 394)
  let data
  saveProgress(g, { setItem: (_, value) => (data = JSON.parse(value)) })
  data.journey = { tales: { id: 'bad' }, seen: ['absent'], last: 'bad', puzzles: false }
  const fresh = loadProgress({ getItem: () => JSON.stringify(data) })
  assert.deepEqual(fresh.coins, g.coins)
  assert.equal(fresh.journey.last, 'coast')
  assert.equal(fresh.journey.seen.size, 0)
})

test('Boat and train markers work from both directions, including partial reloads', async () => {
  const { study } = await import('../tools/agent/frontier.mjs')
  const { journal, journey } = await import('../src/frontier/journey.js')
  for (const id of ['coast', 'rail']) {
    for (const east of [true, false]) {
      const g = newGame()
      study(g, { id, x: east ? 394 : 1036 })
      use(g, 'ride')
      for (let tick = 0; tick < 620; tick++) {
        const label = action(g)
        if (['Haul net', 'Whistle'].includes(label)) {
          use(g, 'chime')
          g.journey = journey(JSON.parse(JSON.stringify(journal(g.journey))))
        }
        advance(g, { right: east, left: !east })
      }
      assert.equal(g.journey.trials.solved(id), true)
      use(g, 'leave')
    }
  }
})
test('Fireflies lie on real gliding and swinging paths. Riders land on terrain', async () => {
  const { study } = await import('../tools/agent/frontier.mjs')
  for (const id of ['cloud', 'ember']) {
    const g = newGame()
    study(g, { id, x: id === 'cloud' ? 422 : 720 })
    use(g, 'ride')
    for (let i = 0; i < 630 && g.away.ride; i++) {
      const h = g.away.hero
      advance(g, { right: id === 'cloud' || h.vx > 0, left: id === 'ember' && h.vx <= 0 })
      assert.ok(g.away.hero.y <= g.away.zone.ground(g.away.hero.x) + 0.001)
      if (g.journey.trials.solved(id)) break
    }
    assert.equal(g.journey.trials.solved(id), true, id)
    if (g.away.ride) use(g, 'leave')
    for (let i = 0; i < 280; i++) advance(g, {})
    assert.equal(g.away.hero.ground, g.away.zone.terrain)
  }
})

test('A diver rests at an exit without continuous input and can swim up again', async () => {
  const { study } = await import('../tools/agent/frontier.mjs')
  const g = newGame()
  study(g, { id: 'drowned', x: 103 })
  for (let i = 0; i < 300; i++) advance(g, {})
  assert.equal(action(g), 'Sunset Lake')
  const floor = g.away.hero.y
  for (let i = 0; i < 65; i++) advance(g, { up: true })
  assert.ok(g.away.hero.y < floor - 40)
  for (let i = 0; i < 180; i++) advance(g, { down: true })
  for (let i = 0; i < 360; i++) advance(g, {})
  use(g, 'leave')
})
