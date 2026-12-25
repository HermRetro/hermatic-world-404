import assert from 'node:assert/strict'
import test from 'node:test'
import { lane } from '../../helpers/lane.mjs'
import { open } from '../../helpers/land.mjs'
import { fits, loosen } from '../../../src/lands/kit/body.js'
import { at as square } from '../../../src/lands/kit/place.js'
import { cost } from '../../helpers/cost.mjs'
import { lands } from '../../../src/stream/rules.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { stone } from '../../../src/lands/kit/parts/loads/stone.js'
import { swing } from '../../../src/lands/kit/parts/movers/swing.js'
import { piece } from '../../../src/lands/kit/parts/pieces/index.js'
import { lever } from '../../../src/lands/kit/parts/switches/lever.js'
import { keyhole } from '../../../src/lands/kit/parts/instruments/index.js'
import { gust } from '../../../src/lands/kit/parts/currents/winds.js'
import body from '../benches/body.js'
import ground from '../benches/ground.js'

const left = ground.at[0]
const top = ground.at[1]
const at = (col, row) => ({ x: left + col * 16, y: top + row * 16 })
const place = (h) => [Math.floor((h.x - left) / 16), Math.round((h.y - top) / 16)]

test('She walks over rolling ground without leaving it', () => {
  const { h, run } = open(ground, at(5, 16))
  let air = 0
  run('', 4)
  run('right', 130, () => {
    if (!h.ground) air++
    return false
  })
  assert.equal(air, 0)
  assert.ok(h.x > at(16, 0).x)
})

test('A jump clears three squares and not four', () => {
  const { h, run } = open(ground, at(3, 16))
  const start = h.y
  let best = start
  run('jump', 100, () => {
    best = Math.min(best, h.y)
    return false
  })
  assert.ok(start - best > 48 && start - best < 64, String(start - best))
})

test('Three squares are a step for her and four are a wall, from wherever she jumps', () => {
  const load = { ...crate() }
  for (const carried of [null, load])
    for (const way of ['right', 'left'])
      for (const high of [3, 4]) {
        const beyond = (c) => (way === 'right' ? c >= 30 : c <= 30)
        const game = lane((c, r) => (r >= (beyond(c) ? 20 - high : 20) ? '=' : '.'), {
          col: way === 'right' ? 26 : 34,
          load: carried,
        })
        let over = 0
        for (let ticks = 0; ticks < 45; ticks++) {
          game.back()
          game.run(way, ticks)
          game.run(way + '+jump', 100)
          if (game.up() > high * 16 - 2) over++
        }
        assert.equal(over, high === 3 ? 45 : 0, [carried?.id, way, high].join(' '))
      }
})

test('A ladder carries her up onto its boards and down again', () => {
  const { h, run } = open(ground, at(58, 16))
  run('right', 60, () => h.x > at(60.4, 0).x)
  run('up', 200)
  assert.equal(h.ground.kind, 'boards')
  assert.deepEqual(place(h), [60, 10])
  run('', 4)
  run('down', 200)
  assert.equal(h.hold, null)
  assert.deepEqual(place(h), [60, 17])
})

test('Water holds her up and lets her out again', () => {
  const { h, run } = open(ground, at(42, 16))
  run('right', 60)
  assert.ok(h.swimming)
  run('', 200)
  assert.ok(Math.abs(h.y - top - 17 * 16 - 22) < 6, String(h.y - top - 17 * 16))
  run('right', 200, () => h.ground)
  run('right+jump', 100, () => h.ground)
  assert.ok(h.ground)
})

test('Out of the water she gets onto two squares above it and not onto three, whenever she jumps', () => {
  for (const [way, col] of [
    ['right', 26],
    ['left', 34],
  ])
    for (const high of [1, 2, 3]) {
      const bank = (c) => (way === 'right' ? c >= 30 : c <= 30)
      // Water from row 20 down, and a bank whose top stands so many squares above it.
      const game = lane((c, r) => (r >= 26 || (bank(c) && r >= 20 - high) ? '=' : r >= 20 ? '~' : '.'), {
        col,
        floor: 21,
      })
      let out = 0
      for (let ticks = 0; ticks < 45; ticks++) {
        game.back()
        game.run('', 90 + ticks)
        game.run(way, 90)
        assert.ok(game.h.swimming)
        game.run(way + '+jump', 100, () => game.h.ground)
        if (game.h.ground && game.up(20) >= high * 16) out++
      }
      assert.equal(out, high < 3 ? 45 : 0, way + ' ' + high)
    }
})

