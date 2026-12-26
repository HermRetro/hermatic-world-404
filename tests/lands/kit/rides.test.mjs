import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import { look } from '../../helpers/look.js'
import { newGame, advance } from '../../../src/game/index.js'
import { lands } from '../../../src/stream/rules.js'
import { keep } from '../../../src/lands/index.js'
import { floorAt } from '../../../src/trails/atlas.js'
import { fits, stature } from '../../../src/lands/kit/body.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import {
  boat,
  bucket,
  cart,
  ride,
  ropeway,
  summon,
  tube,
} from '../../../src/lands/kit/parts/rides/index.js'
import { trestles } from '../../../src/lands/kit/parts/rides/rails.js'
import bench from '../benches/rides.js'

const [left, top] = bench.at
const at = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const things = bench.rooms[0].things
const names = Object.values(things)
  .filter((one) => one.kind.box && one.id !== 'crate' && one.id !== 'paddles')
  .map((one) => one.id)
const both = names.filter((id) => !['slide', 'zip', 'pole', 'flume'].includes(id))

/** She stands at one end of a ride of the bench, and the ride has been set up. */
function beside(id, which = 0, more = {}) {
  const world = open(bench, { ...at(2, 13), ...more })
  const { h, w, run } = world
  const it = world.thing(id)
  const end = it.ends?.[which] ?? it
  Object.assign(h, { x: end.x, y: end.y, lastFloor: end.y, ground: null })
  h.trail = []
  run('', 40)
  // A ride whose far end lies elsewhere has not been read before she was near it.
  const now = world.thing(id)
  Object.assign(h, { x: now.ends[which].x, y: now.ends[which].y - 1, lastFloor: now.ends[which].y })
  run('', 30)
  return { ...world, it: now, w, h }
}

function keysTo(it, which) {
  const [from, to] = [it.ends[1 - which], it.ends[which]]
  const dx = to.x - from.x
  const dy = to.y - from.y
  if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? 'right' : 'left'
  return dy > 0 ? 'down' : 'up'
}

/** Presses use, holds the way and waits until she is out again. */
function take({ h, run, it }, which, keys = keysTo(it, which), ticks = 3600) {
  run('use', 1)
  run('', 2)
  const boarded = !!h.ride
  let spent = 0
  run(keys, ticks, () => {
    spent++
    return !h.ride
  })
  return { boarded, spent: spent / 120 }
}

const gap = (h, end) => Math.hypot(h.x - end.x, h.y - end.y)

for (const id of names)
  test(`The ${id} takes her from its first end to the other`, () => {
    const world = beside(id)
    const { h, w, it, run } = world
    const { boarded, spent } = take(world, 1)
    assert.ok(boarded, 'she never got in')
    assert.ok(!h.ride, 'she never got out')
    assert.ok(gap(h, it.ends[1]) < 90, `${h.x - it.ends[1].x} ${h.y - it.ends[1].y}`)
    assert.ok(h.ground, 'she hangs in the air')
    assert.ok(fits(w, h, Math.round(h.x), Math.round(h.y), stature), 'she stands in the rock')
    assert.ok(spent > 0.8 && spent < 16, String(spent))
    const y = h.y
    run('', 60)
    assert.ok(Math.abs(h.y - y) < 3, 'she fell')
  })

for (const id of both)
  test(`The ${id} is called from the other end and takes her back`, () => {
    const world = beside(id, 1)
    const { h, it, run } = world
    if (!it.art.rooted) {
      run('use', 1)
      assert.ok(!h.ride, 'it was not there yet')
      assert.ok(
        run('', 360, () => it.bound === null && it.s > 0),
        'it never came',
      )
      run('', 2)
    }
    const { boarded } = take(world, 0)
    assert.ok(boarded && !h.ride)
    assert.ok(gap(h, it.ends[0]) < 90, `${h.x - it.ends[0].x} ${h.y - it.ends[0].y}`)
    assert.ok(h.ground)
  })

test('Those that only run down go home by themselves', () => {
  const world = beside('flume')
  take(world, 1)
  assert.ok(world.run('', 900, () => world.it.s === 0 || world.it.s < 1))
})

test('Without a key it still arrives, and holding the way makes it faster', () => {
  for (const id of ['cart', 'bucket', 'ropeway', 'bird']) {
    const slow = take(beside(id), 1, '')
    const fast = take(beside(id), 1)
    assert.ok(fast.spent < slow.spent * 0.9, `${id} ${fast.spent} ${slow.spent}`)
  }
})

