import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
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
  run('right+jump', 60, () => h.ground)
  assert.ok(h.ground)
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
  const { h, run } = drop(168, 7)
  run('', 40)
  assert.ok(h.ground && h.sliding)
  run('', 120)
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