test('With her toes on the edge of a bank under water she gets out at whatever moment she jumps', () => {
  // One step under the surface, a wall of two behind it: there she is afloat in every second step only.
  const game = lane(
    (c, r) => (r >= 22 || (c >= 30 && r >= 20) || (c >= 31 && r >= 18) ? '#' : r >= 20 ? '~' : '.'),
    {
      col: 26,
      floor: 22,
    },
  )
  for (let ticks = 0; ticks < 12; ticks++) {
    game.back()
    game.run('', 60)
    game.run('right+jump', 44 + ticks)
    for (let n = 0; n < 3 && !(game.h.ground && game.up(20) >= 0); n++) {
      game.run('right', 9)
      game.run('right+jump', 60, () => game.h.ground && game.up(20) >= 0)
    }
    assert.ok(game.h.ground && game.up(20) >= 0, `after ${ticks} she is ${game.up(20)} above the water`)
  }
})

test('Thorns wind her back to where she stood', () => {
  const { h, run, events } = open(ground, at(64, 16))
  run('right', 60, () => events.includes('rewind'))
  run('', 160)
  assert.ok(events.includes('rewind'))
  assert.ok(h.ground)
  assert.ok(h.x < at(68, 0).x, String((h.x - left) / 16))
})

test('Sitting still makes the world forget her', () => {
  const { w, h, run } = open(ground, at(26, 16))
  run('down', 260)
  assert.equal(w.quiet, 1)
  assert.ok(h.low)
  run('', 60)
  assert.equal(w.quiet, 0)
  assert.equal(h.low, false)
})

const spot = (col, row) => ({ x: body.at[0] + col * 16, y: body.at[1] + row * 16 })

// The bench with her in the air at a place.
function drop(col, row) {
  const game = open(body, spot(col, 16))
  Object.assign(game.h, { ...spot(col, row), ground: null, vy: 0 })
  return game
}

// Plays on and tells how often she lost the floor and how far she was from it at most.
function follow(game, it, keys, ticks, until) {
  const { w, h, run } = game
  let [air, off] = [0, 0]
  run(keys, ticks, () => {
    if (h.ground !== it) air++
    else off = Math.max(off, Math.abs(h.y - it.kind.floor(it, Math.round(h.x), w)))
    return until?.()
  })
  return { air, off }
}

test('She walks out to the end of a bough while it bends under her', () => {
  const game = drop(4, 8)
  const { h, run, thing } = game
  const bough = thing('bough')
  run('', 60)
  assert.ok(h.ground === bough)
  const { air, off } = follow(game, bough, 'right', 300, () => h.x > spot(21.5, 0).x)
  assert.equal(air, 0)
  assert.ok(off <= 1, String(off))
  assert.ok(bough.sunk > 20, String(bough.sunk))
})

test('A bough at full bend springs back and takes her along, or lets her go where it is faster', () => {
  const game = drop(4, 8)
  const { h, run, thing } = game
  const bough = thing('bough')
  run('right', 300, () => h.x > spot(21, 0).x)
  bough.extra = 2
  run('', 120)
  assert.equal(bough.sunk, 96)
  assert.ok(h.ground === bough)
  bough.extra = 0
  let through = 0
  run('', 120, () => {
    const gap = bough.kind.floor(bough, Math.round(h.x)) - h.y
    if (gap < -1) through++
    return false
  })
  assert.equal(through, 0)
  assert.ok(h.ground === bough)
})

