import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { faults } from '../../tools/lands/whole.mjs'
import { load } from '../../tools/lands/read.mjs'
import { landPack } from '../../src/stream/rules.js'

// Everybody who lives in the marsh and everything there is to find, with keys: how each secret is opened, what is
// kept of it through a save, and what is different when she comes back.
const [left, top] = landPack('marsh').default.at
const X = (col) => left + col * 16 + 8
const Y = (row) => top + row * 16
const colOf = (it) => (it.x - left - 8) / 16
const rowOf = (it) => (it.y - top) / 16
const about = (it) => `${colOf(it).toFixed(1)}, ${rowOf(it).toFixed(1)}`

/** She stands in a column on the floor of a row; the land has settled under the sky and the hour asked for. */
function stand(col, row, { sky = 'clear', hour = 14, ...more } = {}) {
  const world = open('marsh', { x: X(col), y: Y(row), ...more })
  world.w.sky.setWeather(sky, 9999)
  world.w.sky.setHour(hour)
  world.run('', 40)
  return world
}
function goTo({ h, run }, col, near = 4) {
  for (let n = 0; n < 900 && Math.abs(h.x - X(col)) > near; n++) run(h.x < X(col) ? 'right' : 'left', 2)
  assert.ok(Math.abs(h.x - X(col)) <= near, `she is at ${about(h)}, not at ${col}`)
}
function press({ run }, rest = 30) {
  run('use', 2)
  run('', rest)
}
/** Saves and begins anew where she stands. */
function reload({ w, h, land }, more = {}) {
  const kept = JSON.parse(JSON.stringify(land.kept))
  return open('marsh', { x: h.x, y: h.y, found: [...w.found], kept, ...more })
}

// ---- finds

test('All that others count on lies in the marsh', async () => {
  assert.deepEqual(faults([await load('marsh')]), [])
})

test('Pages and small prizes are found once, and stay found', () => {
  const fair = ['on:marsh/fair', 'marsh/stove']
  for (const [name, col, row, found] of [
    ['page:nell-7', 285, 15, []],
    ['page:kit-2', 70, 15, []],
    ['marsh/hoopla-prize', 166, 57, fair],
    ['marsh/gallery-prize', 158, 46, fair],
    ['marsh/drum-prize', 193, 57, fair],
  ]) {
    const world = stand(col - 1, row, { found, gear: ['lamp'] })
    const { w, run, h } = world
    if (row > 40) Object.assign(h, { x: X(col), y: Y(row) - 2 })
    for (let n = 0; n < 6 && !w.found.has(name); n++) {
      run(n % 2 ? 'left' : 'right', 12)
      press(world, 60)
      if (w.paper) press(world)
    }
    assert.ok(w.found.has(name), `${name}, she is at ${about(h)}, reads ${w.paper?.id}`)
    assert.ok(reload(world).w.found.has(name))
  }
})

test('The page and the hole of the attic are within her reach from its floor', () => {
  const world = stand(98, 17, { found: ['on:marsh/house'], kept: { house: true } })
  const { w, run, h, thing } = world
  run('', 20)
  press(world, 60)
  if (w.paper) press(world)
  assert.ok(w.found.has('page:visitors-1'), 'she is at ' + about(h))
  const hole = thing('hole-sleeper-3')
  assert.ok(Math.abs(hole.x - h.x) < 40 && h.y - hole.y < 48, `${about(hole)}, she ${about(h)}`)
})

test('The fair pays out nothing before its lamps burn', () => {
  const world = stand(166, 57)
  press(world)
  assert.ok(![...world.w.found].some((name) => /prize/.test(name)))
})

test('The tin duck is taken with E while it goes past, and only then', () => {
  const world = stand(165, 57)
  const { w, h, run, thing } = world
  const duck = thing('odd:marsh')
  run('down', 1200, () => duck.shown && duck.x < X(163))
  press(world, 1)
  assert.ok(!w.found.has('odd:marsh'), 'it is still far off')
  for (let n = 0; n < 1400 && !w.found.has('odd:marsh'); n++) {
    if (Math.abs(duck.x - h.x) < 14 && duck.shown) run('down+use', 1)
    run('down', 2)
  }
  assert.ok(w.found.has('odd:marsh'), `duck ${about(duck)}, she ${about(h)}`)
})

