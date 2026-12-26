import assert from 'node:assert/strict'
import test from 'node:test'
import { advance, newGame } from '../../../src/game/index.js'
import { advanceWorld, forecastAt, setTime } from '../../../src/nature/simulation.js'
import { lands } from '../../../src/stream/rules.js'
import { open } from '../../helpers/land.mjs'
import bench, { bank, drain } from '../benches/sky.js'

const second = 120
const x = (col) => bench.at[0] + col * 16 + 8
const ground = bench.at[1] + 15 * 16
const at = (col, more = {}) => open(bench, { x: x(col), y: ground - 40, ...more })
/** Puts her down somewhere else in the bench without waiting. */
const put = ({ g, land }, col) => lands().visit(g, { land: land.id, x: x(col), y: ground - 40 })
const apart = (a, b) => Math.abs(((a - b + 36) % 24) - 12)

test('She starts at half past five in clear weather and hears the hour on the road', () => {
  const { w, g } = open('road', { x: 41, y: 200 })
  assert.ok(apart(w.hour(), 17.5) < 0.01)
  assert.equal(w.weather(), 'clear')
  w.sky.setHour(17.99)
  const heard = []
  for (let i = 0; i < second; i++) {
    advance(g, {})
    if (w.sky.struck !== null) heard.push(w.sky.struck)
  }
  assert.deepEqual(heard, [18])
  assert.ok(apart(w.hour(), 17.99 + 24 / 1800) < 0.0001)
})

test('A whole day of weather and all twenty-four hours pass in half an hour', () => {
  const { w, g } = open('road', { x: 41, y: 200 })
  const heard = []
  const kinds = new Set()
  // Keep the same ticks and the same order as advance(), without moving everything on the road.
  for (let i = 0; i < 1800 * second; i++) {
    advanceWorld(g)
    w.sky.step(1 / second)
    if (w.sky.struck !== null) heard.push(w.sky.struck)
    if (i % 600 === 0) kinds.add(w.weather())
  }
  assert.deepEqual(
    heard,
    [...Array(24).keys()].map((n) => (n + 18) % 24),
  )
  assert.ok(apart(w.hour(), 17.5) < 0.01)
  for (const kind of ['clear', 'rain', 'fog', 'wind', 'storm', 'stars']) assert.ok(kinds.has(kind), kind)
})

test('At four minutes past four the world holds one beat, once, and only by itself', () => {
  const { w, land, run, events } = at(6)
  w.sky.setHour(4)
  run('', 4 * second)
  assert.equal(land.kept.beats, 0)
  const before = w.time
  run('', 2 * second)
  assert.equal(land.kept.beats, 1)
  assert.deepEqual(events, ['hour:404'])
  assert.ok(2 - (w.time - before) > 0.55 && 2 - (w.time - before) < 0.65, 'time stood still')
  run('', 10 * second)
  assert.equal(land.kept.beats, 1)
  // A hand on the clock carries it past without a sound.
  w.sky.setHour(3.9)
  run('', 2)
  w.sky.setHour(4.2)
  run('', second)
  assert.equal(land.kept.beats, 1)
})

test('It holds its breath once in a night, everything of the lands with it, and a thing may answer', () => {
  const { w, land, run, events } = at(6)
  let answered = 0
  let steps = 0
  let pushed = 0
  const step = land.def.step
  land.def.step = (...all) => {
    if (w.stopped) steps++
    step?.(...all)
  }
  const kind = {
    beat: () => answered++,
    push: () => {
      if (w.stopped) pushed++
    },
  }
  w.add(land, { kind, x: w.hero.x, y: w.hero.y })
  w.sky.setHour(4)
  run('', 10 * second, () => w.stopped > 0)
  assert.equal(answered, 0)
  const hour = w.sky.clock()
  run('', 0.5 * second)
  assert.ok(Math.abs(w.sky.clock() - hour) < 1e-6, 'the light stands still')
  run('', second)
  assert.deepEqual([answered, steps, pushed], [1, 0, 0])
  w.sky.setHour(4)
  run('', 8 * second)
  assert.equal(events.filter((one) => one === 'hour:404').length, 1)
  land.def.step = step
})

test('With reduced motion only the light stands still at four minutes past four', () => {
  const { g, w, run, events } = at(6)
  g.world.reduced = true
  w.sky.setHour(4)
  run('', 10 * second, () => events.includes('hour:404'))
  const [hour, time] = [w.sky.clock(), w.time]
  run('', 0.9 * second)
  assert.ok(Math.abs(w.sky.clock() - hour) < 1e-6)
  assert.ok(w.time - time > 0.89)
})

test('An order inside the flag inside the sky of the place', () => {
  const it = at(30)
  const { w, run, g, land } = it
  w.sky.flag = () => land.kept.flag
  land.kept.flag = 'wind'
  run('', 4 * second)
  assert.equal(w.weather(), 'wind')
  w.sky.setWeather('rain', 20)
  run('', 4 * second)
  assert.equal(w.weather(), 'rain')
  assert.ok(forecastAt(g.world, w.hero.x).rain === 1, 'and it is what is painted')
  // The bank has fog in every weather, and says nothing about the rain.
  put(it, bank + 6)
  assert.equal(w.weather(), 'fog')
  assert.equal(w.sky.at().rain, 1)
  put(it, 30)
  assert.equal(w.weather(), 'rain')
  // After the order the flag hangs there again, not whatever nature had in mind.
  run('', 20 * second)
  assert.equal(w.weather(), 'wind')
  land.kept.flag = ''
  run('', 4 * second)
  assert.deepEqual(g.world.air.parts, [{ kind: null, share: 1 }])
  assert.throws(() => w.sky.setWeather('hail'))
})

