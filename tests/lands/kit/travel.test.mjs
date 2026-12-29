import assert from 'node:assert/strict'
import test from 'node:test'
import { newGame, advance } from '../../../src/game/index.js'
import { keep, near, prompt, visit } from '../../../src/lands/index.js'
import { legs, stops } from '../../../src/lands/stops/index.js'
import { landPack, lands } from '../../../src/stream/rules.js'
import { summon } from '../../../src/lands/kit/parts/rides/ride.js'
import { cart } from '../../../src/lands/kit/parts/rides/index.js'
import { track } from '../../../src/lands/kit/parts/rides/path.js'
import { route } from '../../../src/lands/kit/parts/travel/stops.js'
import { moleStop } from '../../../src/lands/kit/parts/travel/index.js'
import { floorAt } from '../../../src/trails/atlas.js'
import { open } from '../../helpers/land.mjs'
import bench, { abroad, halfway, stops as listed } from '../benches/travel.js'

const flag = 'item:flag'
const known = (...ids) => ids.map((id) => 'on:travel/' + id)
const everywhere = [flag, 'on:travel/stops', ...listed.map((one) => 'on:' + one.kept)]
const placeOf = (w, net, id) => {
  const stop = listed.find((one) => one.net === net && one.id === id)
  return w.lands.get(stop.land)?.things.find((it) => it.stop === id && it.kind.net === net && !it.gone)
}

/** She stands at a stop of the bench and everything there has been read. */
function at(net, id, { found = everywhere, raise = [], ...more } = {}) {
  const stop = listed.find((one) => one.net === net && one.id === id)
  const world = open(bench, { x: bench.at[0] + 200, y: bench.at[1] + 270, found, ...more })
  for (const def of raise) world.w.raise(def)
  visit(world.g, { land: stop.land, x: stop.x, y: stop.y - 4 })
  world.run('', 30)
  return { ...world, net, place: placeOf(world.w, net, id) }
}

/** Calls the car and waits until it is there. */
function call({ run, net, place, w, h }) {
  // It may still be waiting where it brought her.
  if (!place.car) run('use')
  assert.ok(
    run('', 1500, () => place.car?.mode === 'waits'),
    'it comes',
  )
  const car = place.car
  // The basket of the balloon stands a few steps from its pole.
  const way = car.x > h.x ? 'right' : 'left'
  if (Math.abs(car.x - h.x) > 14) run(way, 400, () => Math.abs(car.x - h.x) < 10)
  run('', 20)
  assert.equal(w.target(h)?.it === car, true, net + ' may be entered')
  run('use')
  assert.ok(
    run('', 200, () => h.ride?.stage === 'choose'),
    'she sits in it',
  )
  return car
}

/** Goes through the row until the wanted stop is chosen, and sets off. */
function choose({ run, h }, id) {
  const { row } = h.ride
  for (let i = 0; i < row.list.length && row.list[row.n].id !== id; i++) {
    run('right')
    run('', 3)
  }
  assert.equal(row.list[row.n]?.id, id)
  run('use')
  run('')
}

const ride = (world, ticks = 9000) =>
  assert.ok(
    world.run('', ticks, () => !world.h.ride),
    'the journey ends',
  )

function standsAt({ h, w }, net, id) {
  const place = placeOf(w, net, id)
  assert.ok(place, id + ' is there')
  const near = net === 'balloon' ? 110 : 60
  assert.ok(Math.hypot(h.x - place.x, h.y - place.y) < near, `she stands at ${id}: ${h.x}, ${h.y}`)
  assert.ok(h.ground, 'on her own feet')
  assert.equal(place.car?.mode, 'waits')
  assert.equal(place.car.trip, null)
}

