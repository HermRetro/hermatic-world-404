import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/waterworks/index.js'
import { turn } from '../../src/lands/waterworks/waters.js'

// The second half of the puzzles, 8 to 14, played with keys. Columns and rows of the land; a row is a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)
const second = 120

/** She stands somewhere in the land as somebody left it. */
function stand(col, row, { kept = {}, ...more } = {}) {
  const world = open('waterworks', { ...at(col, row), kept, ...more })
  world.run('', 30)
  /** Puts her elsewhere without walking there. */
  const put = (c, r) => {
    Object.assign(world.h, { ...at(c, r), vx: 0, vy: 0, ground: null, lastFloor: at(c, r).y })
    world.run('', 30)
  }
  /** Turns a control she is not at. */
  const flow = (control) => {
    const next = turn(world.land.kept, control)
    assert.ok(next, control + ' refuses')
    Object.assign(world.land.kept, next)
    world.run('', 3 * second)
  }
  /** What a save would hold, and the same land raised from it with her at the same place. */
  const again = () =>
    stand(colOf(world.h.x), rowOf(world.h.y), {
      ...more,
      kept: JSON.parse(JSON.stringify(world.land.kept)),
      found: [...world.w.found],
    })
  return { ...world, put, flow, again }
}
const marks = ({ kept: { b, n, w, t } }) => [b, n, w, t].join('')

test('The newt comes through the Throat to the bell only while both waters stand equally high', () => {
  const world = stand(151, 36)
  const { land, run, flow, thing } = world
  const newt = thing('newt')
  // 0213: the Tank stands higher. It looks through the bars and stays.
  run('use', 1)
  assert.ok(
    run('', 12 * second, () => newt.gaze > 0 && colOf(newt.x0) > 56),
    'it has come to the Throat',
  )
  assert.ok(world.w.gaze, 'and she is shown it')
  run('right', 20)
  assert.ok(!world.w.gaze, 'as soon as she goes on, the picture is hers again')
  run('left', 20)
  run('', 3 * second)
  assert.equal(land.kept.newt, 't')
  assert.equal(marks(land), '0213')
  flow('pump')
  flow('tap')
  assert.equal(marks(land), '1212')
  run('use', 1)
  assert.ok(run('', 14 * second, () => land.kept.newt === 'n'))
  assert.equal(marks(land), '1311', 'its mark has come along')
  assert.ok(run('', 14 * second, () => !land.state.crossing && colOf(newt.x0) > 135))
  flow('tap')
  assert.equal(marks(land), '1320')
  assert.equal(turn(land.kept, 'tap'), null)
})

test('The organ sings four verses in their order, and the last only when the newt is at home', () => {
  const world = stand(119, 36, { kept: { b: 0, n: 3, w: 0, t: 3 } })
  const { land, run, w } = world
  const blow = () => {
    run('use', 1)
    run('', 10 * second)
  }
  const sung = () => [1, 2, 3, 4].filter((n) => w.on(land, 'verse-' + n)).length
  const state = (b, n, wl, t, newt) => (Object.assign(land.kept, { b, n, w: wl, t, newt }), run('', 4 * second)) // prettier-ignore
  // Too early: the last one first.
  state(0, 2, 1, 3, 't')
  blow()
  assert.equal(sung(), 0)
  state(0, 3, 0, 3, 't')
  blow()
  assert.equal(sung(), 1)
  // The same again is not the next one.
  blow()
  assert.equal(sung(), 1)
  state(2, 1, 1, 2, 't')
  blow()
  assert.equal(sung(), 2)
  // Left in the middle and loaded again.
  const later = world.again()
  assert.equal(
    [1, 2].every((n) => later.w.on(later.land, 'verse-' + n)),
    true,
  )
  state(1, 3, 2, 0, 'n')
  blow()
  assert.equal(sung(), 3)
  state(0, 2, 1, 3, 'n')
  blow()
  assert.equal(sung(), 3, 'one puff is missing')
  assert.ok(!w.on(land, 'organ'))
  state(0, 2, 1, 3, 't')
  blow()
  assert.ok(w.on(land, 'organ'))
  // Then the tallest pipe takes her up to the room behind it.
  world.put(123, 36)
  run('use', 1)
  assert.ok(
    run('', 10 * second, () => !world.h.ride && rowOf(world.h.y) === 22),
    where(world.h),
  )
  run('right', 60)
  assert.ok(colOf(world.h.x) > 127, where(world.h))
  world.run('left', 80)
})