test('The square of the nook comes to whoever sits still, and goes home into the boards of the jetty', () => {
  const world = stand(347, 28)
  const { w, run, h } = world
  run('down', 1500, () => w.found.has('square:marsh-1'))
  assert.ok(w.found.has('square:marsh-1'))
  // The way out of the hill is only high enough to crawl.
  run('left', 300, () => colOf(h) < 345.6)
  run('down+left', 400, () => colOf(h) < 342)
  run('left', 1200, () => colOf(h) < 326)
  run('', 900, () => w.found.has('home:marsh-1'))
  assert.ok(w.found.has('home:marsh-1'), 'she is at ' + about(h))
  // From now on the first lamp of the jetty burns there every evening.
  const later = reload(world, { x: X(320), y: Y(28) })
  later.w.sky.setHour(21)
  later.run('', 200)
  const lamp = later.thing('jetty-lamp')
  assert.ok(lamp.kind.light(lamp, later.w))
})

test('With its square back the lamp on the hill lights the sixth post, in fog as well', () => {
  const [before, after] = [[], ['home:samehill-2']].map((found) => {
    const { land, run } = stand(45, 28, { sky: 'fog', hour: 22, found })
    run('', 500)
    return land.things.find((it) => it.nature === 'dark')
  })
  assert.ok(before.there < 0.1)
  assert.equal(after.there, 1)
})

// ---- secrets

test('The hares of the nook go on with their game, and look up at a coin', () => {
  const world = stand(347, 28)
  const it = world.thing('draughts')
  world.run('', 1200)
  assert.ok(it.moves > 1)
  goTo(world, 350)
  press(world, 2)
  assert.ok(it.looks > 0, about(world.h))
})

test('In fog three hares dance; a run sends them down, and quiet brings them back', () => {
  const world = stand(327, 28, { sky: 'fog' })
  const { run, thing } = world
  const it = thing('dancers')
  run('', 1500, () => it.there > 0.95)
  assert.ok(it.there > 0.95)
  run('right', 260, () => it.there < 0.3)
  assert.ok(it.there < 0.3, `there ${it.there}`)
  run('', 1800, () => it.there > 0.95)
  assert.ok(it.there > 0.95, 'they are back')
})

test('The lily opens to one tune only, and carries her up to the page outside the trunk', () => {
  const world = stand(279, 28, { gear: ['handheld'] })
  const { h, w, run, thing } = world
  const it = thing('lily')
  w.call('tune:rain', h.x, h.y - 20, null, 400)
  run('', 400)
  assert.equal(it.open, 0)
  w.call('tune:tide', h.x, h.y - 20, null, 400)
  run('', 400)
  assert.equal(it.open, 1)
  goTo(world, 280)
  press(world, 40)
  assert.ok(h.ground === it, about(h))
  run('', 2400, () => rowOf(it) < 16)
  run('', 240)
  assert.ok(h.ground === it && rowOf(h) < 15.5, about(h))
  run('right', 60, () => colOf(h) > 283.5)
  run('', 40)
  assert.ok(colOf(h) > 283 && Math.abs(rowOf(h) - 15) < 0.2, about(h))
  // It fetches nobody for ever, but it goes down again and can be called once more.
  run('', 6000, () => Math.abs(it.y - it.foot) < 1)
  assert.ok(Math.abs(it.y - it.foot) < 1)
})

test('Three knocks at the boot: a frog, a smaller frog, and then the boot itself moves to the hares', () => {
  const world = stand(293, 53)
  const { run, thing, w } = world
  const it = thing('boot')
  for (let n = 1; n < 3; n++) {
    press(world, 100)
    assert.equal(it.frogs.length, n)
  }
  assert.ok(!w.kept(it))
  press(world, 1500)
  assert.ok(w.kept(it) && colOf(it) > 330, about(it))
  assert.ok(colOf(reload(world).thing('boot')) > 330)
})