const routes = [
  ['balloon', 'home', 'hill'],
  ['balloon', 'home', 'shaft'],
  ['moles', 'home', 'cave'],
  ['moles', 'home', 'wall'],
  ['moles', 'home', 'road'],
  ['coach', 'home', 'middle'],
  ['coach', 'home', 'old'],
]
for (const [net, from, to] of routes)
  test(`The ${net} takes her from ${from} to ${to} and back again`, () => {
    const world = at(net, from)
    call(world)
    choose(world, to)
    ride(world)
    standsAt(world, net, to)
    world.run('', 60)
    // The way back is what she is asked first.
    const { h, w, run } = world
    const place = placeOf(w, net, to)
    if (Math.abs(place.car.x - h.x) > 20)
      run(place.car.x > h.x ? 'right' : 'left', 200, () => Math.abs(place.car.x - h.x) < 10)
    run('', 10)
    run('use')
    run('', 200, () => h.ride?.stage === 'choose')
    assert.equal(h.ride.row.list[h.ride.row.n].id, from)
    run('use')
    run('')
    ride(world)
    standsAt(world, net, from)
  })

test('The coach halts on its way, and a bell lets her off there', () => {
  const world = at('coach', 'home', { raise: [halfway, abroad] })
  const { h, w, run } = world
  call(world)
  choose(world, 'far')
  const car = placeOf(w, 'coach', 'home').car
  assert.ok(run('', 4000, () => h.ride.stage === 'halt'))
  assert.equal(car.at === placeOf(w, 'coach', 'middle'), true)
  assert.ok(
    run('', 400, () => h.ride.stage === 'legs'),
    'it goes on by itself',
  )
  const again = at('coach', 'home', { raise: [halfway, abroad] })
  let bells = 0
  const { call: said } = again.w
  again.w.call = (name, ...rest) => {
    if (name === 'bell') bells++
    return said(name, ...rest)
  }
  call(again)
  choose(again, 'far')
  again.run('', 200)
  bells = 0
  again.run('use')
  assert.equal(bells, 1)
  ride(again)
  standsAt(again, 'coach', 'middle')
})

test('Everything is called after a fresh start, and after the game was loaded beside it', () => {
  const world = at('moles', 'home')
  const saved = keep(world.w)
  const g = newGame()
  g.started = true
  const w = lands().wake(g, saved)
  w.raise(bench)
  const run = (use, n, until) => {
    for (let i = 0; i < n; i++) {
      advance(g, { use: use && i === 0 })
      if (until?.()) return true
    }
    return false
  }
  for (const [net, id] of [
    ['moles', 'home'],
    ['balloon', 'home'],
    ['coach', 'home'],
  ]) {
    const place = placeOf(w, net, id)
    visit(g, { land: 'travel', x: place.x, y: place.y - 4 })
    run(false, 30)
    run(true, 1)
    assert.ok(
      run(false, 1500, () => place.car?.mode === 'waits'),
      net,
    )
  }
})

test('A stop can be chosen once she has stood at it, and not before', () => {
  const world = at('moles', 'home', { found: [] })
  const { w, run, h } = world
  assert.ok(w.on(null, 'travel/moles-home'), 'standing here is enough')
  call(world)
  assert.equal(h.ride.row.list.length, 0)
  assert.equal(prompt(world.g), 'Get out', 'there is nowhere to go')
  run('use')
  assert.ok(run('', 100, () => !h.ride))
  assert.ok(h.ground, 'on her own feet')
  run('', 30)
  assert.equal(h.ride, null, 'and she stays out')
  visit(world.g, { land: 'road', x: -985, y: 163 })
  run('', 30)
  assert.ok(w.on(null, 'travel/moles-road'))
})

test('The hill of the moles turns thin while she walks behind it, and is whole again while she is in the cart', () => {
  const world = at('moles', 'home')
  const { h, run, place } = world
  assert.equal(place.thin, 0)
  run('right', 400, () => h.x > place.x + 110)
  run('', 40)
  assert.equal(place.thin, 1, 'she is to be seen behind it')
  run('right', 400, () => h.x > place.x + 170)
  run('', 40)
  assert.equal(place.thin, 0)
  run('left', 600, () => h.x < place.x + 24)
  run('', 30)
  call(world)
  choose(world, 'road')
  run('', 2000, () => {
    assert.equal(place.thin, 0)
    return h.ride.stage === 'between'
  })
})

