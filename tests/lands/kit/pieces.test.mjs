import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import bench from '../benches/pieces.js'
import { at } from '../../../src/lands/kit/place.js'
import { fits } from '../../../src/lands/kit/body.js'
import { boxFits } from '../../../src/lands/kit/boxes.js'
import { hand } from '../../../src/lands/kit/parts/loads/load.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { hands, mouthY } from '../../../src/lands/kit/gear/plugs.js'
import { goat } from '../../../src/lands/kit/parts/creatures/goat.js'
import { socket } from '../../../src/lands/kit/parts/sockets/socket.js'
import { swing } from '../../../src/lands/kit/parts/movers/swing.js'
import { seesaw } from '../../../src/lands/kit/parts/movers/seesaw.js'
import { lift } from '../../../src/lands/kit/parts/movers/lift.js'
import { exchange } from '../../../src/lands/kit/parts/sockets/exchange.js'
import { lever } from '../../../src/lands/kit/parts/switches/lever.js'
import { clipped } from '../../../src/lands/kit/parts/pieces/frame.js'
import { beginLights, emit } from '../../../src/lighting/lights.js'
import { piece } from '../../../src/lands/kit/parts/pieces/index.js'
import { square } from '../../../src/lands/kit/parts/squares/square.js'

const size = 16
const R = Math.round
/** Puts her down in a piece, on a square of its map. */
function board({ h }, it, col, row) {
  Object.assign(h, { x: it.x - it.w / 2 + col * size + 8, y: it.y - it.h + row * size, vx: 0, vy: 0 })
  h.ground = h.hold = null
}
const placeIn = (it, one) => [one.x - it.x, one.y - it.y].map((n) => Math.round(n * 100) / 100)
const squeezed = ({ w, h }) => !fits(w, h, Math.round(h.x), Math.round(h.y))
const crushed = ({ w }, it) =>
  !boxFits(w, it, it.x - it.w / 2, it.y - it.h, it.x + it.w / 2, it.y) ||
  w.plane.filled(Math.round(it.x), Math.round(it.y) - it.h, Math.round(it.y))

const hall = (col, row) => ({ x: bench.at[0] + col * size + 8, y: bench.at[1] + row * size })

/** An empty yard with walls around it, and in it whatever is wanted. */
function yard(things, spot = [4, 16], map, gear = []) {
  const land = {
    id: 'yard',
    at: [30000, 6404],
    look: bench.look,
    rooms: [
      {
        at: [0, 0],
        name: 'Yard',
        back: 'works',
        map:
          map ??
          [
            '#'.repeat(40),
            ...Array(15).fill('#' + '.'.repeat(38) + '#'),
            ...Array(4).fill('='.repeat(40)),
          ].join('\n'),
      },
    ],
    things: [things].flat(3),
  }
  const game = open(land, { x: 30000 + spot[0] * size + 8, y: 6404 + spot[1] * size, gear })
  /** Moves a piece by so much a step, until it does not get on. */
  game.shove = (it, dx, dy, steps, keys = '') => {
    let went = 0
    for (let n = 0; n < steps; n++) {
      if (it.go(it.x + dx, it.y + dy)) went++
      game.run(keys, 1)
      assert.ok(!squeezed(game), 'she is never squeezed')
    }
    return went
  }
  return game
}
const box = (col, row) => crate({ id: 'crate', x: 30000 + col * size + 8, y: 6404 + (row + 1) * size })
const slab = (more) => piece({ id: 'slab', map: ['======', '======'], corner: [10, 14], ...more })
const cabin = ['========', '=......=', '........', '........', '........', '========']

// ---- Two storeys on one clock

function tower(col, row, name = 'belfry') {
  const game = open(bench, hall(10, 12))
  game.land.state.speed = 0
  board(game, game.thing(name), col, row)
  game.run('', 20)
  return game
}