for (const [keys, id] of [
  ['right', 'level'],
  ['right+up', 'up'],
  ['right+down', 'down'],
]) {
  test('Where five strokes cross, ' + keys + ' takes her along ' + id, () => {
    const { h, run, thing } = drop(47.6, 10)
    h.ground = thing('level')
    run('', 20)
    assert.ok(h.ground === thing('level'), h.ground?.name)
    run('right', 60, () => h.x > spot(49.5, 0).x - 14)
    run(keys, 90, () => h.x > spot(49.5, 0).x + 30)
    assert.ok(h.ground === thing(id), h.ground?.name)
  })
}

test('Every stroke keeps her past the crossing when she only walks on', () => {
  for (const id of ['up', 'down', 'half', 'fall']) {
    const game = drop(43, 15)
    const { h, run, thing } = game
    const stroke = thing(id)
    const x = spot(49.5, 0).x - 30
    Object.assign(h, { x, y: Math.round(stroke.kind.floor(stroke, x)), ground: stroke, vy: 0 })
    run('', 3)
    assert.ok(h.ground === stroke, id + ' ' + h.ground?.name)
    const { air, off } = follow(game, stroke, 'right', 90, () => h.x > x + 60)
    assert.equal(air, 0, id)
    assert.ok(off <= 1, id + ' ' + off)
  }
})

test('A breathing belly carries her while she sits on it', () => {
  const game = drop(71.5, 11)
  const { h, run, thing } = game
  const belly = thing('belly')
  run('', 60)
  assert.ok(h.ground === belly)
  const { air, off } = follow(game, belly, 'down', 1100)
  assert.equal(air, 0)
  assert.ok(off <= 1, String(off))
  assert.ok(h.low && h.sit > 5)
})

test('A leaf turns over with her on its underside', () => {
  const { h, run, thing } = drop(90.5, 11)
  const leaf = thing('leaf')
  h.turned = true
  run('', 90)
  assert.ok(h.ground === leaf, String(h.y - leaf.y))
  run('right', 20)
  assert.ok(h.ground === leaf)
  leaf.going = true
  run('', 160)
  assert.equal(h.turned, false)
  assert.ok(h.ground === leaf)
  leaf.going = true
  run('', 160)
  assert.equal(h.turned, true)
  assert.ok(h.ground === leaf)
})

test('A tap of Down lets her fall through a belly', () => {
  const { h, run, thing } = drop(71.5, 11)
  const belly = thing('belly')
  run('', 60)
  run('down', 6)
  run('', 2)
  assert.ok(h.ground !== belly)
  run('', 60)
  assert.equal(h.ground.kind, 'ground')
})

test('Too steep a floor carries her down, and she cannot walk up it', () => {
  const { h, run } = drop(100.5, 8)
  run('', 60)
  assert.equal(h.sliding, true)
  const y = h.y
  run('', 90)
  assert.ok(h.y > y + 40, String(h.y - y))
  run('', 60)
  assert.equal(h.sliding, false)
  const low = h.y
  run('left', 160)
  assert.ok(h.y > low - 40, String(low - h.y))
})

test('Glass carries her off its slope without a key', () => {
  const { h, run } = drop(166, 6)
  run('', 40)
  let still = 0
  run('', 40, () => {
    if (!h.ground || !h.sliding) still++
    return false
  })
  assert.equal(still, 0)
  run('', 80)
  assert.ok(h.x > spot(175, 0).x, String((h.x - body.at[0]) / 16))
})

test('A stroke with a slip carries her while she holds Down', () => {
  const { h, run, thing } = drop(47, 10)
  const stroke = thing('up')
  Object.assign(h, { x: stroke.x + 30, ground: stroke })
  h.y = Math.round(stroke.kind.floor(stroke, h.x))
  run('', 20)
  assert.equal(h.sliding, false)
  const { x } = h
  run('down', 30)
  assert.equal(h.sliding, true)
  assert.ok(h.x < x - 20, String(h.x - x))
})