test("One of Ren's stones takes her to the bottom of the Eye, and there are boots for the next time", () => {
  for (const w of [0, 1, 2]) {
    const world = stand(142, 74, { kept: { b: 0, n: 2, w, t: 3 } })
    const { land, h, run, thing } = world
    run('right', 20)
    run('down', 2 * second)
    run('down+use', 1)
    run('', 60)
    assert.equal(world.w.carried?.name.startsWith('ballast'), true, w + ' ' + where(h))
    run('left', 160, () => colOf(h.x) < 140)
    assert.ok(
      run('down', 6 * second, () => world.w.on(land, 'ren-down')),
      w + ' ' + where(h),
    )
    assert.ok(rowOf(h.y) >= 78, where(h))
    // Without the stone it lifts her out again, and the stone is in the row the next time.
    run('use', 1)
    run('', 4 * second)
    assert.ok(rowOf(h.y) <= 76, where(h))
    world.put(70, 74)
    run('', 3 * second)
    world.put(134, 74)
    const row = ['ballast-1', 'ballast-2', 'ballast-3'].map((id) => colOf(thing(id).x))
    assert.deepEqual(row, [143, 144, 146])
    run('use', 1)
    assert.equal(h.wears, 'boots')
    run('', 30)
    run('right', 120, () => colOf(h.x) > 137)
    run('', 4 * second)
    assert.ok(rowOf(h.y) >= 78, w + ' ' + where(h))
    run('jump', 2)
    run('up', 8 * second, () => rowOf(h.y) <= 75)
    run('left+jump', 90)
    assert.ok(colOf(h.x) < 136, 'out of it again with the boots on: ' + where(h))
    world.put(112, 74)
    assert.equal(h.wears, null, 'they stay with the Eye')
  }
})

test('Water over the Eye leaves it no surface of its own: she swims all the way through', () => {
  for (const [w, surface] of [
    [0, 74],
    [1, 67],
    [2, 60],
  ]) {
    const world = stand(138, 74, { kept: { b: 0, n: 2, w, t: 3 } })
    const { h, run } = world
    let dry = 0
    run('down', 3 * second, () => {
      if (!h.swimming) dry++
      return false
    })
    assert.equal(world.thing('eye').level, at(0, surface).y + 3)
    if (w) assert.ok(dry < 5, w + ' ' + dry)
  }
})

test("With the farthest stone on her head she goes past the others of Ren's row", () => {
  const world = stand(149, 74, { kept: { b: 0, n: 2, w: 1, t: 3 } })
  const { land, h, run } = world
  run('down', second)
  run('left+down', 90, () => colOf(h.x) <= 146)
  run('use', 1)
  run('', 60)
  assert.equal(world.w.carried?.name, 'ballast-3')
  assert.ok(
    run('left', 8 * second, () => world.w.on(land, 'ren-down')),
    where(h),
  )
})

test('The fork opens the glass bell, the rain leaves the pine alone and the square comes', () => {
  const none = stand(170, 15)
  none.run('use', 1)
  none.run('', 3 * second)
  assert.ok(!none.w.on(none.land, 'garden'))
  const world = stand(170, 15, { found: ['item:fork'] })
  const { land, run, w, thing } = world
  run('use', 1)
  run('', 3 * second)
  assert.ok(w.on(land, 'garden'))
  assert.ok(!w.found.has('square:waterworks-3'))
  run('down', 8 * second, () => w.found.has('square:waterworks-3'))
  assert.ok(w.found.has('square:waterworks-3'))
  assert.ok(world.again().w.on(land, 'garden'))
  assert.equal(thing('glass-bell').open, true)
})

