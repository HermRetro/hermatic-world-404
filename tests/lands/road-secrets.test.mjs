import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { floorAt } from '../../src/trails/atlas.js'
import { allOpen } from '../../src/lands/road/blocks/began.js'
import { crate } from '../../src/lands/kit/parts/loads/crate.js'

// The secrets that stand on the road itself, each found with keys as somebody would who has seen what gives it away,
// and each left alone by whoever does not. Those in the hollows are in road-rides.test.mjs.
function road(x, { hour, weather, trail, ...more } = {}) {
  const game = open('road', { x, y: floorAt(x, trail) - 6, found: allOpen, ...more })
  const { h, w, run } = game
  game.g.world.reduced = !!more.reduced
  if (hour !== undefined) w.sky.setHour(hour)
  if (weather) w.sky.setWeather(weather, 9999)
  run('', 12)
  const to = (goal, ticks = 900) => {
    const way = h.x < goal ? 'right' : 'left'
    const there = run(way, ticks, () => (way === 'right' ? h.x >= goal : h.x <= goal))
    run('', 14)
    return there
  }
  const use = (ticks = 1) => {
    run('use', 2)
    run('', ticks)
  }
  const sit = (ticks) => run('down', ticks)
  return { ...game, to, use, sit, has: (id) => w.found.has('road/' + id) }
}
/** A load of any kind, laid down near her. */
function lay({ w, land }, x, thing = crate()) {
  return w.add(land, { ...thing, id: 'laid', x, y: Math.round(floorAt(x)) })
}

test('1, the moon goes through the zero for whoever stands still at midnight', () => {
  const day = road(78, { hour: 23.9, weather: 'rain' })
  day.to(100)
  day.run('', 600)
  assert.ok(!day.has('moonzero'))
  const her = road(78, { hour: 23.8, weather: 'clear' })
  her.to(100)
  assert.ok(!her.has('moonzero'))
  assert.ok(her.run('', 900, () => her.has('moonzero')))
  her.run('', 600)
  assert.equal(her.thing('moonzero').lit, 1)
})

test('2, on the old page somebody waits at the shore', () => {
  const her = road(78, { gear: ['handheld'] })
  her.run('', 120)
  assert.ok(!her.has('banner'))
  // How she looks is the business of her console.
  her.run('use', 160)
  assert.ok(her.has('banner'))
})

test('3, whoever crawls under the arch sees a square of sea', () => {
  const her = road(600)
  her.to(626)
  her.run('', 200)
  assert.ok(!her.has('sail'))
  her.to(600)
  her.run('down', 40)
  her.run('down+right', 200, () => her.has('sail'))
  assert.ok(her.has('sail'))
})

test('4, three knocks on the pillar', () => {
  const her = road(640)
  her.to(668)
  her.use(20)
  her.use(20)
  her.run('', 600)
  her.use(20)
  assert.ok(!her.has('doorbell'), 'three knocks in one go')
  her.use(20)
  her.use(20)
  assert.ok(her.has('doorbell'))
  assert.ok(!her.w.found.has('odd:road'))
  her.to(702)
  assert.ok(her.w.found.has('odd:road'))
})

test('5 and 6, the boat and the trunks in the fog', () => {
  const dry = road(250, { weather: 'clear' })
  dry.sit(500)
  assert.ok(!dry.has('otters') && !dry.has('knees'))
  const her = road(290, { weather: 'fog' })
  her.run('', 300)
  assert.ok(!her.has('otters') && !her.has('knees'))
  her.sit(700)
  assert.ok(her.has('otters'))
  assert.ok(her.has('knees'))
})

test('28, the letterbox swallows what she carries, and it is written down for the post office', () => {
  const her = road(780)
  her.to(798)
  her.use(10)
  assert.ok(!her.has('post'))
  const box = lay(her, 770)
  her.to(770)
  her.run('down+use', 2)
  her.run('', 30)
  if (!her.w.carried) her.use(30)
  assert.ok(her.w.carried === box)
  her.to(798)
  her.use(20)
  assert.ok(her.has('post'))
  assert.ok(her.w.carried === null)
  assert.equal(her.land.kept.posted.length, 1)
})

test('29, to the way home the loose squares of the road sit down round the flower', () => {
  const her = road(-400, { gear: ['handheld'] })
  her.w.call('tune:tide', her.h.x, her.h.y - 20, her.h, 260)
  her.run('', 300)
  assert.ok(!her.has('horn'))
  her.w.call('tune:homeward', her.h.x, her.h.y - 20, her.h, 260)
  her.run('', 600)
  assert.ok(her.has('horn'))
  const sitting = her.land.things.filter((one) => one.mode === 'circle')
  assert.ok(sitting.length > 0)
  assert.ok(her.run('', 600, () => sitting.every((one) => Math.abs(one.x - one.goal) <= 16)))
  her.run('', 1800)
  assert.ok(sitting.every((one) => one.mode !== 'circle'))
})