test('One with a longer reach is got into from farther beside it', () => {
  const map = [...Array(10).fill('.'.repeat(80)), ...Array(10).fill('='.repeat(80))]
  const from = (reach, x) => {
    const cab = ride({ w: 30, h: 20, reach, paint() {} })
    const things = [{ ...cab({ to: [20, 0] }), id: 'cab', x: 170200, y: 9764 }]
    const hall = { id: 'hall', at: [170000, 9604], look, rooms: [{ at: [0, 0], map }], things }
    const { w, h, run } = open(hall, { x, y: 9764 })
    run('', 30)
    return w.target(h)?.it.ride?.id
  }
  assert.equal(from(undefined, 170166), undefined)
  assert.equal(from(24, 170166), 'hall/cab')
})

test('She can turn round on the way', () => {
  const world = beside('cart')
  const { h, it, run } = world
  run('use', 1)
  run('', 60)
  run('right', 120)
  assert.ok(h.ride && it.s > 60)
  run('', 2)
  assert.ok(run('left', 900, () => !h.ride))
  assert.ok(gap(h, it.ends[0]) < 90)
})

test('Jump lets go in the open, and the ride rolls on without her', () => {
  const world = beside('ropeway')
  const { h, it, run } = world
  run('use', 1)
  run('', 60)
  run('right', 200)
  const from = { x: h.x, y: h.y }
  run('jump', 2)
  assert.ok(!h.ride)
  assert.ok(Math.abs(h.x - from.x) < 20, 'she falls from where she was')
  run('', 360)
  assert.ok(h.ground || h.swimming)
  assert.ok(run('', 900, () => it.bound === null))
  assert.ok(it.s > it.line.length - 1)
})

test('In a narrow way it only knocks', () => {
  const world = beside('tube')
  const { h, run } = world
  run('use', 1)
  run('right', 200)
  run('jump', 1)
  assert.ok(h.ride)
})

test('A buried tube digs no way through the rock, and she arrives all the same', () => {
  const rock = '#'.repeat(40)
  const room = '#' + '.'.repeat(8) + '#'.repeat(22) + '.'.repeat(8) + '#'
  const land = (more) => ({
    id: 'post',
    at: [0, 20004],
    rooms: [{ at: [0, 0], map: [...Array(6).fill(room), ...Array(14).fill(rock)].join('\n') }],
    things: [{ ...tube({ id: 'tube', to: [30, 0], ...more }), square: [4, 5] }],
  })
  const drawn = (buried) => {
    const world = open(land({ buried }), { x: 72, y: 20100 })
    world.run('', 20)
    const it = world.thing('tube')
    const { h, run } = world
    run('use', 1)
    assert.ok(run('', 1200, () => !h.ride && h.x > 500))
    assert.ok(h.ground)
    return it.parts[0].kind.light().length
  }
  // The lamps hang in the tunnel, so where there is none there are no lamps.
  assert.ok(drawn(false) > 0)
  assert.equal(drawn(true), 0)
})

test('A line stands on as many trestles as it is told to, or on none', () => {
  const { w, it } = beside('cart')
  const many = (options) => {
    let drawn = 0
    const b = { d: () => drawn++, line: () => drawn++ }
    const ride = Object.assign(Object.create(it), options)
    trestles(b, ride, 0, it.line.length, w, { every: 58, depth: 6 })
    return drawn
  }
  assert.ok(many({}) > many({ trestles: 116 }))
  assert.ok(many({ trestles: 116 }) > 0)
  assert.equal(many({ trestles: false }), 0)
})

test('She can whistle while steering the balloon past its halfway stop', () => {
  const { h, it, run } = beside('balloon')
  const halt = it.halts[0]
  run('use', 1)
  assert.ok(run('right', 1200, () => Math.abs(it.s - halt.s) < 30))
  assert.ok(it.fire > 0)
  run('right+use', 1)
  assert.ok(run('right', 1800, () => !h.ride))
  assert.ok(gap(h, it.ends[1]) < 90)
})

