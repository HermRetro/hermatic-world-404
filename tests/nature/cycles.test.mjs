import test from 'node:test'
import assert from 'node:assert/strict'
import { action, advance, newGame, respawn, step } from '../../src/game/index.js'
import { onOldTrails } from '../../src/scene/gestures.js'
import { crystalEast, crystalWest, lakeEast, lakeWest } from '../../src/trails/cave-mouths.js'
import { floorAt, nearest, regionAt, spawnX, lakeOrigin } from '../../src/trails/atlas.js'
import { east, hollow } from '../../src/trails/regions/lantern-hollow.js'
import { setTime, advanceWorld, forecastAt } from '../../src/nature/simulation.js'
import { dayLength, climate, phenomena } from '../../src/nature/climate.js'
import { sunsetHour } from '../../src/nature/sun.js'
import { thresholds, revealed } from '../../src/nature/secrets.js'
import { loadProgress, saveProgress } from '../../src/game/progress.js'
import { weather } from '../../src/nature/weather.js'
import { Batch, stride } from '@hermretro/hermatic-engine/rendering/batch'

test('The clock starts when play does, cycles in 30 minutes, and keeps going after restoration', () => {
  const g = newGame()
  advance(g, {})
  assert.equal(g.world.ticks, 0)
  assert.equal(g.world.zones[1].hour, 17.5)
  assert.equal(dayLength, 1800)
  g.started = true
  for (let i = 0; i < 120; i++) advance(g, {})
  assert.equal(g.world.seconds, 1)
  g.world.ticks = dayLength / step - 1
  advance(g, {})
  assert.equal(g.world.zones[1].hour, sunsetHour)
  assert.equal(g.world.zones[1].day, 1)
  g.restored = true
  advance(g, {})
  assert.equal(g.world.ticks, 216001)
  respawn(g)
  assert.equal(g.world.ticks, 216001)
})

test('Fronts cross zones, accumulate snow and wet ground and reveal every phenomenon naturally', () => {
  const observed = new Set()
  for (let seconds = 0; seconds < dayLength * 3; seconds += 4) {
    for (let i = 0; i < 6; i++) {
      const c = climate(seconds, i)
      if (c.event) observed.add(c.event)
      assert.ok(c.night >= 0 && c.night <= 1 && Number.isFinite(c.wind))
    }
  }
  assert.deepEqual(observed, new Set(phenomena))
  assert.ok(climate(61, 1).rain)
  assert.equal(climate(61, 1).rain, climate(85, 2).rain)
  assert.ok(climate(110, 1).wet > 0 && !climate(110, 1).rain)
  assert.ok(climate(133, 4).snow)
  assert.ok(climate(156, 4).cover > climate(133, 4).cover)
  assert.equal(climate(61, 1, { weather: 'fog' }).weather, 'fog')
  assert.equal(climate(61, 1, { weather: 'fog' }, { weather: 'storm' }).weather, 'storm')
})

test('A rainbow belongs to the day and comes and goes slowly', () => {
  const strength = (seconds, i) => {
    const c = climate(seconds, i)
    if (c.event !== 'rainbow') return 0
    assert.ok(c.night < 0.2, `a rainbow at ${c.hour}`)
    return c.power
  }
  let brightest = 0
  for (const i of [0, 1, 2, 3]) {
    let before = 0
    for (let seconds = 0; seconds < dayLength * 3; seconds += 0.25) {
      const now = strength(seconds, i)
      assert.ok(Math.abs(now - before) < 0.125, `${before} to ${now} at ${seconds} over ${i}`)
      before = now
      brightest = Math.max(brightest, now)
    }
  }
  assert.ok(brightest > 0.9)
})