for (const [name, spot] of Object.entries({ belfry: [16, 11], supper: [12, 9] }))
  test(`The tower falls and rises again with her in the ${name}, and nothing in it moves by itself`, () => {
    const game = tower(...spot, name)
    const { h, land, run, thing } = game
    const crateAt = placeIn(thing('belfry'), thing('crate'))
    const hers = placeIn(thing(name), h)
    for (const go of [1, -1, 4, -8, 2, -2]) {
      land.state.go = go
      run('', (12 * 120) / Math.abs(go) + 4, () => {
        assert.ok(!squeezed(game) && !crushed(game, thing('crate')), 'at ' + land.state.t)
        return false
      })
      assert.equal(land.state.t, go > 0 ? 12 : 0, 'the clock never had to stop')
      assert.deepEqual(placeIn(thing(name), h), hers)
      assert.deepEqual(placeIn(thing('belfry'), thing('crate')), crateAt)
    }
  })

test('She walks, jumps and climbs about in a storey while it moves', () => {
  const game = tower(16, 11)
  const { h, land, run, thing } = game
  const belfry = thing('belfry')
  const inside = () =>
    Math.abs(h.x - belfry.x) < belfry.w / 2 && h.y <= belfry.y && h.y > belfry.y - belfry.h
  land.state.go = 1
  for (const keys of ['left', 'jump', 'right+jump', '', 'left+jump', 'right', 'jump']) {
    run(keys, 90, () => {
      assert.ok(!squeezed(game) && inside(), keys + ' at ' + land.state.t)
      return false
    })
  }
  run('', 60)
  assert.ok(h.ground === belfry)
})

test('Where she would be squeezed the clock stops, says so, and runs on when she has gone', () => {
  const game = tower(12, 0, 'supper')
  const { w, h, land, run, thing } = game
  land.state.go = 1
  run('', 1500, () => {
    assert.ok(!squeezed(game))
    return false
  })
  assert.ok(land.state.t > 2 && land.state.t < 4, 'the belfry comes down on her: ' + land.state.t)
  assert.ok(w.stuck.it === thing('belfry') && w.stuck.by === h)
  assert.ok(thing('belfry').stuck)
  land.state.go = -1
  run('', 500)
  assert.equal(land.state.t, 0, 'backwards is always free')
  assert.ok(!thing('belfry').stuck)
})

// ---- The ring

const ringAt = (col, row) => {
  const game = open(bench, hall(col, row))
  return {
    ...game,
    near: () => game.land.state.ring.filter((it) => game.w.boxes.some((b) => b.thing === it)),
  }
}

test('She walks through the ring from one carriage to the next, on and on', () => {
  const game = ringAt(30, 50)
  const { h, run, near } = game
  const first = near().find((it) => Math.abs(it.x - h.x) < 160)
  board(game, first, 9, 7)
  run('', 30)
  assert.ok(h.ground === first)
  const x = h.x
  run('', 60)
  assert.ok(Math.abs(x - h.x - 60) < 3, 'it carries her: 120 pixels a second')
  const seen = new Set()
  run('right', 900, () => {
    assert.ok(!squeezed(game))
    if (h.ground?.name.startsWith('carriage')) seen.add(h.ground)
    return false
  })
  assert.ok(seen.size >= 3, 'she came through ' + seen.size)
  assert.ok(near().length <= 5)
})

test('On top of the ring she is carried too, and the wall at its end takes her off', () => {
  const game = ringAt(30, 45)
  const { h, run, land } = game
  board(
    game,
    land.state.ring.find((it) => Math.abs(it.x - h.x) < 160),
    9,
    0,
  )
  run('', 30)
  assert.ok(land.state.ring.includes(h.ground))
  run('', 1500, () => {
    assert.ok(!squeezed(game))
    return false
  })
  assert.ok(h.x < hall(79, 0).x, 'she is still in the hall')
})

test('A lap of the ring brings every carriage and its crate back to where they were', () => {
  const game = ringAt(4, 57)
  const { land, run, thing } = game
  const [carriage, load] = [thing('carriage-0'), thing('box-0')]
  const before = placeIn(carriage, load)
  land.state.speed = 8
  run('', 1040 + 40)
  assert.ok(Math.abs(land.state.round - 72) < 0.1)
  land.state.speed = 0
  run('', 30)
  assert.deepEqual(placeIn(carriage, load), before)
})

// ---- The hill in the frame

