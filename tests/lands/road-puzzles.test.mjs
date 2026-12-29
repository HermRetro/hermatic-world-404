import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { action } from '../../src/game/index.js'
import { floorAt } from '../../src/trails/atlas.js'
import { allOpen } from '../../src/lands/road/blocks/began.js'

// The puzzles of the old road, each of them played with keys: first wrong, then right. The first of the ten, the cat
// flap, is in road-first.test.mjs.
function road(x, { hour, weather, trail, found = [], ...more } = {}) {
  const game = open('road', { x, y: floorAt(x, trail) - 6, ...more, found: [...allOpen, ...found] })
  const { h, w, run } = game
  game.g.world.reduced = !!more.reduced
  if (hour !== undefined) w.sky.setHour(hour)
  if (weather) w.sky.setWeather(weather, 9999)
  run('', 12)
  // It takes a while until the weather has come over.
  if (weather) run('', 1200, () => w.weather() === weather)
  const to = (goal, ticks = 1200) => {
    const way = h.x < goal ? 'right' : 'left'
    const there = run(way, ticks, () => (way === 'right' ? h.x >= goal : h.x <= goal))
    run('', 14)
    return there
  }
  const use = (ticks = 1) => {
    run('use', 2)
    run('', ticks)
  }
  return { ...game, to, use, has: (id) => w.found.has('road/' + id) }
}

test('A landing loads the aqueduct without extinguishing a moon stone at the same position',()=>{
  const her=road(3130)
  her.g.errands.add('race-spring')
  her.g.errands.add('race-chain')
  her.land.kept.moon=1
  her.run('jump',12)
  her.run('',130)
  assert.equal(her.land.kept.moon,1)
  her.use(5)
  assert.ok(her.g.errands.has('race-weight'))
})

test('The thread plucks each board separately and a wrong note lets her begin again',()=>{
  const her=road(173)
  for (const n of [1,3,5,6,5,3]){
    her.to(173+(n-1)*22)
    her.run('tool')
    her.run('',20)
  }
  assert.ok(her.has('birds'))
})

test('2, three knocks: every number is given back before the next', () => {
  const her = road(-1064)
  const it = her.thing('knocks')
  assert.equal(her.w.target(her.h)?.it, it)
  for (const id of ['cone','cone-2','cone-squirrel']) assert.ok(!her.w.here(her.thing(id)),id)
  const answer = (n) => {
    assert.ok(
      her.run('', 1800, () => it.phase === 'hears'),
      'it knocks',
    )
    for (let k = 0; k < n; k++) her.use(24)
    her.run('', 160)
  }
  answer(3)
  assert.equal(it.n, 1)
  // One too few, and it begins again.
  answer(1)
  assert.equal(it.n, 0)
  answer(3)
  // Whoever comes running hears nothing.
  her.run('', 30)
  her.run('left', 60)
  her.run('right', 60)
  assert.equal(it.n, 0)
  her.to(-1064)
  for (const n of [3, 2, 4]) answer(n)
  assert.ok(her.has('knocks'))
  assert.equal(her.w.target(her.h)?.it.name, 'cone')
  assert.ok(her.w.here(her.thing('cone-squirrel')))
  assert.ok(!her.w.here(her.thing('cone-2')))
  her.use(5)
  assert.equal(her.w.carried?.name, 'cone')

  const both = road(-1038,{found:[...her.w.found, 'home:marsh-4', 'square:marsh-4']})
  assert.equal(both.w.target(both.h)?.it.name,'cone-2')
  both.use(5)
  assert.equal(both.w.carried?.name, 'cone-2')
})

test('9, the tune of the birds on the wire, jumped on the bridge', () => {
  const her = road(162)
  const it = her.thing('birds')
  const middle = (plank) => 173 + (plank - 1) * 22
  const jump = (plank) => {
    const goal = middle(plank)
    if (Math.abs(her.h.x - goal) > 5) her.to(goal, 400)
    her.run('jump', 6)
    her.run('', 120, () => her.h.ground)
    her.run('', 20)
  }
  for (const plank of [3, 5, 5]) jump(plank)
  assert.equal(it.right, 0)
  for (const plank of [3, 5, 6, 5]) jump(plank)
  assert.equal(it.right, 4)
  assert.ok(!her.has('birds'))
  jump(3)
  assert.ok(her.has('birds'))
  her.to(48)
  her.use(4)
  assert.ok(her.thing('birds-horn').blown > 0)
})

test('9, the birds only come from six until half past seven', () => {
  const her = road(8030, { trail: 'Star Rail', hour: 17 })
  her.run('', 600)
  assert.equal(her.thing('wires').come, 0)
  her.w.sky.setHour(18.2)
  her.run('', 600)
  assert.equal(her.thing('wires').come, 1)
  her.w.sky.setHour(19.6)
  her.run('', 600)
  assert.equal(her.thing('wires').come, 0)
})