test('Halfway is somewhere to get off and to get on again', () => {
  const world = beside('balloon')
  const { h, w, it, run } = world
  const halt = it.halts[0]
  run('use', 1)
  assert.ok(run('', 1200, () => Math.abs(it.s - halt.s) < 30))
  run('jump', 1)
  assert.ok(run('', 60, () => !h.ride))
  run('', 20)
  assert.ok(gap(h, halt) < 30 && h.ground, `${h.x - halt.x} ${h.y - halt.y}`)
  run('', 900, () => it.bound === null)
  assert.equal(w.target(h)?.label, it.art.call ?? 'Call')
  run('use', 1)
  assert.ok(run('', 600, () => it.bound === null && Math.abs(it.s - halt.s) < 1))
  run('', 2)
  const { boarded } = take(world, 1, 'right')
  assert.ok(boarded && !h.ride && gap(h, it.ends[1]) < 90)
})

test('Wound back on the way she stands at the nearest end, and so does the ride', () => {
  for (const part of [0.25, 0.8]) {
    const world = beside('cart')
    const { h, w, it, run } = world
    run('use', 1)
    assert.ok(run('right', 1800, () => it.s > it.line.length * part))
    w.hurt(h)
    assert.ok(run('', 600, () => !w.rewinding && !h.ride))
    run('', 10)
    const which = gap(h, it.ends[0]) < 120 ? 0 : 1
    assert.ok(h.ground && gap(h, it.ends[which]) < 90, `${h.x - it.ends[0].x}`)
    assert.ok(Math.abs(it.s - it.ends[which].s) < 1)
  }
})

test('A game saved on the way opens beside a ride that is whole', () => {
  const world = beside('cart')
  const { h, w, run } = world
  take(world, 1)
  assert.ok(w.on(world.land, 'carted'))
  run('', 2)
  run('use', 1)
  run('left', 200)
  assert.ok(h.ride)
  const saved = JSON.parse(JSON.stringify(keep(w)))
  const g = newGame()
  g.started = true
  const next = lands().wake(g, saved)
  next.raise(bench)
  lands().visit(g, { land: 'rides', ...at(20, 55) })
  for (let i = 0; i < 60; i++) advance(g, {})
  const it = next.lands.get('rides').things.find((one) => one.name?.endsWith('cart'))
  assert.ok(!g.hero.ride && it.trip === null && it.s === 0)
  assert.ok(next.found.has('on:rides/carted'))
})

test('Reduced motion takes her everywhere as well', () => {
  for (const id of names) {
    const world = beside(id)
    world.g.world.reduced = true
    take(world, 1)
    assert.ok(!world.h.ride && gap(world.h, world.it.ends[1]) < 90, id)
  }
})

test('Two rides with the same keys are the same ride', () => {
  const [a, b] = [beside('boat'), beside('boat')].map((world) => {
    const { spent } = take(world, 1)
    return [spent, world.h.x, world.h.y].join()
  })
  assert.equal(a, b)
})

test('She never moves faster than the ride: nothing jumps through the world', () => {
  for (const id of names) {
    const { h, run } = beside(id)
    let [x, y] = [h.x, h.y]
    let most = 0
    run('use', 1)
    run('right', 2400, () => {
      most = Math.max(most, Math.hypot(h.x - x, h.y - y))
      ;[x, y] = [h.x, h.y]
      return !h.ride
    })
    // 120 steps a second: 9 pixels are more than a thousand a second.
    assert.ok(most < 9, `${id} ${most}`)
  }
})

test('A chain of pails carries her up without a button', () => {
  const { h, run, thing } = open(bench, { x: left + 110 * 16, y: top + 55 * 16 })
  run('', 30)
  const chain = thing('paddles')
  const start = h.y
  const side = chain.x + 24
  let best = h.y
  for (let i = 0; i < 40 && h.y > start - 260; i++) {
    const on = h.ground?.chain === chain
    const way = h.x < side - 5 ? 'right' : h.x > side + 5 ? 'left' : ''
    run(on ? way : way + '+jump', on ? 60 : 50)
    best = Math.min(best, h.y)
  }
  assert.ok(best < start - 200, String(start - best))
})

// ---- a land of its own for what the bench does not have ----

const hollow = 'Root Hollow'
const plain = (things, wide = 80) => ({
  id: 'yard',
  at: [36000, 6404],
  look: bench.look,
  rooms: [
    {
      at: [0, 0],
      map: [
        '#'.repeat(wide),
        ...Array(16).fill('#' + '.'.repeat(wide - 2) + '#'),
        ...Array(3).fill('#'.repeat(wide)),
      ].join('\n'),
      things,
    },
  ],
})
const spread = (things, cols) => {
  const land = plain(things)
  const rows = land.rooms[0].map.split('\n')
  const row = [...rows[16]]
  for (const [sign, col] of Object.entries(cols)) row[col] = sign
  rows[16] = row.join('')
  land.rooms[0].map = rows.join('\n')
  return land
}