test('Rain and snow stay above ground and out of interiors, including on ultrawide displays', () => {
  const g = newGame()
  const b = new Batch()
  const scene = { g, W: 1560, H: 320, ox: -2100, oy: 0, t: 3 }
  for (const type of ['rain', 'snow', 'storm', 'wind', 'fog']) {
    setTime(g.world, { hour: 10, weather: type })
    b.reset(scene.W, scene.H)
    weather(b, scene)
    assert.ok(b.count > 20 && b.count < 3000)
    assert.ok(b.data.subarray(0, b.count * stride).every(Number.isFinite))
    b.reset(scene.W, scene.H)
    weather(b, { ...scene, room: 'cabin' })
    assert.equal(b.count, 0)
    weather(b, { ...scene, oy: 670, underground: true })
    assert.equal(b.count, 0)
  }
})

test('Windblown precipitation and splashes stop at both ends of each cave', () => {
  const g = newGame()
  const b = new Batch()
  const W = 480,
    H = 480
  for (const type of ['storm', 'snow', 'wind']) {
    setTime(g.world, { hour: 10, weather: type })
    for (const [west, east] of [
      [lakeOrigin + lakeWest, lakeOrigin + lakeEast],
      [crystalWest, crystalEast],
    ]) {
      for (const edge of [west, east]) {
        const ox = edge - W / 2
        b.reset(W, H)
        weather(b, { g, ox, oy: -50, W, H, t: 3 })
        let outside = 0
        for (let i = 0; i < b.count * stride; i += stride) {
          // Fog and full-screen shading stay visible from the cave mouth.
          const width = b.data[i + 2]
          if (b.data[i + 8] || width === W) continue
          const left = b.data[i] + ox
          assert.ok(left + width <= west || left >= east, type + ' crosses the roof at ' + edge)
          outside++
        }
        assert.ok(outside > 0, type + ' missing outside ' + edge)
      }
    }
  }
})

test('Animals react locally, return to their habitat and keep distant routines', () => {
  const g = newGame()
  const deer = g.world.animals[0].find((a) => a.kind === 'stag')
  const owl = g.world.animals[0].find((a) => a.kind === 'owl')
  const frog = g.world.animals[1].find((a) => a.kind === 'frog')
  Object.assign(g.hero, { x: deer.home - 20, y: deer.y })
  const run = (n) => {
    for (let i = 0; i < n; i++) advanceWorld(g)
  }
  run(4)
  assert.equal(deer.mode, 'watch')
  run(88)
  assert.equal(deer.mode, 'flee')
  assert.ok(deer.x > deer.home)
  assert.equal(owl.mode, 'sleep')
  g.hero.x = 9300
  setTime(g.world, { hour: 22, weather: 'rain' })
  run(2400)
  assert.ok(Math.abs(deer.home - deer.x) < 70)
  assert.notEqual(owl.mode, 'sleep')
  assert.notEqual(frog.mode, 'sleep')
  assert.ok(owl.age > 0)
})

function walk(g, x) {
  const keys = x > g.hero.x ? { right: true } : { left: true }
  for (let i = 0; i < 600 && Math.abs(g.hero.x - x) > 4; i++) advance(g, keys)
  for (let i = 0; i < 10; i++) advance(g, {})
  assert.ok(Math.abs(g.hero.x - x) < 5, 'Target ' + x + ', actual ' + g.hero.x)
}
function use(g, label) {
  assert.equal(action(g), label)
  const event = advance(g, { use: true })
  if (event === 'climb') for (let i = 0; i < 130; i++) advance(g, {})
  return event
}