test('A slab rides on a hillside, and the hillside carries both of them', () => {
  const game = open(bench, hall(18, 70))
  const { w, h, run, thing } = game
  const [hill, slab] = [thing('hill'), thing('slab')]
  board(game, slab, 2, 0)
  run('', 30)
  assert.ok(h.ground === slab)
  const [x, y] = [slab.x, slab.y]
  for (let n = 0; n < 60; n++) {
    hill.go(hill.x, hill.y - 1)
    run('', 1)
    assert.ok(!squeezed(game))
  }
  assert.ok(h.ground === slab, 'she stands on it still')
  assert.equal(Math.round(y - slab.y), 60, 'the slab went up with the hill')
  assert.notEqual(slab.x, x, 'and went its own way on it meanwhile')
  const [left, top, right, bottom] = hill.frame
  for (const b of w.boxes)
    if (b.thing === hill)
      assert.ok(b.left >= left && b.right <= right && b.top >= top && b.bottom <= bottom)
})

// ---- What stands in the way

test('A piece that stops stands still before her, before a crate and before rock', () => {
  const game = yard([slab(), box(25, 15)])
  const { h, w, thing, shove } = game
  const it = thing('slab')
  const load = thing('crate')
  shove(it, 1, 0, 300)
  assert.equal(it.x + it.w / 2, load.x - load.w / 2)
  assert.ok(w.stuck.by === load)
  shove(it, -1, 0, 300)
  assert.ok(it.x - it.w / 2 <= h.x + 9 && it.x - it.w / 2 >= h.x + 5, 'it stands beside her')
  assert.ok(w.stuck.by === h)
})

test('A piece that pushes shoves her and a crate along, and stops when they stand at the wall', () => {
  const game = yard([slab({ blocked: 'push' }), box(20, 15)], [25, 16])
  const { h, thing, shove } = game
  const [it, load] = [thing('slab'), thing('crate')]
  shove(it, 2, 0, 400)
  const wall = 30000 + 39 * size
  assert.ok(wall - Math.max(load.x + load.w / 2, h.x + 6) < 3)
  assert.ok(it.x + it.w / 2 < Math.min(h.x, load.x))
  assert.ok(!crushed(game, load))
})

test('A floor that rises lifts her and a crate, and stops when she touches the roof', () => {
  const game = yard([slab({ corner: [10, 14] }), box(12, 13)], [14, 14])
  const { h, thing, shove, run } = game
  const it = thing('slab')
  board(game, it, 4, 0)
  run('', 20)
  assert.ok(h.ground === it && thing('crate').under === it)
  shove(it, 0, -3, 200)
  assert.equal(h.y, it.y - it.h)
  assert.equal(thing('crate').y, it.y - it.h)
  assert.ok(h.y - 34 - (6404 + size) < 3, 'as near as it gets')
  shove(it, 0, 3, 200)
  assert.equal(it.y, 6404 + 16 * size, 'and down again until it lies on the ground')
  assert.ok(h.ground === it)
})

test('What comes down on her stops, and what comes up under her takes her along', () => {
  const game = yard([slab({ corner: [10, 4] })], [13, 16])
  const { h, w, thing, shove } = game
  const it = thing('slab')
  shove(it, 0, 2, 200)
  assert.ok(w.stuck.by === h)
  assert.ok(Math.abs(it.y - (h.y - 34)) <= 2)
})

test('A room carries her in the air, on its rope and on her cable', () => {
  const room = piece({
    id: 'room',
    map: ['========', '=.|....=', '..|.....', '..|.....', '........', '========'],
    corner: [10, 8],
  })
  const game = yard([room], [14, 13])
  const { h, thing, shove, run } = game
  const it = thing('room')
  board(game, it, 5, 5)
  run('', 10)
  run('jump', 3)
  let away = h.x - it.x
  shove(it, 2, 0, 20, 'jump')
  assert.ok(!h.ground && Math.abs(h.x - it.x - away) < 1, 'in the air')
  run('', 60)
  // A rope that hangs in it is no rope of the plane.
  board(game, it, 2, 4)
  h.x = it.x - it.w / 2 + 2 * size + 8
  h.hold = { kind: 'rope', travel: 0 }
  away = h.x - it.x
  const before = [h.x, h.y]
  assert.ok(it.go(it.x + 20, it.y - 10))
  assert.deepEqual([h.x, h.y], [before[0] + 20, before[1] - 10])
})