test('It waits for its signal and says so', () => {
  const land = spread({ a: cart({ id: 'a', to: [30, 0], when: 'fixed' }) }, { a: 10 })
  const world = open(land, at(10, 16))
  const { h, w, run, thing } = world
  run('', 20)
  assert.equal(w.target(h).label, 'Stuck')
  run('use', 1)
  assert.ok(!h.ride)
  w.set(world.land, 'fixed', true)
  run('', 4)
  assert.notEqual(w.target(h).label, 'Stuck')
  take({ ...world, it: thing('a') }, 1)
  assert.ok(h.x > at(35, 0).x && !h.ride)
})

test('A crate on the floor of a ride goes along, and she has room beside it', () => {
  for (const make of [bucket, ropeway, cart]) {
    const land = spread({ a: make({ id: 'a', to: [30, 0] }), c: crate({ id: 'c' }) }, { a: 10, c: 12 })
    const world = open(land, at(10, 16))
    const { h, w, run, thing } = world
    run('', 10)
    const it = thing('a')
    const box = thing('c')
    box.x = it.x + 4
    box.y = it.y - it.art.deck.up - 1
    run('', 20)
    assert.ok(box.under === it, 'it lies on the floor of the ride')
    assert.ok(w.target(h).it !== box, 'what she has just loaded stays in')
    take({ ...world, it }, 1)
    run('', 20)
    assert.ok(!h.ride && Math.abs(box.x - it.x) < 24, `${box.x - it.x}`)
    assert.ok(Math.abs(it.s - it.line.length) < 1)
    run('left', 30)
    assert.ok(w.target(h).it === box, 'now it is there to be taken out')
    run('use', 1)
    run('', 40)
    assert.ok(w.carried === box)
  }
})

test('A crate stays in its seat where the way goes through rock, called or taken', () => {
  for (const id of ['bucket', 'cart']) {
    const world = beside(id)
    const { h, it, run, thing } = world
    const box = thing('crate')
    Object.assign(box, { x: it.x + 3, y: it.y - it.art.deck.up, under: it, vx: 0, vy: 0 })
    run('', 4)
    assert.ok(box.under === it)
    let slip = 0
    run('use', 1)
    run(keysTo(it, 1), 2400, () => {
      slip = Math.max(slip, Math.abs(box.x - it.x - 3), Math.abs(box.y - it.y + it.art.deck.up))
      return !h.ride
    })
    assert.ok(slip < 9, `${id} ${slip}`)
    run('', 10)
    assert.ok(box.under === it && it.s > 1, 'it lies there when they arrive')
    // Sent back without her.
    summon(it, 0)
    assert.ok(run('', 900, () => it.bound === null && it.s < 1))
    run('', 4)
    assert.ok(
      Math.abs(box.x - it.x) < 8 && Math.abs(box.y - it.y) < 20,
      `${id} ${box.x - it.x} ${box.y - it.y}`,
    )
  }
})

test('A ride that is even needs no pushing, and any other goes slower without a key', () => {
  const time = (options) => {
    const land = spread({ a: cart({ id: 'a', to: [30, 0], ...options }) }, { a: 14 })
    const world = open(land, at(14, 16))
    const { h, run } = world
    run('', 20)
    run('use', 1)
    let steps = 0
    run('', 3000, () => (steps++, !h.ride))
    return steps
  }
  const [lazy, even] = [time({}), time({ even: true })]
  assert.ok(even < lazy * 0.8, even + ' ' + lazy)
})

test('She gets in with a crate on her head and out with it again', () => {
  const land = spread({ a: cart({ id: 'a', to: [30, 0] }), c: crate({ id: 'c' }) }, { a: 14, c: 8 })
  const world = open(land, at(8, 16))
  const { h, w, run, thing } = world
  run('', 20)
  run('use', 1)
  run('', 40)
  assert.ok(w.load === thing('c') || w.carried === thing('c'), 'she never lifted it')
  run('right', 200, () => h.x > at(14, 0).x - 4)
  run('', 10)
  const { boarded } = take({ ...world, it: thing('a') }, 1)
  assert.ok(boarded && !h.ride)
  run('', 10)
  const box = thing('c')
  assert.ok(Math.abs(box.x - h.x) < 20 && box.y < h.y - 20, `${box.x - h.x} ${box.y - h.y}`)
})