test('Both the clapper and the hanging cord ring the mill bell before and after restoration',()=>{
  for(const x of [1859,1898]){
    const her=road(x)
    assert.equal(action(her.g),'Ring')
    her.use(20)
    assert.equal(her.g.bells & 1,1)
    const bell=her.thing('hare')
    const first=bell.rung[0]
    assert.ok(first>0)
    assert.equal(her.w.target(her.h)?.it.name,'hare-bell-0')
    her.use(20)
    assert.ok(bell.rung[0]>first)
    assert.ok(!her.h.hold)
  }
})

test('3, the hare: the other bell before the first has faded', () => {
  const her = road(1896)
  const it = her.thing('hare')
  // As it always was: the first ring belongs to the old bells.
  her.use(5)
  assert.equal(her.g.bells & 1, 1)
  assert.ok(it.rung[0] > 0)
  her.run('', 900)
  her.to(3266, 2400)
  her.use(5)
  assert.ok(!her.has('hare'), 'too long ago')
  her.run('', 600)
  her.use(5)
  assert.ok(her.run('left', 1200, () => her.h.x <= 1902))
  her.use(5)
  assert.ok(her.has('hare'), String(her.w.time - it.rung[1]))
})

test('4, a sail of the mended mill throws her up to the lever', () => {
  const broken = road(1928)
  assert.ok(
    broken.run('', 900, () =>
      broken.thing('sail-hold').kind.prompt(broken.thing('sail-hold'), broken.w),
    ),
  )
  // The old bell there comes first.
  broken.use(20)
  assert.equal(broken.g.bells & 1, 1)
  assert.ok(
    broken.run('', 900, () =>
      broken.thing('sail-hold').kind.prompt(broken.thing('sail-hold'), broken.w),
    ),
  )
  broken.run('use', 2)
  assert.equal(broken.h.hold?.kind, 'sail')
  broken.run('', 200)
  assert.ok(!broken.h.hold && broken.h.ground)

  const her = road(1928)
  her.w.set(her.land, 'home-thumbnail', true, true)
  const it = her.thing('sail-hold')
  her.use(20)
  const hangs = (degrees) => {
    if (Math.abs(her.h.x - 1928) > 4) her.to(1928)
    assert.ok(her.run('', 900, () => it.kind.prompt(it, her.w)))
    her.run('use', 2)
    assert.equal(her.h.hold?.kind, 'sail')
    const from = her.h.hold.angle
    her.run('', 3000, () => !her.h.hold || past(her, it) > degrees)
    assert.ok(from <= her.w.time)
    her.run('jump', 2)
    her.run('', 300)
  }
  const past = ({ h }, { arm }) => {
    const a = h.hold.angle + (arm * Math.PI) / 2 - Math.PI / 2
    return (((a % (2 * Math.PI)) + 2 * Math.PI + 0.6) % (2 * Math.PI)) * (180 / Math.PI) - 34
  }
  // Too early: into the grass.
  hangs(40)
  assert.ok(her.h.y > 200)
  // Too late: over the top and onto the roof beside it.
  hangs(170)
  assert.ok(her.h.y < 140 && her.h.x > 1940, her.h.x + ' ' + her.h.y)
  her.to(1870)
  hangs(108)
  assert.ok(her.h.y < 157 && her.h.x < 1710, her.h.x + ' ' + her.h.y)
  her.to(1684)
  her.use(20)
  assert.ok(her.has('sails'))
  her.to(1760)
  her.run('', 200)
  her.to(1595)
  her.run('', 120)
  assert.ok(her.has('dryroom'))
  her.run('down', 200)
  assert.ok(her.w.paper)
})

test('5, somebody else’s steps go on only while she waits', () => {
  const her = road(6880, { weather: 'snow', hour: 15 })
  const it = her.thing('steps')
  her.to(6902)
  her.run('', 600)
  assert.equal(it.far, 80)
  // Waiting where they came from is not enough, she has to follow them.
  her.run('', 300)
  assert.equal(it.far, 80)
  for (const n of [1, 2, 3, 4]) {
    her.run('right', 600, () => her.h.x >= 6900 + n * 80 - 6)
    assert.equal(it.far, n * 80)
    her.run('', 500)
    assert.equal(it.far, (n + 1) * 80)
  }
  assert.ok(!her.has('steps'))
  her.to(7300)
  her.use(30)
  assert.ok(her.has('steps'))
  her.to(7322)
  her.use(4)
  assert.equal(her.w.paper?.title ?? her.w.paper?.sheet?.title, 'Ski cellar')
})