test('On the rope of a moving room she is taken along once, and climbs on meanwhile', () => {
  const room = piece({
    id: 'room',
    map: ['========', '=.|....=', ...Array(6).fill('..|.....'), '........', '========'],
    corner: [10, 5],
  })
  const game = yard([room], [14, 13])
  const { h, thing, shove, run } = game
  const it = thing('room')
  board(game, it, 2, 8)
  run('', 10)
  assert.ok(
    run('up', 60, () => h.hold?.thing),
    'she takes hold of it',
  )
  run('up', 20)
  run('', 10)
  const hers = placeIn(it, h)
  assert.equal(shove(it, 2, -1, 60), 60)
  assert.ok(h.hold?.thing)
  assert.deepEqual(placeIn(it, h), hers)
  const [, up] = placeIn(it, h)
  assert.equal(shove(it, -2, 1, 30, 'up'), 30)
  assert.ok(h.hold?.thing && placeIn(it, h)[1] < up - 30, 'and higher up in it')
})

// ---- Asking before moving

test('w.could answers for one, for several alike and for several that differ, and moves nothing', () => {
  const game = yard([
    slab(),
    slab({ id: 'other', corner: [16, 14] }),
    slab({ id: 'far', corner: [30, 14] }),
  ])
  const { w, thing, run } = game
  run('', 1)
  const [a, b, c] = ['slab', 'other', 'far'].map(thing)
  const before = [a, b, c].map((it) => [it.x, it.y])
  assert.equal(w.could(a, 1, 0), false, 'its neighbour is in the way')
  assert.ok(w.stuck.it === a && w.stuck.by === b)
  assert.equal(w.could([a, b], 1, 0), true, 'together they go')
  assert.equal(w.could([a, b], 8 * size + 1, 0), false, 'up to the third')
  assert.equal(
    w.could([
      [a, -8, 0],
      [b, 8, 0],
    ]),
    true,
  )
  assert.equal(
    w.could([
      [a, 8, 0],
      [b, -8, 0],
    ]),
    false,
  )
  assert.equal(w.could(c, 0, 1), false, 'the ground')
  assert.equal(w.could(c, 0, -8), true)
  assert.deepEqual(
    [a, b, c].map((it) => [it.x, it.y]),
    before,
  )
  assert.equal(
    w.glide([
      [a, a.x + 4, a.y],
      [b, b.x + 5, b.y],
    ]),
    true,
  )
  assert.equal(
    w.glide([
      [a, a.x + 4, a.y],
      [c, c.x, c.y + 4],
    ]),
    false,
  )
  assert.equal(a.x, before[0][0] + 4, 'all or nothing')
})

// ---- What is built into it

test('Things in a room work while it moves, and rooms may lie in rooms', () => {
  const inner = piece({ id: 'inner', map: ['===='] })
  const outer = piece({
    id: 'outer',
    corner: [10, 10],
    map: [
      '========',
      '=......=',
      '........',
      '........',
      '..v.....',
      '====....',
      '....i...',
      '========',
    ],
    things: { v: lever({ id: 'lever', sets: 'on' }), i: inner },
  })
  const { w, land, thing } = yard([outer])
  const [a, b, v] = ['outer', 'inner', 'lever'].map(thing)
  const gap = placeIn(a, b)
  assert.ok(w.glide(a, a.x + 30, a.y - 20))
  assert.deepEqual(placeIn(a, b), gap)
  assert.equal(b.homeX, b.x)
  assert.equal(v.y, v.homeY)
  assert.ok(land.things.includes(v))
})

test('What is not there yet, and a square still held in its place, does not hold up a piece', () => {
  const box = piece({ id: 'box', corner: [8, 12], map: Array(3).fill('====') })
  const held = square({
    id: 'held',
    from: 'brick',
    place: (w, it) => [it.box.x, it.box.y - 16],
  })
  for (const one of [held, { ...crate({ id: 'later' }), when: 'later', square: [10, 13] }]) {
    const game = yard([box, { ...one, square: [10, 13] }])
    const it = game.thing('box')
    game.thing(one.id).box = it
    game.run('', 4)
    assert.equal(game.shove(it, 1, 0, 40), 40, one.id)
  }
})