test('Inked at the line of lime the boat is afloat, and she rows it as far as the water goes', () => {
  const dry = stand(92, 46, { kept: { n: 2 } })
  dry.run('up', 2 * second)
  dry.run('use', 1)
  dry.run('', 3 * second)
  assert.ok(!dry.thing('drawn-boat').real, 'without ink the line only gives')
  const world = stand(92, 46, { kept: { n: 2 }, found: ['item:ink'] })
  const { land, h, run, thing } = world
  run('up', 2 * second)
  run('use', 1)
  run('', 3 * second)
  const boat = thing('boat')
  assert.ok(!boat.gone && !boat.over && !boat.dry)
  run('right', 30)
  run('use', 1)
  assert.ok(h.hold?.of === boat, where(h))
  run('right', 6 * second)
  assert.ok(colOf(boat.x) > 125, where(boat))
  // The water falls and rises with her in it.
  Object.assign(land.kept, { n: 1, w: 2 })
  run('', 5 * second)
  assert.ok(h.hold?.of === boat && rowOf(boat.y) >= 53, where(boat))
  run('left+jump', 40)
  assert.ok(!h.hold)
  // Out of sight it goes home, and it is there after a load as well.
  world.put(140, 14)
  run('', 3 * second)
  world.put(107, 53)
  run('', 20)
  assert.equal(colOf(boat.x), 103)
  const later = world.again()
  assert.ok(!later.thing('boat').gone && colOf(later.thing('boat').x) === 103)
})

test('Inked with less water it falls, lies upside down with two crabs, and rights itself with the next mark', () => {
  for (const n of [0, 1]) {
    // From the lift, that is, from up here.
    const world = stand(91, 46, { kept: { n, w: 1 }, found: ['item:ink'] })
    const { land, h, run, thing, w } = world
    const outline = thing('drawn-boat')
    Object.assign(h, { x: outline.x - 20, y: outline.y, vx: 0, vy: 0 })
    outline.kind.use(outline, w)
    run('', 4 * second)
    const boat = thing('boat')
    assert.ok(boat.over, 'n ' + n)
    assert.ok(rowOf(boat.y) >= (n ? 53 : 54), where(boat))
    land.kept.n = n + 1
    run('', 5 * second)
    assert.ok(!boat.over && !boat.dry, 'n ' + n + ' ' + where(boat))
  }
})

test('In warm steam a finger writes on the long mirror while she stands before it', () => {
  const cold = stand(50, 36)
  cold.run('', 9 * second)
  assert.ok(!cold.w.kept(cold.thing('steam-writing')))
  const world = stand(50, 36, { found: ['on:clockwork/heat'] })
  const { run, w, thing } = world
  run('', 2 * second)
  assert.ok(!w.kept(thing('steam-writing')), 'it takes its time')
  run('right', 2 * second)
  run('', 3 * second)
  world.put(50, 36)
  run('', 8 * second)
  assert.ok(w.kept(thing('steam-writing')))
  assert.ok(world.again().thing('steam-writing').at > 9)
})

test('Whoever floats in the full Nave and wants nothing is lifted to the Swallow Shelf', () => {
  const kept = { b: 0, n: 3, w: 1, t: 2, newt: 'n' }
  const world = stand(106, 60, { kept })
  const { land, h, run, thing, w } = world
  run('up', 3 * second)
  const back = thing('newt-back')
  // She wants to: a stroke now and then, and it stays away.
  for (let n = 0; n < 5; n++) {
    run('', 2 * second)
    run(n % 2 ? 'left' : 'right', 20)
  }
  assert.equal(back.busy, false)
  assert.ok(
    run('', 40 * second, () => h.ground === back),
    where(h) + ' ' + thing('newt').x0,
  )
  assert.ok(run('', 6 * second, () => w.kept(back)))
  assert.ok(rowOf(h.y) <= 35, where(h))
  run('left', 25)
  run('left+jump', 40)
  run('left', 40)
  assert.ok(h.ground && rowOf(h.y) === 31, where(h))
  // Then it sinks again, and nothing is left in the air.
  run('', 8 * second)
  assert.equal(back.up, 0)
  assert.equal(land.kept.newt, 'n')
})

