import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { floorAt } from '../../src/trails/atlas.js'
import { allOpen } from '../../src/lands/road/blocks/began.js'
import { steps } from '../../src/lands/road/blocks/rocks.js'
import { enter } from '../../src/interiors/visit.js'
import { entrances, fixtures } from '../../src/interiors/places.js'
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
  if (weather) run('', 1200, () => w.weather() === weather)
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
  const her = road(78, { weather: 'clear' })
  her.w.sky.setHour(23.8)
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

test('7, the goat that belongs to nobody is looked up to on five roofs', () => {
  const her = road(-60)
  her.run('right', 60)
  assert.equal(her.land.kept.roofs, 0)
  for (const x of [-60, 2440, 2950, 6330]) {
    her.w.visit({ land: 'road', x, y: floorAt(x) - 6 })
    her.run('', 260)
  }
  assert.equal(her.land.kept.roofs, 15)
  assert.ok(!her.has('goat'))
  her.w.visit({ land: 'road', x: 9520, y: floorAt(9520) - 6 })
  her.run('', 260)
  assert.ok(her.has('goat'))
})

test('8, the cat leads whoever follows it quietly to the gold stone, and hides from whoever runs', () => {
  const her = road(-150, { hour: 21 })
  const it = her.thing('cat-leads')
  assert.ok(it.there)
  // It waits, and goes on when she comes.
  her.run('right', 700, () => her.has('cat-leads'))
  assert.ok(her.has('cat-leads'), it.x + ' ' + it.led + ' ' + her.h.x)
  assert.ok(her.has('cat'))
  const day = road(-150, { hour: 12 })
  assert.ok(!day.thing('cat-leads').there)
})

test('9, the sixth step of the rockfall is wood, and gives way to the second jump', () => {
  const { x, y } = steps[5]
  const her = road(x)
  her.w.visit({ land: 'road', x, y: y - 2 })
  her.run('', 40)
  const jump = () => {
    her.run('jump', 4)
    her.run('', 160, () => her.h.ground)
    her.run('', 10)
  }
  jump()
  assert.ok(!her.has('knot-step'))
  jump()
  assert.ok(her.has('knot-step'))
  her.run('jump', 4)
  her.run('', 100)
  assert.ok(her.has('knot'))
})

test('20, the organ in the toll booth, and the change that was in its drawer', () => {
  const her = road(2466, { found: [...allOpen, 'item:key'] })
  her.run('use', 260)
  her.run('', 400)
  assert.ok(her.has('toadorgan'))
  assert.ok(!her.w.meets(her.thing('road/change')))
  const paid = road(2454, { found: [...allOpen, 'home:overflow-6'] })
  paid.use(4)
  assert.ok(paid.events.includes('found'), paid.events.join())
  const twice = paid.land.things.filter((one) => one.what === 'seed' && one.x > 2400 && one.x < 2600)
  assert.equal(twice.length, 1)
})

test('21, a tap on the wall of the cave, and a child has drawn it open', () => {
  const her = road(4096, { found: [...allOpen, 'item:fork'] })
  assert.equal(her.thing('inner').open, 0)
  her.use(420)
  assert.ok(her.has('inner'))
  her.to(4120)
  her.use(4)
  assert.ok(her.w.found.has('page:road/cave'))
})

test('23, the little wheel under the falls lights a street under water', () => {
  const her = road(1182, { gear: ['cable'] })
  her.use(20)
  assert.ok(!her.has('lakelamps'))
  her.to(1112)
  her.use(500)
  assert.ok(her.has('lakelamps'))
})

test('24, the lamp turned back to the east finds a mirror', () => {
  const her = road(5490, { found: [...allOpen, 'road/thorns'] })
  her.run('', 200)
  if (her.thing('thorns-lamp').west) her.use(20)
  her.to(5520)
  her.run('', 500)
  assert.ok(her.has('crack'))
})

test('25, a red thread in the ice comes free over a flame, and only over a flame', () => {
  const her = road(6832, { gear: ['stick'] })
  her.run('', 600)
  assert.equal(her.thing('mitten-ice').melt, 0)
  her.w.gear.tools.stick.take(12)
  her.run('', 400)
  assert.ok(her.has('mitten-ice'))
  her.to(6800)
  her.to(6834)
  assert.ok(her.has('mitten') && her.w.found.has('item:mitten'))
})

test('26, the eye in the ice looks at her from both sides', () => {
  const her = road(8130)
  her.run('', 200)
  assert.ok(!her.has('fish'))
  her.to(8215)
  her.run('', 200)
  assert.ok(her.has('fish'))
})

test('27, the nest on the arch takes what matches nothing', () => {
  const her = road(3587)
  const nest = her.thing('nest')
  // As she comes down from the hanging cart.
  Object.assign(her.h, { x: 3587, y: 2, ground: null, lastFloor: 2 })
  her.run('', 60)
  assert.ok(her.h.ground === nest)
  assert.ok(her.has('nest'))
  const box = her.w.add(her.land, { ...crate(), id: 'laid', x: 3600, y: 19 })
  her.run('', 20)
  her.to(3598)
  her.use(30)
  assert.ok(her.w.carried === box)
  her.use(20)
  assert.equal(her.land.kept.nest, 'crate')
  assert.ok(her.w.carried === null)
})

test('31, whoever stares at the owl long enough wins', () => {
  const her = road(3200, { hour: 23, weather: 'clear' })
  her.to(3258)
  her.run('', 700)
  assert.ok(!her.has('owl'))
  her.run('', 600)
  assert.ok(her.has('owl'))
})

test('32 and 34, sitting on the ridge at night and by the road at sunset', () => {
  const her = road(9470, { hour: 22 })
  her.run('', 700)
  assert.ok(!her.has('lights'))
  her.sit(700)
  assert.ok(her.has('lights'))
  const dusk = road(2300, { hour: 17.5 })
  dusk.sit(1300)
  assert.ok(dusk.has('redbarn'))
  const noon = road(2300, { hour: 12 })
  noon.sit(1300)
  assert.ok(!noon.has('redbarn'))
})

test('33, the telescope slips past its last notch and has gone all the way round', () => {
  const her = road(9560)
  const { g, run } = her
  enter(
    g,
    entrances.find(({ place }) => place.id === 'observatory'),
  )
  const upper = g.room.place.floors[1]
  g.room.floor = upper
  const glass =
    fixtures(g).find((one) => one.label === 'Scope' || one.look === 'scope' || one.scope) ?? null
  Object.assign(g.hero, { x: glass?.x ?? 190, y: upper.y, ground: upper })
  run('use', 2)
  assert.ok(g.room.scope, JSON.stringify(fixtures(g).map(({ label, x }) => [label, x])))
  const push = () => {
    run('left', 4)
    run('', 60)
  }
  push()
  push()
  run('right', 4)
  run('', 200)
  run('left', 4)
  run('', 200)
  assert.ok(!her.has('head'))
  for (let n = 0; n < 3; n++) push()
  assert.ok(her.has('head'))
  run('right', 4)
  assert.equal(g.room.scope.past, 0)
})

test('35, somebody in the heap dreams of the way home', () => {
  const her = road(4830)
  her.w.call('tune:homeward', her.h.x, her.h.y - 20, her.h, 260)
  her.run('', 400)
  assert.ok(her.has('heap-dreams'))
})

test('the crayon in the old nest', () => {
  const her = road(-1210)
  her.run('jump', 40)
  her.run('', 60)
  assert.ok(her.has('crayon'))
})