test('Behind a window a crate goes out of sight with its piece and comes back with it', () => {
  const hill = piece({
    id: 'hill',
    corner: [8, 1],
    window: [8, 1, 4, 15],
    map: ['.c..', '====', ...Array(20).fill('====')],
    things: { c: crate({ id: 'crate' }) },
  })
  const game = yard([hill], [14, 16])
  const [it, box] = [game.thing('hill'), game.thing('crate')]
  game.run('', 4)
  const before = placeIn(it, box)
  assert.equal(game.shove(it, 0, -1, 60), 60)
  assert.ok(box.y - box.h < 6404 + size, 'the crate is behind the rock over the window')
  assert.equal(game.shove(it, 0, 1, 60), 60)
  assert.deepEqual(placeIn(it, box), before)
})

test('What was left in a piece comes along while it sleeps', () => {
  const game = yard([piece({ id: 'room', map: cabin, corner: [10, 9] }), box(13, 13)])
  const { w, run, thing } = game
  const [it, load] = [thing('room'), thing('crate')]
  run('', 30)
  assert.ok(load.under === it)
  it.go(it.x + 8, it.y)
  const gap = placeIn(it, load)
  w.awake.splice(w.awake.indexOf(load), 1)
  it.go(it.x + 40, it.y - 20)
  assert.deepEqual(placeIn(it, load), gap)
})

test('A loaded game puts a piece and what belongs into it back to where they began', () => {
  const room = piece({
    id: 'room',
    map: cabin.with(4, '...c....'),
    corner: [10, 9],
    things: { c: crate({ id: 'crate' }) },
  })
  const { w, run, thing } = yard([room])
  const [it, load] = [thing('room'), thing('crate')]
  run('', 30)
  const before = [it.x, it.y, load.x, load.y]
  it.go(it.x + 40, it.y - 20)
  run('', 30)
  assert.equal(load.x, before[2] + 40)
  w.restore([], {})
  run('', 30)
  assert.deepEqual([it.x, it.y, load.x, load.y], before)
})

test('She hangs by her cable from a ring in a piece, and it carries her', () => {
  const beam = piece({
    id: 'beam',
    map: ['======', '..o...'],
    corner: [10, 2],
    things: { o: socket({ id: 'hook', ring: true, hang: true }) },
  })
  const game = yard([beam], [12, 16], undefined, ['cable'])
  const { h, run, thing } = game
  const [it, hook] = [thing('beam'), thing('hook')]
  Object.assign(h, { x: hook.x, y: mouthY(hook) + hands + 90, ground: null })
  run('use')
  assert.equal(h.hold?.kind, 'cable')
  run('', 200)
  const away = h.x - it.x
  game.shove(it, 1, 0, 100)
  assert.equal(h.hold?.kind, 'cable')
  assert.ok(Math.abs(h.x - it.x - away) < 30, 'she swings along: ' + (h.x - it.x - away))
})

test('Animals ride along', () => {
  const game = yard([
    slab({ corner: [10, 12] }),
    goat({ id: 'goat', x: 30000 + 13 * size, y: 6404 + 12 * size }),
  ])
  const { run, thing } = game
  const [it, animal] = [thing('slab'), thing('goat')]
  run('', 60)
  assert.ok(animal.under === it)
  for (let n = 0; n < 150; n++) {
    it.go(it.x + 1, it.y - 0.5)
    run('', 1)
    assert.ok(Math.abs(animal.y - (it.y - it.h)) < 14)
  }
  assert.ok(Math.abs(animal.x - it.x) < it.w / 2 + 8)
})

test('Two pieces that close on a crate both stop, and neither goes on alone', () => {
  const game = yard([slab({ corner: [10, 4] }), slab({ id: 'low', corner: [10, 10] }), box(13, 9)])
  const { w, run, thing } = game
  const [high, low, load] = [thing('slab'), thing('low'), thing('crate')]
  run('', 10)
  assert.ok(load.under === low)
  let went = 0
  for (let n = 0; n < 60; n++) {
    if (
      w.glide([
        [high, high.x, high.y + 1],
        [low, low.x + 1, low.y - 1],
      ])
    )
      went++
    run('', 1)
    assert.ok(!crushed(game, load))
  }
  // Four squares between them, one of which the crate takes.
  assert.equal(went, 24)
  assert.equal(low.x - high.x, went)
  assert.ok(w.stuck.by === load)
  assert.ok(load.under === low)
})

