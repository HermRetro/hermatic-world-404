import { percent, complete } from '../../src/game/completion.js'
import { sites } from '../../src/trails/districts/play.js'
import { discoveryKeys } from '../../src/interiors/places.js'
import { hollowKeys } from '../../src/trails/regions/lantern-hollow.js'
import { camps, cartridges, summit } from '../../src/trails/atlas.js'
import { journeyCounts, journeyComplete } from '../../src/frontier/journey.js'
import { test } from 'node:test'
import { playtest } from '../helpers/playtest.mjs'
import assert from 'node:assert/strict'
import { advance, action, respawn, newGame } from '../../src/game/index.js'
import { saveProgress, loadProgress, recordEvent } from '../../src/game/progress.js'
import { markers, routes } from '../../src/frontier/routes.js'
import { crossing } from '../../src/frontier/travel.js'
import { guide, study } from '../../tools/agent/frontier.mjs'
import { onOldTrails } from '../../src/scene/gestures.js'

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
function embark() {
  const g = newGame()
  for (const { ticks, ...input } of guide().entrance) {
    for (let i = 0; i < ticks; i++) advance(g, input)
  }
  assert.equal(g.away.zone.id, 'coast')
  return g
}

const paths = {
  shore: '001112',
  drowned: '20102',
  amber: '011122',
  frost: '00011',
  glass: '221000',
  root: '011222',
  silent: '001222',
  basin: '000122',
}
function stop(g, kind, index = undefined) {
  const site = g.away.sites.find((s) => s.kind === kind && s.index === index)
  assert.ok(site, g.away.zone.id + ' ' + kind)
  stopAt(g, site.x)
}

test('Her hand follows a part even when picking it up has already cleared its prompt', () => {
  for (const zone of routes) {
    for (const dir of [-1, 1]) {
      const g = newGame()
      const x = markers(zone).find((s) => s.kind === 'gather').x
      study(g, { id: zone.id, x: x - dir * 14 })
      const h = g.away.hero
      h.dir = -dir
      use(g, 'gather')
      assert.equal(h.dir, dir, zone.id)
      assert.equal(onOldTrails(g, h, 'gather', 0).goal.spot[0], x, zone.id)
    }
  }
})

function rideTrial(g, zone) {
  stop(g, 'board')
  use(g, 'ride')
  assert.equal(g.away.ride, zone.ride)
  for (let i = 0; i < 900 && g.away.ride; i++) {
    const { hero } = g.away
    if (['Haul net', 'Whistle'].includes(action(g))) use(g, 'chime')
    const left = zone.ride === 'rope' && hero.vx <= 0
    advance(g, { left, right: !left })
    if (!g.journey.trials.solved(zone.id)) continue
    if (crossing(zone) && action(g) !== 'Dismount') continue
    if (g.away.ride) use(g, 'leave')
    break
  }
  assert.ok(g.journey.trials.solved(zone.id), zone.id)
  for (let i = 0; i < 280; i++) advance(g, {})
  assert.equal(g.away.hero.ground, zone.terrain)
}