test('A newt that carries her leaves when the water does, and only the full Nave wakes it', () => {
  const low = stand(106, 60, { kept: { b: 0, n: 2, w: 2, t: 2, newt: 'n' } })
  low.run('up', 3 * second)
  low.run('', 12 * second)
  assert.equal(low.thing('newt-back').up, 0)
  const world = stand(106, 60, { kept: { b: 0, n: 3, w: 1, t: 2, newt: 'n' } })
  const { land, h, run, thing } = world
  run('up', 3 * second)
  const back = thing('newt-back')
  assert.ok(run('', 40 * second, () => h.ground === back))
  run('', second)
  Object.assign(land.kept, { n: 2, w: 2 })
  run('', 8 * second)
  assert.equal(back.up, 0)
  assert.ok(h.swimming, where(h))
})

test('With its mark gone over the Tank runs dry, and the lamp in it is lit for good', () => {
  // Under water the cord only makes it cough.
  const wet = stand(28, 60, { kept: { t: 3 } })
  wet.run('use', 1)
  wet.run('', 2 * second)
  assert.ok(!wet.w.on(wet.land, 'lamp'))
  const world = stand(52, 72, { kept: { b: 1, n: 3, w: 1, t: 1, newt: 'n' } })
  const { land, h, run, flow, w } = world
  flow('sluice')
  run('', second)
  land.kept.w = 1
  flow('tap')
  assert.equal(land.kept.t, 0)
  run('up', 6 * second, () => rowOf(h.y) <= 58)
  run('left+jump', 30)
  run('left', 60)
  assert.ok(h.ground && rowOf(h.y) === 60 && colOf(h.x) < 52, where(h))
  world.put(28, 60)
  run('use', 1)
  run('', 3 * second)
  assert.ok(w.on(land, 'lamp'))
  assert.ok(world.again().w.on(land, 'lamp'))
})

test('Called again on its way, saved on its way, or called back: the newt and its mark stay together', () => {
  for (const calm of [false, true]) {
    const world = stand(151, 36, { kept: { b: 1, n: 2, w: 1, t: 2 } })
    world.w.reduced = calm
    const { land, run } = world
    run('use', 1)
    run('', 2 * second)
    run('use', 1)
    run('', second)
    run('use', 1)
    assert.ok(run('', 25 * second, () => land.state.crossing || land.kept.newt === 'n'))
    // Right in the Throat somebody loads the game.
    const later = world.again()
    later.w.reduced = calm
    later.run('', 2 * second)
    const sum = ({ b, n, w, t }) => b + n + w + t
    assert.equal(sum(later.land.kept), 6)
    assert.equal(!!later.land.state.crossing, false)
    run('', 14 * second)
    assert.equal(land.kept.newt, 'n')
    assert.equal(marks(land), '1311')
    // It goes home the same way, once both are level again.
    Object.assign(land.kept, { n: 2, t: 2, w: 1, b: 1 })
    world.put(63, 36)
    run('use', 1)
    assert.ok(
      run('', 30 * second, () => land.kept.newt === 't'),
      calm + ' ' + marks(land),
    )
    assert.equal(marks(land), '1113')
  }
})

test('The square from the Tank goes home in the Half Room, and the lamp under the pool is lit', () => {
  const world = stand(33, 60, { kept: { t: 0, newt: 'n', n: 3, b: 2, w: 1 } })
  const { land, w, run } = world
  run('down', 6 * second)
  assert.ok(!w.found.has('square:waterworks-2'), 'it plays dead in the dark')
  w.set(land, 'lamp', true, true)
  run('', 30)
  assert.ok(run('down', 10 * second, () => w.found.has('square:waterworks-2')))
  world.put(73, 16)
  world.run('', 60)
  world.put(77, 16)
  assert.ok(run('', 10 * second, () => w.found.has('home:waterworks-2')))
})