test('Boards: a tap lets her through, holding sits, a direction crawls, Down and Jump at once', () => {
  const fresh = () => {
    const game = drop(116, 11)
    game.run('', 30)
    assert.equal(game.h.ground.kind, 'boards')
    return game
  }
  let { h, run } = fresh()
  run('down', 10)
  assert.ok(h.ground)
  run('', 2)
  assert.equal(h.ground, null)
  ;({ h, run } = fresh())
  run('down', 60)
  assert.ok(h.ground && h.sit > 0.2)
  run('', 10)
  assert.ok(h.ground, 'stands up again on the boards')
  run('down', 4)
  run('down+right', 30)
  assert.ok(h.ground && h.low && h.vx > 0, 'crawls')
  run('', 4)
  assert.ok(h.ground)
  ;({ h, run } = fresh())
  run('down', 2)
  run('down+jump', 2)
  assert.equal(h.ground, null)
  assert.ok(h.vy > 0)
})

test('Let sit down by herself she stays until she moves her feet, and holds nothing for it', () => {
  const { h, run } = drop(116, 11)
  run('', 30)
  h.settled = true
  run('', 120)
  assert.ok(h.settled && h.ground && h.sit > 0.5)
  run('right', 20)
  assert.ok(!h.settled && !h.sit && h.vx > 0)
})

test('Two joined blocks are told once of a landing and once of a knock', () => {
  const { h, run, thing } = drop(125.5, 8)
  const block = thing('block')
  h.x = block.x
  run('', 60)
  assert.ok(h.ground === block)
  run('', 60)
  assert.equal(block.landings.length, 1)
  Object.assign(h, { x: block.x, y: spot(0, 15.5).y, ground: null, vy: -300 })
  run('jump', 40)
  assert.equal(block.knocks.length, 1)
  assert.ok(block.knocks[0] > 100)
})

test('Her feet are heard where a land listens, and not when she crawls', () => {
  const heard = []
  const { w, run } = drop(120, 16)
  const { call } = w
  w.call = (name, ...more) => (heard.push(name), call(name, ...more))
  run('', 60)
  assert.deepEqual(heard, [])
  run('right', 120)
  const steps = heard.filter((name) => name === 'step').length
  assert.ok(steps >= 3 && steps <= 5, String(steps))
  heard.length = 0
  run('down+left', 120)
  assert.deepEqual(heard, [])
  run('', 10)
  run('right+jump', 100)
  assert.equal(heard.filter((name) => name === 'land').length, 1)
})

test('A vine that begins to grow where she stands can be climbed, and takes her with it', () => {
  const { h, run, thing } = drop(131.5, 15)
  const vine = thing('vine')
  h.x = vine.x
  run('', 20)
  run('up', 10)
  assert.equal(h.hold ?? null, null)
  vine.grows = true
  run('', 100)
  run('up', 60)
  assert.equal(h.hold?.thing === vine, true)
  assert.ok(h.y < vine.y - 40)
  const { y } = h
  vine.walks = true
  const { x } = h
  run('', 120)
  assert.ok(Math.abs(h.x - x - 30) <= 2, String(h.x - x))
  assert.ok(Math.abs(h.y - y) <= 1)
  run('up', 200)
  assert.ok(h.y >= vine.y - vine.long - 2)
  run('right+jump', 5)
  assert.equal(h.hold, null)
})

test('A jump from below carries her up through a floor and onto it', () => {
  const { h, run } = drop(49.5, 13)
  h.vy = -300
  run('jump', 80, () => h.ground)
  assert.ok(h.ground?.kind.floor, h.ground?.name)
})

// The bench's right half with a load on her head, standing at a thing.
function loadedAt(id, more = 0, load = crate()) {
  const game = drop(110, 16)
  const { h, w, run, thing } = game
  const it = thing(id)
  const box = w.add(game.land, { ...load, x: h.x + 16, y: h.y })
  run('', 20)
  run('use', 2)
  assert.ok(w.carried === box)
  Object.assign(h, { x: it.x + more, dir: 1 })
  run('', 10)
  return { ...game, box, it }
}

test('A lever answers with a load on her head, and Down with E lays the load down', () => {
  const { w, land, run, box } = loadedAt('lever')
  assert.equal(w.target(w.hero).label, 'Pull')
  run('use', 4)
  assert.ok(w.carried === box)
  assert.equal(w.on(land, 'pulled'), true)
  run('down+use', 4)
  assert.equal(w.carried, null)
  assert.equal(w.on(land, 'pulled'), true)
})