test('A ride of ones own needs a drawing and nothing else', () => {
  const sled = ride({ w: 40, h: 20, word: 'Sled', stance: 'sit', paint() {} })
  const world = open(spread({ a: sled({ id: 'a', to: [20, 0] }) }, { a: 10 }), at(10, 16))
  world.run('', 10)
  assert.equal(world.w.target(world.h).label, 'Sled')
  take({ ...world, it: world.thing('a') }, 1)
  assert.ok(world.h.ground && world.h.x > at(28, 0).x)
})

test('One that only runs up waits at its halfway when called, then goes on, and home at last', () => {
  const post = ride({ w: 40, h: 20, oneway: true, lingers: 2, paint() {} })
  const world = open(
    spread({ a: post({ id: 'a', to: [20, 0], halfway: [10, 0] }) }, { a: 10 }),
    at(10, 16),
  )
  const { h, run } = world
  const it = world.thing('a')
  const [halt] = it.halts
  run('', 10)
  run('use', 1)
  assert.ok(run('', 1200, () => it.s > halt.s - 20))
  run('jump', 1)
  assert.ok(run('', 120, () => !h.ride))
  // It has gone on to its end without her and is called back from there.
  assert.ok(run('', 900, () => it.s > it.line.length - 1))
  run('use', 1)
  assert.ok(run('', 900, () => it.bound === null && Math.abs(it.s - halt.s) < 1))
  run('', 120)
  assert.ok(Math.abs(it.s - halt.s) < 1, 'it has left without her')
  run('use', 1)
  assert.ok(run('', 1200, () => !h.ride))
  assert.ok(gap(h, it.ends[1]) < 90, `${h.x - it.ends[1].x}`)
  assert.ok(run('', 900, () => it.s < 1))
})

test('One that is held stays at its first end until she has used it from there', () => {
  const sled = ride({ w: 40, h: 20, paint() {} })
  const held = () => spread({ a: sled({ id: 'a', to: [20, 0], held: 'used' }) }, { a: 10 })
  const far = open(held(), at(30, 16))
  const it = far.thing('a')
  far.run('', 10)
  assert.ok(far.w.target(far.h), 'the bell at the far end is there all the same')
  far.run('use', 1)
  far.run('', 400)
  assert.ok(it.s === 0 && it.parts.find((one) => one.which === 1).rung > 0, 'it came')
  Object.assign(far.h, { ...at(10, 16) })
  far.run('', 10)
  take({ ...far, it }, 1)
  assert.ok(far.w.on(far.land, 'used') && far.w.found.has('on:' + far.land.id + '/used'))
  // From now on it comes to both.
  far.run('', 60)
  summon(it, 0)
  assert.ok(far.run('', 900, () => it.bound === null && it.s < 1))
  far.run('use', 1)
  assert.ok(far.run('', 900, () => it.bound === null && it.s > it.line.length - 1))
})

test('A halfway that waits for a signal is not there before, and a ride can be told to stop at it', () => {
  const lift = ride({
    w: 40,
    h: 20,
    paint() {},
    aboard(it, w, h, input) {
      if (input.use) it.trip.stopAt = it.halts[0]
    },
  })
  const [x, y] = [at(20, 16).x, at(20, 16).y]
  const land = spread({ a: lift({ id: 'a', to: [20, 0], halfway: { x, y, when: 'dug' } }) }, { a: 10 })
  const world = open(land, at(20, 16))
  const { h, w, run, thing } = world
  const it = thing('a')
  run('', 10)
  assert.ok(!w.target(h), 'a bell for a place that is not there yet')
  w.set(world.land, 'dug', true)
  assert.ok(w.target(h))
  Object.assign(h, { ...at(10, 16) })
  run('', 10)
  run('use', 1)
  run('', 40)
  run('use', 1)
  assert.ok(run('right', 1200, () => !h.ride))
  assert.ok(gap(h, it.halts[0]) < 4, `${h.x - x}`)
})

test('Up held at a mouth of the old road rings once for the ride, and again after a pause', () => {
  const { w, run, thing } = open('road', { x: 484, y: 669 })
  const lift = thing('tub')
  let rings = 0
  const { call } = w
  w.call = (name, ...more) => {
    if (name === 'bell') rings++
    return call(name, ...more)
  }
  run('', 10)
  assert.equal(lift.s, 0, 'it is at the other end')
  run('up', 160)
  assert.equal(rings, 1)
  assert.ok(lift.s > 0, 'it comes')
  Object.assign(lift, { s: 0, bound: null })
  run('', 130)
  run('up', 1)
  assert.equal(rings, 2)
})