test('The chosen stop is told by its name, when she sits down and whenever the choice moves', () => {
  const world = at('moles', 'home')
  const { w, run, h } = world
  call(world)
  run('', 3)
  const { row } = h.ride
  const heard = [w.beside.text]
  for (let n = 1; n < row.list.length; n++) {
    run('right')
    run('', 3)
    heard.push(w.beside.text)
  }
  assert.equal(new Set(heard).size, row.list.length)
  assert.equal(heard.at(-1).startsWith(row.list[row.n].name + ', '), true)
  const alone = at('moles', 'home', { found: [] })
  call(alone)
  assert.equal(alone.w.beside.text, 'She knows only this stop.')
})

test('A pole is bare without her flag, and she has the flag again as soon as she sits', () => {
  const bare = at('balloon', 'home', { found: [] })
  assert.equal(prompt(bare.g), null)
  const world = at('balloon', 'home')
  assert.equal(prompt(world.g), 'Raise flag')
  world.run('use')
  world.run('', 200)
  assert.equal(world.place.raised, 1)
  assert.equal(prompt(world.g), null)
  world.run('', 600)
  const { car } = world.place
  world.run('right', 400, () => Math.abs(car.x - world.h.x) < 10)
  world.run('use')
  world.run('', 260)
  assert.equal(world.place.raised, 0)
  assert.ok(world.w.found.has(flag))
})

test('Down gets her out again before she has chosen, and nothing has moved', () => {
  for (const net of ['balloon', 'moles', 'coach']) {
    const world = at(net, 'home')
    const car = call(world)
    const { x, y } = car
    world.run('down')
    assert.ok(world.run('', 200, () => !world.h.ride))
    assert.deepEqual([Math.round(car.x), Math.round(car.y)], [Math.round(x), Math.round(y)])
    assert.equal(car.mode, 'waits')
  }
})

test('She turns back while she still sees the place', () => {
  const world = at('balloon', 'home')
  call(world)
  choose(world, 'hill')
  world.run('', 80)
  world.run('down')
  ride(world, 1200)
  standsAt(world, 'balloon', 'home')
})

test('A land that is slow to come is waited for, and she may go home instead', () => {
  for (const [net, to, waiting] of [
    ['balloon', 'hill', 'between'],
    ['moles', 'cave', 'between'],
    ['coach', 'middle', 'legs'],
  ]) {
    const world = at(net, 'home')
    const { w, h, run } = world
    w.travel.slow = 1e9
    call(world)
    choose(world, to)
    run('', 7000)
    assert.equal(h.ride?.stage, waiting, net + ' waits')
    if (net === 'coach') assert.ok(h.ride.waits, 'at its signal')
    const still = [h.x, h.y]
    run('', 600)
    assert.deepEqual([h.x, h.y], still)
    run('down')
    ride(world)
    standsAt(world, net, 'home')
    // Once it has come, the same journey works.
    w.raise(net === 'coach' ? halfway : abroad)
    run('', 60)
    call(world)
    choose(world, to)
    ride(world)
    standsAt(world, net, to)
  }
})

test('The land she is on the way to is raised as soon as its rooms have arrived, however far it is', () => {
  const { g, w } = at('balloon', 'home')
  near(g, () => null)
  w.wanted.add('burrows')
  near(g, () => null)
  assert.ok(!w.lands.has('burrows') && w.missing.length, 'it is still asked for')
  near(g, landPack)
  assert.ok(w.lands.has('burrows') && !w.missing.length)
})

test('She is seen all the way: only once out and once in does the place change, and she stands still', () => {
  for (const [net, to, most] of [
    ['balloon', 'hill', 620],
    ['moles', 'cave', 620],
    ['coach', 'middle', 620],
    ['coach', 'old', 1400],
  ]) {
    const world = at(net, 'home', { raise: [abroad, halfway] })
    const { h, g, run } = world
    call(world)
    choose(world, to)
    let shifts = 0
    let last = { x: h.x, y: h.y, warp: g.warp }
    run('', 9000, () => {
      const far = Math.hypot(h.x - last.x, h.y - last.y)
      if (g.warp !== last.warp) {
        shifts++
        assert.equal(h.vx, 0)
        assert.equal(h.ride.cover, 1, 'nothing of the place is to be seen')
      } else assert.ok(far <= most / 120 + 0.6 || h.ride?.phase === 'out', `${net} moved ${far}`)
      last = { x: h.x, y: h.y, warp: g.warp }
      return !h.ride
    })
    assert.equal(shifts, net === 'coach' ? 0 : 2)
  }
})