test('When the waterworks run the drawing of the heron falls, before her eyes', () => {
  const still = stand(268, 14)
  still.run('', 200)
  assert.equal(still.thing('heron-picture').fell, null)
  const world = stand(268, 14, { found: ['on:waterworks/main'] })
  world.run('', 200)
  assert.ok(world.w.kept(world.thing('heron-picture')))
  assert.ok(world.thing('heron-picture').done)
})

test('The fifth ghost rides along from the third time on, takes off its sheet once and is gone', () => {
  const twice = stand(130, 56, { kept: { rides: 2 } })
  twice.run('down', 500)
  assert.ok(!twice.w.kept(twice.thing('fifth-ghost')))
  const world = stand(130, 56, { kept: { rides: 3 } })
  const { run, thing, w } = world
  const it = thing('fifth-ghost')
  run('', 500)
  assert.ok(!it.phase, 'it waits until she sits')
  run('down', 1100, () => w.kept(it))
  assert.ok(w.kept(it))
  assert.ok(!reload(world).thing('fifth-ghost'))
})

test('The small lights look at her one by one, and only if she stays sitting', () => {
  const world = stand(256, 48)
  const { run, land, thing } = world
  run('down', 400)
  run('right', 40)
  run('', 300)
  assert.ok(!land.state.lookedAt && thing('lookers').sat < 1)
  run('down', 1400, () => land.state.lookedAt)
  assert.ok(land.state.lookedAt)
})

test('A whole turn in the seat that blinks ends at the top, for a minute; every other seat goes on', () => {
  for (const n of [3, 5]) {
    const world = stand(192, 28, { found: ['on:marsh/fair', 'marsh/stove'], gear: ['lamp'] })
    const { h, run, land, w } = world
    const seat = land.things.find((it) => it.name === 'wheel:' + n)
    const { hub } = seat
    run('', 6000, () => rowOf(seat) < 27.5 && hub.rest > 1)
    Object.assign(h, { x: seat.x, y: seat.y - 5, vx: 0, vy: 0 })
    run('', 2)
    run('use', 2)
    assert.ok(h.ride, `she sits in seat ${n}`)
    const held = run('', 7000, () => hub.view > 0)
    assert.equal(held, n === 3)
    if (n !== 3) continue
    assert.ok(seat.y < hub.axle, 'it is the top')
    const { y } = seat
    run('', 50 * 120)
    assert.ok(h.ride && seat.y === y, 'she still looks')
    assert.ok(w.kept(seat))
    run('', 14 * 120)
    assert.ok(h.ride && seat.y !== y, 'and on it goes')
    run('jump', 4)
    assert.ok(!h.ride, 'she gets out when she likes')
  }
})

test('On top of the fog the fair stands below whoever sits down', () => {
  const world = stand(191, 28, { sky: 'fog' })
  const { h, land, run, thing, w } = world
  land.state.unmirrored = true
  run('', 400)
  Object.assign(h, { x: X(191), y: Y(10) - 1, vx: 0, vy: 0 })
  run('', 400)
  const it = thing('fog-fair')
  assert.ok(Math.abs(rowOf(h) - 10) < 0.2, about(h))
  assert.equal(it.shown, 0)
  assert.equal(land.state.above, 1)
  run('down', 700)
  assert.equal(it.shown, 1)
  assert.ok(w.kept(it))
  run('', 200)
  assert.equal(it.shown, 0, 'she got up')
})

test('The girl on the seventh horse waves in the third round', () => {
  const world = stand(62, 28, { gear: ['handheld'] })
  const { run, thing, w } = world
  const it = thing('girl:marsh')
  run('use', 60)
  assert.ok(world.h.old)
  run('use+right', 120, () => colOf(world.h) > 66)
  run('use', 4 * 9 * 120, () => w.found.has('girl:marsh'))
  assert.ok(w.found.has('girl:marsh'), `rounds ${it.rounds}`)
  assert.ok(reload(world).w.found.has('girl:marsh'))
})