test('No weather jumps into another', () => {
  const { w, run, g } = at(bank - 3)
  w.sky.setWeather('storm')
  let last = w.sky.at().rain
  for (let i = 0; i < 5 * second; i++) {
    run()
    const { rain } = forecastAt(g.world, w.hero.x)
    assert.ok(Math.abs(rain - last) < 0.03)
    last = rain
  }
  assert.equal(last, 1)
  let { fog } = w.sky.at()
  for (let i = 0; i < 3 * second; i++) {
    run(i < second ? 'right' : '')
    const now = w.sky.at().fog
    assert.ok(Math.abs(now - fog) < 0.05, 'she walks into the bank')
    fog = now
  }
  assert.equal(w.weather(), 'fog')
})

test('Rain and storm come down as snow over the high passes', () => {
  const { w, run, g } = at(6)
  w.sky.setWeather('storm')
  run('', 4 * second)
  assert.equal(w.weather(), 'storm')
  assert.equal(forecastAt(g.world, 7490).weather, 'snow')
  assert.equal(forecastAt(g.world, 7490).rain, 0)
})

test('Falling stars fall at night, by day it is only clear', () => {
  const { w, run, g } = at(6)
  w.sky.setHour(12)
  w.sky.setWeather('stars', 1000)
  run('', 4 * second)
  assert.equal(w.weather(), 'clear')
  w.sky.setHour(1)
  run('', second)
  assert.equal(w.weather(), 'stars')
  assert.equal(forecastAt(g.world, 9210).event, 'meteors', 'the Orrery sees them too')
})

test('A drain where it always rains, whatever hangs at the mast', () => {
  const it = at(drain + 4)
  const { w, run } = it
  assert.equal(w.weather(), 'rain')
  w.sky.setWeather('fog', 100)
  run('', 4 * second)
  assert.equal(w.weather(), 'rain')
  assert.equal(w.sky.at().fog, 0)
})

test('A place may show an hour of its own, the clocks go on', () => {
  const evening = {
    ...bench,
    sky: (w) => (w.hour() >= 22 || w.hour() < 5 ? null : { hour: 18.5 }),
  }
  const { w, run } = open(evening, { x: x(6), y: ground - 40 })
  w.sky.setHour(12)
  run('', 30 * second)
  assert.ok(apart(w.hour(), 18.5) < 0.01)
  assert.ok(apart(w.sky.clock(), 12.4) < 0.01)
  w.sky.setHour(23)
  run('', 30 * second)
  assert.ok(apart(w.hour(), 23.4) < 0.01, w.hour())
})

for (const [name, col] of [
  ['fire', 3],
  ['bed', 26],
])
  test(`At a ${name} she sits, holds Up and lets the hours go by`, () => {
    const it = at(col)
    const { w, run, h } = it
    w.sky.setWeather('rain', 60)
    run('', 4 * second)
    run('up+down', second / 2)
    const from = w.hour()
    let struck = 0
    run('up+down', 3 * second, () => void (struck += w.sky.struck === null ? 0 : 1))
    assert.ok(apart(w.hour(), from + 1) < 0.02, `${from} ${w.hour()}`)
    run('up+down', 30 * second, () => void (struck += w.sky.struck === null ? 0 : 1))
    assert.equal(struck, 0, 'hours that fly past strike nothing')
    assert.equal(w.weather(), 'rain', 'what was asked for still holds')
    const then = w.hour()
    run('down', second)
    assert.ok(apart(w.hour(), then) < 0.03)
    assert.ok(h.sit > 0)
  })

test('Up does nothing for the clock anywhere else', () => {
  const { w, run } = at(17)
  const from = w.hour()
  run('up+down', 6 * second)
  assert.ok(apart(w.hour(), from) < 0.1)
})

test('A wheel may turn the sky back as well', () => {
  const { w, run, g } = at(6)
  run('', 400 * second)
  const { day } = g.world.zones[0]
  const from = w.sky.clock()
  for (let i = 1; i <= second; i++) {
    w.sky.setHour(from - i / 60)
    run()
  }
  assert.ok(apart(w.sky.clock(), from - 2) < 0.02)
  assert.equal(g.world.zones[0].day, day)
  assert.equal(w.sky.struck, null)
})

test('Indoors an order goes on running out, and the place outside has no say', () => {
  const it = at(drain + 4)
  const { w, g, run } = it
  w.sky.setWeather('fog', 2)
  g.room = { scope: 0 }
  // Only the time outside is asked for here, not the house.
  for (let i = 0; i < 4 * second; i++) lands().near(g, () => null)
  g.room = null
  assert.equal(w.sky.asked(), null)
  assert.equal(g.world.air.own, null)
})

test('The buttons of a preview leave what was asked for alone', () => {
  const { w, g, run } = at(6)
  w.sky.setWeather('fog', 60)
  run('', 4 * second)
  setTime(g.world, { ...g.world.preview, hour: 23.5 })
  assert.equal(w.weather(), 'fog')
  assert.ok(apart(w.hour(), 23.5) < 0.01)
  assert.equal(newGame().world.zones[1].hour, 17.5)
})