test('What she carries comes along', () => {
  const world = at('balloon', 'home')
  const { w, h, run } = world
  visit(world.g, { land: 'travel', x: world.thing('crate').x - 12, y: world.place.y - 4 })
  run('', 30)
  run('use')
  run('', 60)
  const load = w.carried
  assert.ok(load)
  run('right', 600, () => h.x > world.place.x)
  run('', 20)
  call(world)
  choose(world, 'hill')
  ride(world)
  assert.equal(w.carried === load, true)
  assert.ok(Math.hypot(load.x - h.x, load.y - h.y) < 80)
  run('', 20)
  run('down+use')
  run('', 60)
})

test('With only the touch buttons there is always a word on the one she needs', () => {
  const world = at('coach', 'home', { raise: [halfway, abroad] })
  const { g, run, h } = world
  assert.equal(prompt(g), 'Raise signal')
  call(world)
  assert.equal(prompt(g), 'Go')
  choose(world, 'far')
  assert.equal(prompt(g), 'Ring')
  run('', 4000, () => h.ride.stage === 'halt')
  assert.equal(prompt(g), 'Get out')
})

test('A platform that is still closed says so, and its coach does not come', () => {
  const world = at('coach', 'far', { found: known('coach-far'), raise: [abroad] })
  assert.equal(prompt(world.g), 'Stuck')
  world.run('use')
  world.run('', 400)
  assert.equal(world.place.car, null)
  world.w.set(null, 'travel/stops', true, true)
  assert.equal(prompt(world.g), 'Raise signal')
})

test('Reduced motion goes the same way, the coach through a cloud', () => {
  for (const [net, to] of [
    ['balloon', 'hill'],
    ['moles', 'cave'],
    ['coach', 'old'],
  ]) {
    const world = at(net, 'home', { raise: [abroad] })
    world.g.world.reduced = true
    call(world)
    choose(world, to)
    ride(world, 3000)
    standsAt(world, net, to)
  }
})

test('A game saved on the way opens at her last rest, and every car comes when it is called', () => {
  for (const net of ['balloon', 'moles', 'coach']) {
    const world = at(net, 'home', { raise: [abroad, halfway] })
    const { w, g, h, run } = world
    call(world)
    choose(world, net === 'coach' ? 'far' : net === 'moles' ? 'cave' : 'hill')
    run('', 500)
    assert.ok(h.ride)
    const saved = keep(w)
    // The same world is put back, as the game does it when she starts from her last fire.
    w.restore(saved.found, saved.kept)
    visit(g, { land: 'travel', x: placeOf(w, net, 'home').x, y: placeOf(w, net, 'home').y - 4 })
    run('', 30)
    assert.equal(h.ride, null)
    const cars = [...w.lands.values()].flatMap((land) =>
      land.things.filter((it) => !it.gone && it.at?.stop && it.kind.net === net),
    )
    assert.equal(cars.length, 0, 'the old car is gone')
    call({ ...world, place: placeOf(w, net, 'home') })
  }
})

test('Wound back on the way she stands where she got in, and the car beside her', () => {
  const world = at('moles', 'home')
  const { w, h, run } = world
  call(world)
  choose(world, 'cave')
  run('', 60)
  w.hurt(h)
  assert.ok(run('', 600, () => !w.rewinding && !h.ride))
  run('', 5)
  assert.equal(h.ride, null)
  standsAt(world, 'moles', 'home')
})

test('A car nobody needs leaves again, but the coach stays', () => {
  const world = at('moles', 'home')
  world.run('use')
  world.run('', 600)
  assert.equal(world.place.car.mode, 'waits')
  world.run('left', 200)
  world.run('', 1500)
  assert.equal(world.place.car, null)
  const coach = at('coach', 'home')
  coach.run('use')
  coach.run('', 700)
  coach.run('right', 200)
  coach.run('', 1500)
  assert.equal(coach.place.car.mode, 'waits')
})