test('Leaping off a piece she takes its speed along', () => {
  const far = (speed) => {
    const game = yard([slab({ corner: [4, 10] })])
    const { h, run, thing } = game
    const it = thing('slab')
    board(game, it, 3, 0)
    run('', 10)
    const go = (keys, steps) => {
      for (let n = 0; n < steps; n++) {
        it.go(it.x + speed, it.y)
        run(keys, 1)
      }
    }
    go('', 20)
    go('right', 1)
    const x = h.x
    go('right+jump', 30)
    return h.x - x
  }
  assert.ok(far(1) - far(0) > 15, far(1) + ' and ' + far(0))
})

test('A rope to swing on hangs from the ceiling of a moving room, not from the rock above', () => {
  const room = piece({
    id: 'room',
    corner: [8, 6],
    map: ['============', '=....r.....=', ...Array(6).fill('............'), '============'],
    things: { r: swing({ id: 'rope', long: 3 }) },
  })
  const game = yard([room], [14, 14])
  const { h, run, thing } = game
  const [it, rope] = [thing('room'), thing('rope')]
  assert.equal(rope.rise, 0)
  Object.assign(h, { x: rope.x, y: rope.y + 30, vx: 0, vy: 0, ground: null })
  run('use')
  assert.equal(h.hold?.kind, 'swing')
  const gap = rope.homeY - it.y
  for (let n = 0; n < 60; n++) {
    it.go(it.x + 1, it.y - 1)
    run('', 1)
    assert.ok(!squeezed(game))
  }
  assert.equal(rope.homeY - it.y, gap)
  assert.equal(h.hold?.kind, 'swing')
  assert.ok(Math.abs(h.x - it.x) < 80)
})

test('The front of a piece opens while she is inside', () => {
  const { run, thing, h } = tower(16, 11)
  run('', 20)
  assert.equal(thing('belfry').open, 1)
  Object.assign(h, hall(60, 36), { ground: null })
  run('', 60)
  assert.equal(thing('belfry').open, 0)
})

test('What consists of several things is on one page and on one side of the handheld altogether', () => {
  const only = { era: 'then', page: 'night' }
  const lists = [
    slab({ map: ['=a|', '==='], things: { a: lever({ sets: 'a' }) }, ...only }),
    lift({ path: [[0, -4]], ...only }),
    exchange({ lines: [{ label: 'sun' }, { label: 'moon' }], ...only }),
  ]
  for (const list of lists) {
    assert.ok(list.length > 1)
    assert.ok(list.every(({ era, page }) => era === 'then' && page === 'night'))
  }
})

// ---- However it is set down

const rows = ['...|', '.c.|', '====']
const full = (more) => piece({ id: 'slab', map: rows, things: { c: crate({ id: 'crate' }) }, ...more })
/** Where the crate and the rope of the piece are, counted from the piece. */
const inside = ({ land, thing }) => {
  const it = thing('slab')
  return [thing('crate'), land.things.find((one) => one.kind.rope)].map((one) => placeIn(it, one).join())
}

test('What stands in a piece stands there whether it is set down by square, by corner or in a piece', () => {
  const byCorner = yard(full({ corner: [10, 13] }))
  const wanted = inside(byCorner)
  assert.equal(wanted.join(' '), '-8,-16 24,-16')
  const bySquare = yard(at(11, 15, full()))
  assert.equal(inside(bySquare).join(), wanted.join())
  assert.equal(bySquare.thing('slab').x, byCorner.thing('slab').x)
  const nested = piece({ id: 'outer', corner: [8, 6], map: ['..P...', '======'], things: { P: full() } })
  const game = yard(nested)
  assert.equal(inside(game).join(), wanted.join())
  const [outer, slab] = [game.thing('outer'), game.thing('slab')]
  const before = placeIn(outer, slab)
  game.run('', 5)
  for (let n = 0; n < 40; n++) {
    outer.go(outer.x + 1, outer.y + 0.5)
    game.run('')
  }
  assert.equal(placeIn(outer, slab).join(), before.join())
  assert.equal(inside(game).join(), wanted.join(), 'and all of it goes along')
})