const dry = { b: 2, n: 0, w: 1, t: 3 }
const running = ['on:waterworks/lift', 'waterworks/lift', 'waterworks/jar-of-lift']
/** The car is down in the Crypt, and she stands beside the hook of the plug. */
function below(more = {}) {
  const world = stand(97, 74, { kept: dry, found: running, ...more })
  const car = world.thing('lift')
  Object.assign(car, { goal: 74 })
  world.run('', 12 * second)
  return { ...world, car, plug: world.land.things.find((it) => it.name === 'plug') }
}

test('The plug is too heavy with her in the car, and comes out as soon as somebody rings for it from above', () => {
  const world = below()
  const { land, h, run, thing, car, plug, w } = world
  const hook = thing('hook')
  assert.equal(rowOf(car.y), 74)
  run('use', 1)
  assert.ok(hook.on)
  // With her in it: one square, a groan, and back.
  run('left', 80, () => colOf(h.x) === 88)
  run('', 20)
  run('use', 1)
  assert.ok(
    run('', 3 * second, () => plug.up > 14),
    where(h),
  )
  run('', 5 * second)
  assert.equal(plug.up, 0)
  assert.equal(rowOf(car.y), 74)
  assert.ok(hook.on && !w.on(land, 'drain'))
  // From the ledge in the Nave.
  world.put(87, 36)
  run('use', 1)
  assert.ok(
    run('', 30 * second, () => w.on(land, 'drain')),
    'plug ' + plug.up + ' car ' + rowOf(car.y),
  )
  assert.ok(
    run('', 20 * second, () => rowOf(car.y) === 36),
    'and the car goes on to her',
  )
  assert.ok(!car.hooked && !hook.on)
  assert.equal(colOf(plug.x), 114)
  const later = world.again()
  assert.ok(later.land.things.find((it) => it.name === 'plug').out)
  // The hole is open, and nobody has to climb over what lay in it.
  world.put(107, 74)
  run('right', 200)
  assert.ok(colOf(h.x) > 116, where(h))
  world.put(110, 74)
  run('down+jump', 4)
  run('', 60)
  assert.ok(rowOf(h.y) >= 76, where(h))
  run('up+jump', 40)
  run('left+jump', 60)
})

test('Unhooked, whistled for, flooded or left alone, the plug never ends up half way', () => {
  // Hooked on and off again.
  const first = below()
  first.run('use', 1)
  first.run('', 60)
  first.run('use', 1)
  assert.ok(!first.car.hooked)
  first.car.goal = 60
  first.run('', 4 * second)
  assert.equal(first.plug.up, 0)
  // Whistled for from beside the car it goes up by itself, and she sees it all.
  const second_ = below()
  second_.run('use', 1)
  second_.w.call('tune:errand', second_.h.x, second_.h.y, second_.h, 400)
  assert.ok(second_.run('', 20 * second, () => second_.w.on(second_.land, 'drain')))
  // The water comes back: the car goes up before the flaps shut.
  const third = below()
  third.run('use', 1)
  Object.assign(third.land.kept, { n: 1, b: 1 })
  assert.ok(third.run('', 20 * second, () => third.w.on(third.land, 'drain')))
  // Standing on it when it is pulled, she goes along or falls in, and gets away.
  const fourth = below()
  fourth.run('use', 1)
  fourth.put(110, 73)
  assert.ok(fourth.h.ground, where(fourth.h))
  fourth.car.goal = 36
  fourth.run('', 12 * second)
  assert.ok(fourth.w.on(fourth.land, 'drain'))
  assert.ok(fourth.h.ground, where(fourth.h))
  // Loaded while it hangs in the air, everything is where it was at first.
  const fifth = below()
  fifth.run('use', 1)
  fifth.car.goal = 36
  fifth.run('', second)
  assert.ok(fifth.plug.up > 5)
  const loaded = fifth.again()
  const plug = loaded.land.things.find((it) => it.name === 'plug')
  assert.ok(!plug.out && plug.up === 0 && !loaded.thing('hook').on)
})