test('There is one car of each kind: called elsewhere, it is no longer here', () => {
  const world = at('moles', 'home', { raise: [abroad] })
  const { w, run } = world
  run('use')
  run('', 600)
  const cave = placeOf(w, 'moles', 'cave')
  visit(world.g, { land: 'abroad', x: cave.x, y: cave.y - 4 })
  run('', 30)
  run('use')
  run('', 600)
  assert.equal(cave.car.mode, 'waits')
  assert.equal(world.place.car, null)
})

test('A stop where nothing stands is not offered, nor is one that was taken away on the way', () => {
  const world = at('moles', 'home', { raise: [abroad] })
  const { w, h } = world
  const wall = placeOf(w, 'moles', 'wall')
  w.remove(wall)
  call(world)
  assert.ok(!h.ride.row.list.some((one) => one.id === 'wall'))
  choose(world, 'cave')
  world.run('', 100)
  w.remove(placeOf(w, 'moles', 'cave'))
  ride(world)
  standsAt(world, 'moles', 'home')
})

test('The first flight to a pole switches on what its land asks for', () => {
  const world = at('balloon', 'home')
  call(world)
  choose(world, 'hill')
  ride(world)
  const { w } = world
  assert.ok(w.on(w.lands.get('abroad'), 'flown'))
})

test('An ordinary ride calls out, and waits for a land that is not there yet', () => {
  const world = open(bench, { x: bench.at[0] + 200, y: bench.at[1] + 270 })
  const { w, h, land, run } = world
  const [x, y] = [bench.at[0] + 5 * 16, bench.at[1] + 288]
  const end = { x: abroad.at[0] + 800, y: abroad.at[1] + 288 }
  // So short a line only for the test: its far end lies in a land that is still to come.
  const calls = { name: 'bell', every: 200 }
  const it = w.add(land, { ...cart({ to: end, into: 'abroad', calls, brisk: 2 }), x, y, id: 'late' })
  w.travel.slow = 1e9
  let bells = 0
  const { call: said } = w
  w.call = (name, ...rest) => {
    if (name === 'bell') bells++
    return said(name, ...rest)
  }
  visit(world.g, { land: 'travel', x, y: y - 4 })
  run('', 20)
  run('use')
  run('', 20)
  assert.ok(h.ride)
  // It is a very long line, and only its last part is of interest here.
  it.s = it.line.length - 1500
  run('right', 1500)
  assert.ok(h.ride, 'she waits in it')
  assert.ok(it.line.length - it.s >= 419)
  assert.ok(bells >= 5, 'it rings as it goes')
  w.raise(abroad)
  assert.ok(run('right', 2400, () => !h.ride))
  assert.ok(Math.abs(h.x - end.x) < 60)
  assert.equal(it.trip, null)
})

test('A ride to a land that never comes brings her back to where she got in, and sets nothing', () => {
  const world = open(bench, { x: bench.at[0] + 200, y: bench.at[1] + 270 })
  const { w, h, land, run } = world
  const [x, y] = [bench.at[0] + 5 * 16, bench.at[1] + 288]
  const end = { x: abroad.at[0] + 800, y: abroad.at[1] + 288 }
  const it = w.add(land, {
    ...cart({ to: end, into: 'abroad', sets: 'over', brisk: 2 }),
    x,
    y,
    id: 'late',
  })
  w.travel.slow = 1e9
  visit(world.g, { land: 'travel', x, y: y - 4 })
  run('', 20)
  run('use')
  run('', 20)
  assert.ok(h.ride)
  it.s = it.line.length - 600
  run('right', 900)
  assert.ok(h.ride && it.way > 0, 'first she waits in it')
  assert.ok(run('right', 1500, () => it.way < 0))
  it.s = 900
  assert.ok(run('', 2400, () => !h.ride))
  assert.ok(Math.abs(h.x - x) < 60)
  assert.ok(!w.on(land, 'over'))
})