function waitHere(g, n) {
  for (let i = 0; i < n; i++) advance(g, {})
}
function awaken(g, kind) {
  const at = (x) => walk(g, x)
  switch (kind) {
    case 'tide':
      at(250)
      waitHere(g, 80)
      at(334)
      assert.ok(!g.room.trial.ready, 'The float fell as she walked')
      waitHere(g, 80)
      g.hero.dir = -1
      assert.equal(advance(g, { tool: true }), 'chime')
      break
    case 'glade':
      at(277)
      waitHere(g, 115)
      at(378)
      waitHere(g, 180)
      assert.ok(!g.room.trial.ready)
      at(277)
      waitHere(g, 280)
      break
    case 'spring':
      at(251)
      use(g, 'Turn')
      at(363)
      use(g, 'Turn')
      break
    case 'dial':
      at(321)
      waitHere(g, 100)
      assert.ok(!g.room.trial.ready)
      at(385)
      waitHere(g, 90)
      break
    case 'prism':
      at(366)
      use(g, 'Turn')
      assert.deepEqual(g.room.trial.parts, [1, 1, 0])
      at(270)
      use(g, 'Turn')
      break
    case 'den':
      for (const x of [276, 424]) {
        at(x)
        assert.ok(!g.room.trial.ready)
        advance(g, { jump: true })
        waitHere(g, 100)
      }
      break
    case 'orbit':
      for (const x of [420, 344, 420, 268, 344]) {
        at(x)
        use(g, 'Tap')
      }
  }
  assert.ok(g.room.trial.ready, kind)
}

for (const gate of thresholds)
  test('Environmental discovery · ' + gate.place.name, () => {
    const g = newGame(),
      { place, outside, altitude } = gate
    const options = {
      tide: { hour: 22 },
      spring: { weather: 'rain' },
      glade: { hour: 21 },
      dial: { hour: 18 },
      prism: { hour: 0 },
      den: { weather: 'snow' },
      orbit: { hour: 23.5 },
    }
    Object.assign(g.hero, {
      x: outside,
      y: altitude,
      lastFloor: altitude,
      ground: place.trail ? east : nearest(outside),
    })
    g.region = regionAt(outside)
    g.trail = place.trail
    const clear = { hour: 13, weather: 'clear' }
    setTime(g.world, clear)
    assert.ok(!revealed(g, place))
    assert.equal(action(g), null)
    setTime(g.world, { ...clear, ...options[place.kind] })
    assert.equal(use(g, 'Enter'), place.id)
    setTime(g.world, clear)
    const link = place.links[0],
      device = place.devices[0]
    walk(g, link.x + link.run)
    use(g, 'Climb')
    assert.equal(g.room.floor, link.top)
    walk(g, device.x + 16)
    assert.equal(use(g, 'Touch'), 'turn')
    assert.ok(!g.discoveries.has(device.unlock))
    awaken(g, place.kind)
    walk(g, device.x + 16)
    g.hero.dir = 1
    assert.equal(use(g, 'Awaken'), 'unlock')
    assert.equal(g.hero.dir, -1)
    assert.equal(onOldTrails(g, g.hero, 'unlock', 0).goal.spot[0], device.x)
    walk(g, link.x)
    use(g, 'Down')
    walk(g, gate.x)
    assert.equal(use(g, 'Leave'), 'leave')
    assert.equal(g.hero.x, outside)
    assert.equal(g.hero.y, place.trail === hollow ? east.surface(outside) : floorAt(outside))
    assert.equal(g.trail, place.trail)
    assert.equal(action(g), 'Enter')
    assert.equal(g.carts.size, 0)
    assert.equal(g.fires.size, 1)
    let data
    const store = {
      getItem: () => data,
      setItem: (_, s) => {
        data = s
      },
    }
    assert.ok(!loadProgress(store).discoveries.has(place.id))
    saveProgress(g, store)
    const loaded = loadProgress(store)
    assert.equal(loaded.hero.x, spawnX)
    assert.equal(loaded.world.seconds, 0)
    assert.ok(loaded.discoveries.has(device.unlock))
    setTime(loaded.world, clear)
    assert.ok(revealed(loaded, place))
  })

test('The leading edge moves within a district while sky time stays synchronized', () => {
  const { world } = newGame()
  world.seconds = 36
  const west = forecastAt(world, -345),
    east = forecastAt(world, 1600)
  assert.equal(west.hour, east.hour)
  assert.ok(west.rain > 0.8)
  assert.equal(east.rain, 0)
  world.seconds += 24
  assert.ok(forecastAt(world, 1600).rain > 0.8)
})