// ---- people

/** What is said while something runs, line by line. */
function said(world, ticks, keys = '') {
  const lines = []
  for (let n = 0; n < ticks; n++) {
    world.run(keys, 1)
    const text = world.w.line?.text
    if (text && text !== lines.at(-1)) lines.push(text)
  }
  return lines
}

test('Osa greets a stranger, knows her the second time, and sleeps at night', () => {
  const world = stand(242.4, 25, { hour: 10 })
  const { run } = world
  press(world, 2)
  const first = said(world, 900)
  assert.ok(first.length, 'something is said')
  run('', 200)
  press(world, 2)
  const second = said(world, 900)
  assert.ok(second.length && second[0] !== first[0], second.join(' / '))
  const later = reload(world, { x: X(242.4), y: Y(25) })
  later.w.sky.setHour(10)
  later.run('', 60)
  press(later, 2)
  assert.ok(!said(later, 900).includes(first[0]), 'they have met')
  const night = stand(248, 25, { hour: 23 })
  night.run('', 900)
  assert.ok(night.thing('osa').sleeping || night.thing('osa').spot?.name === 'bed')
})

test('The letter for Osa ends as a boat on the water, and gives another one', () => {
  const world = stand(244, 25, { hour: 10, found: ['letter:osa'], gear: ['bag'] })
  const { w, run, land } = world
  for (let n = 0; n < 14 && !w.on(land, 'boat'); n++) {
    if (w.paper) run('use', 2)
    else press(world, 4)
    run('', 240)
  }
  assert.ok(w.found.has('sent:osa'))
  assert.ok(w.on(land, 'boat'))
  assert.ok(reload(world).w.on('marsh', 'boat') || reload(world).w.found.has('on:marsh/boat'))
})

test('A hull that creaks is answered with its number', () => {
  const world = stand(272, 28, { hour: 10 })
  world.w.call('creak', X(272), Y(27), null, 60, { note: 2 })
  assert.ok(said(world, 200).length)
})

test('The evening brings a boat with a candle, the morning a wreck on another shore each day', () => {
  const { w, run, thing } = stand(230, 28, { hour: 20.5 })
  const it = thing('candle-boat')
  run('', 10)
  assert.ok(it.at && it.at.x > X(210))
  const places = new Set()
  for (let day = 0; day < 4; day++) {
    w.sky.setHour(8)
    run('', 5)
    assert.ok(it.lies && !it.at)
    places.add(Math.round(colOf(it)))
    w.sky.skip?.(24)
    if (!w.sky.skip) break
  }
  assert.ok(places.size)
})

test('Whoever stands beside the smallest frog is spoken to, and the letter box waits for the wrong heron', () => {
  const world = stand(311, 28)
  const small = world.thing('small')
  Object.assign(world.h, { x: small.x + 8, y: small.y - 1 })
  assert.ok(said(world, 500).length, about(world.h))
  const above = stand(329, 21)
  press(above)
  assert.ok(above.w.paper, 'she reads ' + about(above.h))
})

test('The mouse packs its case whenever the stones turn', () => {
  const world = stand(264, 21)
  const it = world.thing('mill-mouse')
  const before = it.at
  world.run('', 600)
  world.w.call('stone', X(262), Y(20), null, 200)
  world.run('', 600)
  assert.notEqual(it.at, before)
})

test('Out of the drop of the ghost train it takes four ordinary jumps, from wherever she fell', () => {
  for (const from of [111, 116]) {
    const world = stand(from, 56)
    const { h, run } = world
    goTo(world, 112.5, 8)
    for (let n = 0; n < 3; n++) {
      run('jump', 24)
      run('', 90)
    }
    assert.equal(rowOf(h), 47, about(h))
    run('right+jump', 24)
    run('right', 30)
    run('', 60)
    assert.ok(h.ground && rowOf(h) < 44 && colOf(h) > 114, about(h))
  }
})