test('A ride is laid again when the land under its far end arrives', () => {
  const world = open(bench, { x: bench.at[0] + 200, y: bench.at[1] + 270 })
  const { w, land, run } = world
  const [x, y] = [bench.at[0] + 5 * 16, bench.at[1] + 288]
  const end = { x: abroad.at[0] + 800, y: abroad.at[1] + 280 }
  const it = w.add(land, { ...cart({ to: end }), x, y, id: 'late' })
  run('', 5)
  w.raise(abroad)
  run('', 5)
  assert.equal(it.ends[1].y, abroad.at[1] + 288, 'it ends on the true floor')
  summon(it, 1)
  run('', 5)
  assert.ok(it.s > 0)
})

test('The list of stops is whole: pictures, signals and lines that lead somewhere', () => {
  const names = new Set(stops.map((one) => one.net + '/' + one.id))
  assert.equal(names.size, stops.length)
  for (const stop of stops) {
    assert.equal(typeof stop.picture, 'function', stop.id)
    assert.match(stop.name, /^[A-Z][A-Za-z ]+$/)
    assert.match(stop.kept, /^[a-z]+\/[a-z]+-[a-z]+$/)
  }
  for (const leg of legs) {
    assert.ok(names.has(leg.net + '/' + leg.from) && names.has(leg.net + '/' + leg.to))
    assert.ok(leg.speed <= 1400)
  }
  const road = stops.find((one) => one.net === 'moles' && one.land === 'road')
  assert.ok(Math.abs(floorAt(road.x, '') - road.y) < 40)
})

test('Where the house of the Edge has come to stand the coach goes round it, both ways', () => {
  const w = (held) => ({ travel: { stops, legs }, on: (_, name) => held && name === 'edge/held' })
  // The house with its hut, and half a coach around it: columns 127 to 152, rows 54 to 60 of that land.
  const [left, right, top, bottom] = [11712 - 54, 12128 + 54, -316 - 13, -204 + 45]
  const hits = (held, from, to) => {
    const points = [route(w(held), 'coach', from, to)[0].points, [[11272, 228]]].flat()
    if (from === 'edge') points.reverse()
    const { at, length } = track(points.map(([x, y]) => ({ x, y, bend: 120 })))
    for (let s = 0; s < length; s += 8) {
      const { x, y } = at(s)
      if (x > left && x < right && y > top && y < bottom) return true
    }
    return false
  }
  assert.ok(hits(false, 'veranda', 'edge'))
  assert.ok(!hits(true, 'veranda', 'edge') && !hits(true, 'edge', 'veranda'))
})

test('The tunnel of the moles ends in the earth, also where water lies behind their hill', () => {
  const [col, row] = [6, 8]
  const country = (pond) => {
    const rows = Array.from({ length: 20 }, (_, r) =>
      Array.from({ length: 40 }, (_, c) =>
        r < row ? ':' : r > 9 && r < 13 && pond(c) ? '~' : '#',
      ).join(''),
    )
    rows[row - 1] = rows[row - 1].slice(0, col) + 'm' + rows[row - 1].slice(col + 1)
    return {
      ...abroad,
      id: 'hillside',
      at: [bench.at[0], bench.at[1] + 16000],
      rooms: [{ at: [0, 0], map: rows.join('\n'), things: { m: moleStop({ stop: 'cave' }) } }],
      things: [],
    }
  }
  const lengthOf = (pond) => {
    const def = country(pond)
    const { land } = open(def, { x: def.at[0] + 100, y: def.at[1] + row * 16 })
    const mole = land.things.find((it) => it.stop === 'cave')
    return mole.points.at(-1).x - mole.x
  }
  const whole = lengthOf(() => false)
  const before = lengthOf((c) => c > 29)
  assert.ok(before < whole, `${before} of ${whole}`)
  // Also before a shaft that is only three squares wide, with rock again beyond it.
  const shaft = lengthOf((c) => c > 26 && c < 30)
  assert.ok((col + 0.5) * 16 + shaft + 30 <= 27 * 16, `${shaft} px, into the shaft`)
  // The dug part is thirty pixels longer than its rails.
  assert.ok((col + 0.5) * 16 + before + 30 <= 29 * 16, 'a square of earth is left')
})