playtest('Walk the whole expedition, restore the twelve sites, then witness Pip return once', () => {
  const g = embark()
  const memory = new Map()
  const storage = { getItem: (key) => memory.get(key), setItem: (k, v) => memory.set(k, v) }
  for (const [count, zone] of routes.entries()) {
    const { id } = zone
    assert.equal(g.away.zone.id, id)
    assert.deepEqual(journeyCounts(g.journey), { stars: count, signals: count })
    stop(g, 'gather')
    use(g, 'gather')
    assert.equal(action(g), null)
    assert.equal(advance(g, { use: true }), undefined)
    if (zone.ride) rideTrial(g, zone)
    else {
      stop(g, 'repair')
      use(g, 'locked')
      assert.equal(g.journey.tales.state(id).restored, false)
      for (const [n, i] of [...paths[id]].entries()) {
        stop(g, 'puzzle', +i)
        use(g, 'chime')
        const last = n === paths[id].length - 1
        assert.equal(g.journey.puzzles.solved(id), last, id + ' move ' + n)
        assert.equal(g.notice === 'Constellation found', last)
        assert.equal(saveProgress(g, storage), true)
        g.journey = loadProgress(storage).journey
      }
      assert.equal(action(g), null)
      assert.equal(advance(g, { use: true }), undefined)
    }
    assert.deepEqual(journeyCounts(g.journey), { stars: count + 1, signals: count })
    assert.equal(journeyComplete(g.journey), false)
    stop(g, 'repair')
    if (count === 11) {
      // If the Observatory came first, the final repair itself must win
      // without requiring a second trip to the summit.
      const other = loadProgress(storage)
      other.restored = true
      other.carts = new Set([0, 1, 2])
      other.started = true
      other.away = { ...g.away, hero: { ...g.away.hero } }
      assert.equal(other.secret, false)
      const event = advance(other, { use: true })
      assert.equal(event, 'win')
      assert.equal(other.secret, true)
      assert.equal(other.phase, 'playing')
      recordEvent(other, event, storage)
      assert.equal(loadProgress(storage).secret, true)
      assert.equal(advance(other, { use: true }), undefined)
    }
    use(g, 'repair')
    assert.equal(g.notice.includes('Pip'), count === 11)
    assert.equal(action(g), null)
    assert.equal(advance(g, { use: true }), undefined)
    assert.equal(saveProgress(g, storage), true)
    const raw = JSON.parse([...memory.values()][0]).journey
    assert.deepEqual(journeyCounts(raw), { stars: count + 1, signals: count + 1 })
    assert.equal(journeyComplete(raw), count === 11)
    const loaded = loadProgress(storage)
    assert.deepEqual(loaded.journey.tales.save(), g.journey.tales.save())
    g.journey = loaded.journey
    if (id === 'basin') break
    stop(g, 'east')
    use(g, 'join')
  }
  assert.equal(journeyComplete(g.journey), true)
  stop(g, 'home')
  use(g, 'leave')
  assert.equal(g.away, null)
  assert.equal(action(g), 'Voyage')
  use(g, 'join')
  assert.equal(g.away.zone.id, 'basin')
  respawn(g)
  assert.equal(g.away, null)
  assert.equal(g.checkpoint.key, 'main:8')
  assert.equal(g.hero.x, g.checkpoint.fire.x)
  Object.assign(g.hero, { ground: summit, x: summit.x, y: summit.y })
  g.carts = new Set([0, 1, 2])
  assert.equal(advance(g, { use: true }), 'win')
  assert.equal(g.secret, true)
  assert.equal(complete(g), false)
  g.fires = new Set(camps.map((p) => p.id))
  g.carts = new Set(cartridges.keys())
  g.errands = new Set(sites.map((p) => p.id))
  g.discoveries = new Set([...discoveryKeys, ...hollowKeys])
  g.bells = 3
  assert.equal(percent(g), 100)
  assert.ok(saveProgress(g, storage))
  assert.equal(complete(loadProgress(storage)), true)
  for (const group of [g.fires, g.carts, g.errands, g.discoveries]) {
    const first = group.values().next().value
    group.delete(first)
    assert.equal(complete(g), false, first)
    group.add(first)
  }
})

test('Crossing the bay without hauling all three catches cannot restore the lighthouse', () => {
  const g = embark()
  stop(g, 'gather')
  use(g, 'gather')
  stop(g, 'board')
  use(g, 'ride')
  for (let i = 0; i < 620; i++) {
    if (i < 200 && action(g) === 'Haul net') use(g, 'chime')
    advance(g, { right: true })
  }
  use(g, 'leave')
  stop(g, 'repair')
  use(g, 'locked')
  assert.match(g.notice, /buoy/)
  assert.deepEqual(g.journey.tales.state('coast'), { gathered: true, restored: false })
  stop(g, 'cross')
  use(g, 'locked')
  assert.equal(g.away.zone.id, 'coast')
})