test('A niche that takes the load comes before the lever beside it', () => {
  const { w, land, run, thing, box, it } = loadedAt('niche', -20)
  const lever = thing('lever')
  lever.homeX = lever.x = it.x - 20
  assert.ok(w.target(w.hero).it === it)
  run('use', 4)
  assert.ok(it.has === box)
  assert.equal(w.on(land, 'pulled'), false)
})

test('With a load on her head she lifts nothing more and takes no rope that needs both hands', () => {
  const { w, h, land, run, box } = loadedAt('crate', -14, stone())
  assert.equal(w.target(h)?.it.name, undefined)
  assert.equal(w.gear.tools.carry.lift(land.things.find((it) => it.name === 'other')), 'locked')
  w.add(land, { ...swing({ long: 60 }), x: h.x, y: h.y - 100 })
  run('', 4)
  assert.equal(w.target(h)?.it.name, undefined)
  assert.ok(w.carried === box)
})

test('A burning stick can be planted right beside a crate', () => {
  for (const gap of [14, 17, 20]) {
    const { w, h, land, run } = drop(110, 16)
    const box = w.add(land, { ...crate(), x: h.x + gap, y: spot(0, 16).y })
    run('', 20)
    w.gear.tools.stick.take(12)
    run('', 2)
    assert.equal(w.target(h).label, 'Lift')
    run('down+use', 1)
    assert.equal(w.gear.tools.stick.lit, false)
    assert.equal(w.carried, null)
    run('', 60)
    const flame = w.awake.find((it) => it.left > 0)
    assert.ok(flame.x + 2 <= box.x - box.w / 2, gap + ': ' + (box.x - flame.x))
    assert.ok(Math.abs(flame.y - box.y) <= 1)
  }
})

test('E at a lever never opens the handheld, however long it is held', () => {
  const { w, h, land, run, thing } = drop(134, 16)
  w.gear.give('handheld')
  h.x = thing('lever').x
  run('', 10)
  run('use', 90)
  assert.equal(w.on(land, 'pulled'), true)
  assert.ok(!h.looking)
  // Still held where nothing is in reach: she has to let go of it once.
  h.x -= 120
  for (let n = 0; n < 60; n++) run('', 0)
  assert.ok(!h.looking)
  run('', 2)
  run('use', 60)
  assert.equal(h.looking, true)
})

test('She weighs one, more with a load, and little under a canopy in moving air', () => {
  const { w, h, land, run } = drop(110, 16)
  run('', 10)
  assert.equal(h.weight(), 1)
  w.add(land, { ...stone(), x: h.x + 14, y: h.y })
  run('', 10)
  run('use', 4)
  assert.equal(h.weight(), 1 + w.carried.weight)
  w.carried.turned = true
  assert.equal(h.weight(), 0)
  w.carried.turned = false
  run('down+use', 4)
  run('', 10)
  w.gear.give('umbrella')
  run('up', 60)
  assert.equal(h.weight(), 1)
  w.add(land, { ...gust({ w: 300, h: 200, speed: 120 }), x: h.x, y: h.y })
  run('up', 200)
  assert.equal(h.weight(), 0.25)
  assert.deepEqual(Object.keys(h).includes('weight'), false)
})

test('A thing that hangs her from itself says how much of her it bears', () => {
  const { h, run } = drop(110, 14)
  run('', 2)
  h.hold = { kind: 'balloon', weight: 0, step: () => {} }
  assert.equal(h.weight(), 0)
})

test('She is wound back onto a stroke that promises to stay, and not onto a bough', () => {
  for (const [id, back] of [
    ['level', true],
    ['bough', false],
  ]) {
    const { w, h, run, thing } = drop(4, 15)
    const it = thing(id)
    run('', 60)
    Object.assign(h, { x: it.x - 20, y: it.kind.floor(it, it.x - 20) - 2, ground: null, vy: 0 })
    run('', 60)
    assert.ok(h.ground === it)
    run('right', 30)
    Object.assign(h, { x: h.x + 60, y: h.y - 60, ground: null })
    run('', 4)
    w.hurt(h)
    run('', 200)
    assert.equal(h.ground === it, back, id)
  }
})