test('A piece with things in it needs no room at the upper left corner of its land', () => {
  const map = ['#'.repeat(40), ...Array(18).fill('#' + '.'.repeat(38) + '#'), '#'.repeat(40)].join('\n')
  const things = full({ corner: [50, 13] })
  const land = { id: 'far', at: [30000, 6404], look: bench.look, rooms: [{ at: [1, 0], map }], things }
  const game = open(land, { x: 30000 + 45 * size, y: 6404 + 19 * size })
  assert.equal(inside(game).join(' '), '-8,-16 24,-16')
})

test('The boards of a seesaw go where the piece goes that it is built into', () => {
  const map = ['..........', '..........', '....s.....', '==========']
  const game = yard(piece({ id: 'slab', corner: [8, 6], map, things: { s: seesaw({ id: 'plank' }) } }))
  const { w, h, run, thing } = game
  const [slab, plank] = [thing('slab'), thing('plank')]
  const board = () => {
    const [{ left, top }] = w.boxesOf(plank)
    return [left - slab.x, top - slab.y].map(R).join()
  }
  const before = board()
  game.shove(slab, 1, 0.5, 100)
  assert.equal(board(), before)
  Object.assign(h, { x: plank.x - 40, y: plank.y - 40, vx: 0, vy: 0, ground: null })
  run('', 40)
  assert.ok(h.ground === plank, 'and carry her there')
})

test('A load that falls upwards rests under a piece, goes along with it, and she turned over beside it', () => {
  const slab = piece({ id: 'slab', map: '======', corner: [10, 8] })
  const game = yard([slab, at(13, 9, crate({ id: 'crate', turned: true, returns: false }))])
  const { h, w, run, thing } = game
  const [it, load] = [thing('slab'), thing('crate')]
  Object.assign(h, { x: it.x - 24, y: it.y + 40, vx: 0, vy: 0, ground: null })
  w.turn(h, true)
  run('', 60)
  assert.equal(load.under, it)
  assert.equal(h.ground, it)
  const [box, her] = [placeIn(it, load), placeIn(it, h)]
  for (const [dx, dy] of [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ])
    // prettier-ignore
    for (let n = 0; n < 40; n++) {
      it.go(it.x + dx, it.y + dy)
      run('')
    }
  assert.equal(placeIn(it, load).join(), box.join())
  assert.equal(placeIn(it, h).join(), her.join())
  assert.ok(!squeezed(game) && !crushed(game, load))
})

test('What stands in the map of a piece stands there too when the piece is set down by square', () => {
  const deck = {
    map: ['......', '.l....', '======'],
    things: { l: { ...lever({ sets: 'a' }), id: 'lever' } },
  }
  const set = yard([at(20, 15, piece({ id: 'deck', ...deck }))])
  const lettered = yard([piece({ id: 'deck', ...deck, corner: [17, 13] })])
  const spots = [set, lettered].map(({ thing }) => placeIn(thing('deck'), thing('lever')))
  assert.deepEqual(spots, [
    [-24, -16],
    [-24, -16],
  ])
  const deckAt = set.thing('deck')
  assert.ok(set.shove(deckAt, 0, -1, 20) > 10)
  assert.deepEqual(placeIn(deckAt, set.thing('lever')), [-24, -16])
})

test('A lamp behind a window shines only as long as it can be seen in it', () => {
  const lights = []
  const ctx = {
    canvas: { width: 400, height: 400 },
    getTransform: () => ({ e: -1000, f: -500 }),
    ...Object.fromEntries(
      ['save', 'restore', 'beginPath', 'rect', 'clip'].map((name) => [name, () => {}]),
    ),
  }
  beginLights(ctx, lights)
  emit(ctx, 1010, 510, 30)
  clipped({ ctx }, [1100, 600, 1200, 700], () => {
    emit(ctx, 1150, 650, 30)
    emit(ctx, 1150, 720, 30)
    emit(ctx, 1090, 650, 30)
  })
  assert.deepEqual(
    lights.map(({ x, y }) => [x, y]),
    [
      [10, 10],
      [150, 150],
    ],
  )
})