test('Travel does not corrupt existing saves or allow crossing open water on foot', () => {
  const g = embark()
  stopAt(g, 394)
  for (let i = 0; i < 230; i++) advance(g, { right: true, jump: i === 0, held: true })
  assert.equal(g.away.hero.x, 394)
  let data
  saveProgress(g, { getItem: () => null, setItem: (_, value) => (data = JSON.parse(value)) })
  data.journey = { tales: { id: 'bad' }, seen: ['absent'], last: 'bad', puzzles: false }
  const fresh = loadProgress({ getItem: () => JSON.stringify(data) })
  assert.deepEqual(fresh.fires, g.fires)
  assert.equal(fresh.journey.last, 'coast')
  assert.equal(fresh.journey.seen.size, 0)
})

test('Boat and train markers work from both directions, including partial reloads', async () => {
  const { study } = await import('../../tools/agent/frontier.mjs')
  const { journal, journey } = await import('../../src/frontier/journey.js')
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
  const { study } = await import('../../tools/agent/frontier.mjs')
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
  const { study } = await import('../../tools/agent/frontier.mjs')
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

test('Boarding and leaving from either bank keep feet continuous and send one ripple into the channel', async () => {
  const { boarding, wake } = await import('../../src/frontier/art/actors/boarding.js')
  const { study } = await import('../../tools/agent/frontier.mjs')
  for (const start of [374, 1056]) {
    const g = newGame()
    study(g, { id: 'coast', x: start })
    const frame = (time, reduce = false) => ({ ...boarding(g.away, time, reduce) })
    const jetty = frame(0)
    use(g, 'ride')
    const onboard = { ...g.away.hero }
    const first = frame(0.1)
    assert.equal(first.x, start)
    assert.equal(first.y, jetty.y)
    assert.equal(first.boatY, jetty.boatY)
    const mid = frame(0.26)
    assert.ok(Math.abs(mid.x - (start + onboard.x) / 2) < 0.01)
    assert.ok(mid.y < onboard.y)
    assert.equal(mid.wake, -1)
    const landing = frame(0.46)
    assert.equal(landing.x, onboard.x)
    assert.equal(landing.y, landing.boatY)
    assert.ok(landing.boatY > onboard.y + 2)
    const waves = []
    const impact = landing.wakeX
    wake({ d: (color, x, y, w) => waves.push({ x, y, w }) }, 0, landing)
    assert.ok(waves.some((w) => w.x < impact))
    assert.ok(waves.some((w) => w.x > impact))
    const wakeEnd = frame(1.04)
    wake({ d: (color, x, y, w) => waves.push({ x, y, w }) }, 0, wakeEnd)
    assert.ok(waves.every(({ x, y, w }) => x >= 401 && x + w <= 1030 && y >= 239))
    assert.equal(frame(1.2).wake, -1)
    assert.deepEqual(g.away.hero, onboard)
    use(g, 'leave')
    const leaving = frame(1.24)
    assert.equal(leaving.x, onboard.x)
    assert.equal(leaving.y, onboard.y)
    const loose = frame(1.33)
    assert.ok(loose.boatY < onboard.y)
    const landed = frame(2.1)
    assert.equal(landed.x, g.away.hero.x)
    assert.equal(landed.y, g.away.hero.y)
    use(g, 'ride')
    const still = frame(2.2, true)
    assert.equal(still.x, g.away.hero.x)
    assert.equal(still.wake, -1)
    assert.equal(still.stepping, false)
  }
})

test('A quick about-face on the gangway starts at the displayed feet. Another visit inherits no motion', async () => {
  const { boarding } = await import('../../src/frontier/art/actors/boarding.js')
  const { study } = await import('../../tools/agent/frontier.mjs')
  const g = newGame()
  study(g, { id: 'coast', x: 389 })
  boarding(g.away, 0, false)
  use(g, 'ride')
  boarding(g.away, 0.1, false)
  const { x, y } = boarding(g.away, 0.2, false)
  use(g, 'leave')
  const next = boarding(g.away, 0.2, false)
  assert.equal(next.x, x)
  assert.equal(next.y, y)
  study(g, { id: 'coast', x: 103 })
  const fresh = boarding(g.away, 0.22, false)
  assert.equal(fresh.x, 103)
  assert.equal(fresh.wake, -1)
})