test('What a land puts on her comes off at its border', () => {
  const { g, h, run } = drop(110, 16)
  h.wears = 'coat'
  h.holds = 'stick'
  run('right', 60)
  assert.equal(h.wears, 'coat')
  h.y = body.at[1] - 200
  run('', 1)
  assert.equal(g.land, null)
  assert.equal(h.wears, null)
  assert.equal(h.holds, null)
})

// A plain board that moves up or down by so much in every step.
const slab = (more) => ({
  kind: {
    floor: (it) => it.y,
    step: (it) => (it.y = Math.max(it.top, Math.min(it.end, it.y + it.pace))),
  },
  w: 64,
  h: 8,
  free: true,
  ...more,
})

test('She stays on a floor that sinks three pixels a step, and falls after one that sinks five', () => {
  for (const [pace, stays] of [
    [3, true],
    [5, false],
  ]) {
    const { w, h, land, run } = drop(110, 6)
    const it = w.add(land, slab({ x: h.x, y: h.y, top: 0, end: h.y + 120, pace: 0 }))
    run('', 10)
    assert.ok(h.ground === it)
    it.pace = pace
    let air = 0
    run('', 24, () => {
      if (h.ground !== it) air++
      return false
    })
    assert.equal(air === 0, stays, 'at ' + pace)
  }
})

test('A floor that rises into a roof goes on without her', () => {
  const { w, h, land, run } = drop(110, 6)
  const it = w.add(land, slab({ x: h.x, y: h.y, top: spot(0, 2).y + 10, end: h.y, pace: 0 }))
  run('', 10)
  it.pace = -3
  run('', 60)
  assert.ok(h.ground !== it)
  assert.ok(h.y - 34 >= spot(0, 2).y)
  run('', 200)
  assert.equal(h.ground.kind, 'ground')
})

test('A floor whose height is no number holds nobody, and her fall goes on to the ground', () => {
  for (const broken of [() => true, (x) => !Number.isInteger(x)]) {
    const { w, h, land, run } = drop(110, 6)
    const kind = { floor: (it, x) => (it.old && broken(x) ? NaN : it.y), floorAt: { slip: 60 } }
    const it = w.add(land, slab({ x: h.x, y: h.y, kind }))
    run('', 10)
    assert.ok(h.ground === it)
    it.old = true
    run('right', 60)
    run('left+down', 200)
    assert.ok(h.ground && h.ground !== it)
  }
})

test('Glass that turns coarse holds her', () => {
  const { h, land, run } = drop(166, 6)
  run('', 40)
  assert.ok(h.sliding)
  const { grip } = land.def
  land.def.grip = () => 1
  try {
    run('', 20)
    const { x } = h
    run('', 40)
    assert.equal(h.sliding, false)
    assert.equal(h.x, x)
  } finally {
    land.def.grip = grip
  }
})

test('Up a ladder under a low roof she comes out on her knees, and stands up where there is room', () => {
  const { h, run, x, y } = lane(
    (c, r) => {
      if (r === 14 && c === 20) return '$'
      if (r > 14 && r < 20 && c === 20) return '$'
      if (r === 14 && c > 10 && c < 30) return '-'
      if (r <= 11 && c > 14 && c < 26) return '='
      return r >= 20 ? '=' : '.'
    },
    { col: 20 },
  )
  run('up', 200)
  assert.deepEqual([h.hold, h.y, h.low], [null, y(14), true])
  run('down+right', 200)
  run('', 20)
  assert.ok(h.x > x(26) && h.y === y(14))
  assert.equal(h.low, false)
})