test('A ride that is for the old road is drawn after its doors', () => {
  const plain = ride({ w: 40, h: 20, paint() {} })({ to: [4, 0] })
  const before = ride({ w: 40, h: 20, atop: true, paint() {} })({ to: [4, 0] })
  assert.ok(plain.kind.paint && !plain.kind.atop)
  assert.ok(before.kind.atop && !before.kind.paint)
})

test('A boat follows its water and lies stuck without any', () => {
  const pool = {
    always: true,
    pool: (it) => it.full && { left: it.x - 200, right: it.x + 200, top: it.y - it.full, bottom: it.y },
  }
  const pond = { kind: pool, id: 'pond', w: 400, h: 60, full: 40 }
  const land = spread({ a: boat({ id: 'a', to: [30, 0] }), q: pond }, { a: 5, q: 20 })
  const world = open(land, at(5, 16))
  const { h, w, run, thing } = world
  run('', 60)
  const it = thing('a')
  const high = it.y
  thing('pond').full = 20
  run('', 240)
  assert.ok(Math.abs(it.y - high - 20) < 4, String(it.y - high))
  thing('pond').full = 0
  run('', 30)
  assert.equal(w.target(h).label, 'Stuck')
  thing('pond').full = 30
  run('', 120)
  take({ ...world, it }, 1)
  assert.ok(!h.ride && h.x > at(30, 0).x)
})

// ---- between an old trail and a land ----

// Right under Root Hollow, where no land lies: between the Burrows and the Waterworks.
const cellar = [-720, 644]
const below = () => {
  const rows = [
    '#'.repeat(40),
    ...Array(15).fill('#' + '.'.repeat(38) + '#'),
    ...Array(4).fill('#'.repeat(40)),
  ]
  const row = [...rows[15]]
  row[8] = 'a'
  rows[15] = row.join('')
  return {
    id: 'cellar',
    at: cellar,
    look: bench.look,
    rooms: [
      {
        at: [0, 0],
        map: rows.join('\n'),
        things: { a: bucket({ id: 'a', to: { trail: hollow, x: -900 } }) },
      },
    ],
  }
}

test('It ends on an old trail, and the old feet take over cleanly', () => {
  const world = open(below(), { x: cellar[0] + 8 * 16 + 8, y: cellar[1] + 15 * 16 })
  const { g, h, w, run, thing } = world
  run('', 20)
  const it = thing('a')
  take({ ...world, it }, 1, 'up')
  assert.ok(!h.ride && g.land === null && g.trail === hollow, `${g.land} ${g.trail}`)
  assert.ok(Math.abs(h.y - floorAt(h.x, hollow)) < 2, String(h.y - floorAt(h.x, hollow)))
  const x = h.x
  run('left', 60)
  assert.ok(h.x < x - 40 && Math.abs(h.y - floorAt(h.x, hollow)) < 2)
  run('right', 200, () => Math.abs(h.x - it.ends[1].x) < 4)
  run('jump', 1)
  let air = 0
  run('', 120, () => {
    air = Math.max(air, floorAt(h.x, hollow) - h.y)
    return false
  })
  assert.ok(air > 20, 'she still jumps as she always did there')
  // And down again from there, without ever leaving the world.
  assert.ok(w.target(h), 'nothing answers on the old trail')
  run('use', 1)
  run('', 2)
  assert.ok(h.ride && g.land === 'cellar')
  assert.ok(run('down', 2400, () => !h.ride))
  run('', 30)
  assert.ok(g.land === 'cellar' && h.ground && h.y > cellar[1] + 156, `${g.land} ${h.y}`)
})

test('The rope and the posts of a ride are there only while the page of the ride is', () => {
  const zip = bench.rooms[0].things[Object.keys(things).find((sign) => things[sign].id === 'zip')]
  const { w, land, run } = open(bench, at(2, 13))
  const it = w.add(land, { ...zip, id: 'paged', page: 'elsewhere', ...at(20, 13) })
  run('', 2)
  assert.ok(it.parts.length > 1)
  assert.deepEqual(
    [it, ...it.parts].map((one) => w.here(one)),
    Array(it.parts.length + 1).fill(false),
  )
  it.page = null
  assert.ok(it.parts.every((one) => w.here(one)))
})