test('5, without snow there are no steps, and with less motion they come a stretch at a time', () => {
  const dry = road(6902, { weather: 'clear' })
  dry.run('', 600)
  assert.equal(dry.thing('steps').far, 0)
  const calm = road(6902, { weather: 'snow', reduced: true })
  assert.equal(calm.thing('steps').far, 0)
  calm.run('', 300)
  assert.equal(calm.thing('steps').far, 80)
})

test('6, the far lamp is answered with short and long presses', () => {
  const her = road(8470, { trail: 'Star Rail', hour: 22, weather: 'clear' })
  const it = her.thing('farlamp')
  // The old signal wants to be set first, as ever.
  assert.equal(it.kind.prompt(it, her.w), null)
  her.use(30)
  assert.ok(!her.g.errands.has('path-signal'))
  her.to(8428)
  her.to(8512)
  her.to(8470)
  her.use(30)
  assert.ok(her.g.errands.has('path-signal'))
  her.to(8506)
  const says = (code) => {
    for (const mark of code) {
      her.run('use', mark === 'L' ? 90 : 14)
      her.run('', 30)
    }
  }
  says('LSL')
  assert.equal(it.given, '')
  assert.equal(it.n, 0)
  her.run('', 400)
  for (const [n, code] of ['LSS', 'SLLS', 'LSLLS'].entries()) {
    assert.equal(it.n, n)
    says(code)
    her.run('', 60)
  }
  assert.ok(her.has('farlamp'))
  assert.equal(her.thing('other-half').come > 0, true)
})

test('6, by day nobody signals', () => {
  const her = road(8470, { trail: 'Star Rail', hour: 13, weather: 'clear' })
  her.use(30)
  her.to(8506)
  her.use(30)
  assert.equal(her.thing('farlamp').given, '')
  assert.equal(her.thing('farlamp').kind.prompt(her.thing('farlamp'), her.w), null)
})

test('7, the three stones of the moon, each while its shadow is on it', () => {
  const her = road(3290, { hour: 14, weather: 'clear' })
  const { kept } = her.land
  const jump = (x, hour) => {
    her.to(x)
    her.w.sky.setHour(hour)
    her.run('jump', 4)
    her.run('', 120, () => her.h.ground)
    her.run('', 10)
  }
  jump(3290, 14)
  assert.equal(kept.moon, 0)
  jump(3290, 21)
  assert.equal(kept.moon, 1)
  // Walking over the stones of the sun does no harm, a jump on one brings everything up again.
  her.to(3345)
  assert.equal(kept.moon, 1)
  jump(3345, 21)
  assert.equal(kept.moon, 0)
  jump(3290, 21.2)
  jump(3250, 21.6)
  assert.equal(kept.moon, 1)
  jump(3250, 23)
  assert.equal(kept.moon, 3)
  jump(3170, 1)
  assert.ok(her.has('moonhour'))
  her.to(3092)
  her.run('', 200)
  const under = her.thing('moonhour')
  assert.ok(under.kind.prompt(under, her.w))
  her.use(10)
  assert.ok(her.w.time - under.looks < 1)
})

test('10, eight stones in the order of their numbers, and what is lit stays lit', () => {
  const her = road(3060, { hour: 14 })
  const { kept } = her.land
  const sit = (x, trail) => {
    her.w.visit({ land: 'road', x, y: floorAt(x, trail) - 6 })
    her.run('', 30)
    her.run('down', 460)
  }
  sit(7560)
  assert.equal(kept.stones, 0)
  sit(3060)
  assert.equal(kept.stones, 1)
  sit(-560)
  assert.equal(kept.stones, 2)
  // The same top half as the third, but it is the fifth or later: only the last flame goes out.
  sit(5940)
  assert.equal(kept.stones, 1)
  sit(3060)
  assert.equal(kept.stones, 1)
  for (const x of [-560, 7560, 1720, -2460, 5940, 8900]) sit(x)
  assert.equal(kept.stones, 7)
  assert.ok(!her.has('stones'))
  sit(1090, 'Sunken Wharf')
  assert.ok(her.has('stones'))
  // And from here the road runs past her to the first of them.
  her.run('use', 2)
  her.run('', 300)
  assert.ok(Math.abs(her.h.x - 3060) < 40, String(her.h.x))
})

test('10, on the old page the lower halves stand on the same stones', () => {
  const her = road(3060)
  const then = her.land.things.filter(({ name }) => name.startsWith('milestone-then'))
  assert.equal(then.length, 8)
  // None of them can be sat down at today, only the ones of today can.
  for (const one of then) assert.equal(one.kind.step, undefined)
})