test('Wherever she takes hold of a rope, she hangs in its middle', () => {
  const rope = (c, r) => (r >= 20 ? '=' : c === 20 ? '|' : '.')
  // Rounded, her place lies in the square of the rope a little earlier than she does herself.
  for (const off of [-0.3, 1, 15.4]) {
    const { h, run, x } = lane(rope)
    h.x = x(20) + off
    run('up', 40)
    assert.deepEqual([h.hold?.kind, h.x], ['rope', x(20) + 8])
  }
})

test('Hanging on a rope she pulls what is in reach of her hands, but lifts and winds nothing', () => {
  const rope = (c, r) => (c === 20 && r > 5 && r < 20 ? '|' : r >= 20 ? '=' : '.')
  const { h, w, land, run } = lane(rope, {
    things: [square(20, 9, { ...lever({ id: 'bolt', sets: 'drawn' }), free: true })],
  })
  run('up', 120)
  assert.equal(h.hold?.kind, 'rope')
  run('', 200, () => !!w.target(h))
  run('up', 200, () => w.target(h)?.label === 'Pull')
  run('use')
  assert.deepEqual([w.on(land, 'drawn'), h.hold?.kind], [true, 'rope'])

  const none = lane(rope, {
    things: [
      square(20, 9, { ...keyhole({ id: 'key' }), free: true }),
      square(20, 13, { ...crate({ id: 'box' }), kind: { ...crate().kind, step: null }, free: true }),
    ],
  })
  for (let n = 0; n < 40; n++) {
    none.run('up', 5)
    if (none.h.hold) assert.equal(none.w.target(none.h), null)
  }
})

test('Set down where something solid stands, she finds a place beside it', () => {
  const { g, w, h, land, run, x, y } = lane((c, r) => (r >= 20 ? '=' : '.'), {
    things: [piece({ id: 'large', corner: [30, 12], map: Array(8).fill('='.repeat(20)) })],
  })
  lands().visit(g, { land: land.id, x: x(40), y: y(14) })
  run('')
  assert.equal(fits(w, h, Math.round(h.x), Math.round(h.y)), true)
  run('', 60)
  assert.equal(fits(w, h, Math.round(h.x), Math.round(h.y)), true)
})

test('Shut in where nothing is open far around, no step searches again and again', () => {
  const { w, h, run, x, y } = lane((c, r) => (r >= 20 ? '=' : '.'))
  // No place in the world is left for her.
  h.trail = []
  h.firm = null
  w.game.checkpoint = { x: x(40), y: y(35) }
  Object.assign(h, { x: x(40), y: y(35), ground: null })
  const once = cost(() => loosen(w, h), { rounds: 4, steps: 2 })
  const step = cost(() => {
    h.trail.length = 0
    run('')
  })
  assert.equal(w.rewinding, null)
  assert.ok(step < once / 3, step + ' ms a step, ' + once + ' ms a search')
})

test('A number that is none stops her instead of the game', () => {
  const { h, run, x } = lane((c, r) => (r >= 20 ? '=' : '.'))
  h.vy = NaN
  run('', 2)
  h.vx = NaN
  run('right', 30)
  assert.ok(h.x >= x(20) && Number.isFinite(h.y))
})

test('Shut in on all sides she looks for a gap only now and then, and is out soon after there is one', () => {
  let shut = true
  const { w, h, run } = lane((c, r) => (r >= 20 ? '=' : '.'), { col: 30 })
  run('', 10)
  const { filled } = w.plane
  let asked = 0
  w.plane.filled = (...where) => {
    asked++
    return shut || filled(...where)
  }
  try {
    run('', 1)
    const once = asked
    run('', 25)
    assert.ok(asked < once * 1.6, asked + ' against ' + once)
    shut = false
    run('', 40)
    assert.equal(h.ground.kind, 'ground')
  } finally {
    w.plane.filled = filled
  }
})

test('On her knees she does not get up a step of one square', () => {
  const { h, run, up } = lane((c, r) => (r >= 20 - (c > 24) ? '=' : '.'))
  run('down+right', 200)
  assert.ok(h.low && up() === 0)
  run('right+jump', 20)
  run('right', 90, () => !!h.ground)
  assert.equal(up(), 16, 'on her feet she jumps onto it')
})
