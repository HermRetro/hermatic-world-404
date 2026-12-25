import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import { fits } from '../../../src/lands/kit/body.js'
import { hands, longest, shortest, mouthX, mouthY } from '../../../src/lands/kit/gear/plugs.js'
import { socket } from '../../../src/lands/kit/parts/sockets/socket.js'
import { ring } from '../../../src/lands/kit/parts/sockets/ring.js'
import { fed } from '../../../src/lands/kit/parts/sockets/fed.js'
import { exchange } from '../../../src/lands/kit/parts/sockets/exchange.js'
import { gust, thermal } from '../../../src/lands/kit/parts/currents/winds.js'
import { washing } from '../../../src/lands/kit/parts/currents/washing.js'
import bench from '../benches/cable.js'

const [left, top] = [32000, 6404]
const at = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })

// A bare hall. `things` stand on the top line of a square, `blocks` are `[col, row, wide, tall, sign]`.
function hall(things, blocks = [], { cols = 80, rows = 40 } = {}) {
  const grid = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => (r && c && r < rows - 2 && c < cols - 1 ? '.' : '=')),
  )
  for (const [col, row, wide, tall, sign = '='] of blocks)
    for (let r = row; r < row + tall; r++) grid[r].fill(sign, col, col + wide)
  const map = grid.map((row) => row.join('')).join('\n')
  const placed = things.flatMap(([col, row, spec]) =>
    [spec].flat().map((one) => ({ ...one, ...at(col, row) })),
  )
  return { id: 'hall', at: [left, top], look: {}, rooms: [{ at: [0, 0], map }], things: placed }
}
const enter = (def, col, row, more) =>
  open(def, { ...at(col, row), gear: ['cable', 'umbrella'], ...more })
const floor = 38
const wireIn = (w) => [...w.found].filter((one) => one.startsWith('cable:'))

// She hangs still under a ring in the roof, on a cable of this length.
function hanging(long, blocks = [], ringSpec = ring({ id: 'ring' }), more = {}) {
  const game = enter(hall([[40, 1, ringSpec]], blocks, more), 40, floor)
  const { h, run, thing } = game
  const it = thing('ring')
  Object.assign(h, { x: it.x, y: mouthY(it) + hands + 90, ground: null })
  run('use')
  assert.equal(h.hold?.kind, 'cable')
  run(long > 90 ? 'down' : 'up', 200, () => Math.abs(h.hold.long - long) < 1)
  return { ...game, it }
}
const pump = (h, run, ticks) => {
  for (let i = 0; i < ticks && h.hold; i++) run(h.vx >= 0 ? 'right' : 'left')
}
const away = (h, it) => Math.hypot(h.x - mouthX(it), h.y - hands - mouthY(it))

// ---- the wire ----

test('Plugged in at one end the cable lets her go to its full length and stops her softly', () => {
  const { h, run, thing } = enter(hall([[20, floor, socket({ gives: 'power', id: 'a' })]]), 20, floor)
  run('', 2)
  run('use')
  let last = 0
  let worst = 0
  run('right', 360, () => {
    if (h.vx < last) worst = Math.max(worst, last - h.vx)
    last = h.vx
    return false
  })
  const far = Math.hypot(h.x - thing('a').x, h.y - 14 - mouthY(thing('a')))
  assert.ok(far > longest - 12 && far < longest + 4, String(far))
  assert.ok(worst < 14, 'slowed by ' + worst + ' in one step')
  run('left', 60)
  assert.ok(h.x < thing('a').x + 90)
})

test('Two joined sockets carry power, and the wire stays until she takes an end', () => {
  const def = hall([
    [20, floor, socket({ gives: 'power', id: 'a' })],
    [26, floor, socket({ takes: 'power', sets: 'on', id: 'b' })],
  ])
  const { w, h, land, run, thing, events } = enter(def, 20, floor)
  run('', 2)
  run('use')
  run('right', 100, () => Math.abs(h.x - thing('b').x) < 8)
  run('use')
  run('', 10)
  assert.ok(w.on(land, 'on'))
  assert.equal(wireIn(w).length, 1)
  run('right', 400)
  assert.ok(w.on(land, 'on'))
  run('left', 500, () => Math.abs(h.x - thing('b').x) < 8)
  run('use')
  run('', 10)
  assert.ok(!w.on(land, 'on'))
  assert.ok(w.gear.tools.cable.holds(thing('a')))
  assert.equal(wireIn(w).length, 0)
  assert.deepEqual(events, ['plug', 'plug', 'unplug'])
})

test('A wire is still there in a saved game, and in another one it is not', () => {
  const def = hall([
    [20, floor, socket({ gives: 'power', id: 'a' })],
    [26, floor, socket({ takes: 'power', sets: 'on', id: 'b' })],
  ])
  const found = ['cable:hall/a|hall/b']
  const { w, land, run, thing } = enter(def, 50, floor, { found })
  run('', 3)
  assert.ok(w.on(land, 'on'))
  assert.ok(w.gear.tools.cable.far(thing('a')) === thing('b'))
  w.restore(['gear:cable'])
  run('', 3)
  assert.ok(!w.on(land, 'on'))
  assert.equal(w.gear.tools.cable.far(thing('a')), null)
})

test('Tapping E twice in the open whistles the cable back from anywhere', () => {
  const found = ['cable:hall/a|hall/b']
  const def = hall([
    [20, floor, socket({ gives: 'power', id: 'a' })],
    [26, floor, socket({ takes: 'power', sets: 'on', id: 'b' })],
  ])
  const { w, run, thing } = enter(def, 60, floor, { found })
  run('', 3)
  run('use')
  run('', 90)
  run('use')
  run('', 90)
  assert.equal(wireIn(w).length, 1, 'two slow taps are no whistle')
  run('use')
  run('', 12)
  run('use')
  run('', 3)
  assert.equal(wireIn(w).length, 0)
  assert.ok(!w.gear.tools.cable.holds(thing('a')))
})

test('Sockets further apart than the cable cannot be joined', () => {
  const def = hall([
    [20, floor, socket({ gives: 'power', id: 'a' })],
    [30, floor, socket({ id: 'b' })],
  ])
  const { w, h, run, thing } = enter(def, 20, floor)
  run('', 2)
  run('use')
  h.x = thing('b').x - 12
  assert.equal(w.gear.tools.cable.offer(thing('b'), h), null)
})

test('Power runs through pipes to several sockets, and a ring of pipes does not feed itself', () => {
  const def = hall([
    [20, floor, socket({ gives: 'power', when: 'live', id: 'a', to: 'b' })],
    [30, floor, socket({ id: 'b', to: 'c' })],
    [40, floor, socket({ takes: 'power', sets: 'on', id: 'c', to: 'a' })],
    [44, floor, fed({ when: 'on', id: 'lamps' })],
  ])
  const { w, land, run, thing } = enter(def, 25, floor)
  run('', 5)
  assert.ok(!w.on(land, 'on'))
  w.set(land, 'live', true)
  run('', 80)
  assert.ok(w.on(land, 'on'))
  assert.equal(thing('lamps').lit, 3)
  w.set(land, 'live', false)
  run('', 80)
  assert.ok(!w.on(land, 'on'))
  assert.equal(thing('lamps').lit, 0)
})

test('A sound goes in at one horn and comes out of the other a moment later', () => {
  const def = hall([
    [10, floor, socket({ look: 'horn', gives: 'sound', id: 'ear', to: 'mouth' })],
    [
      40,
      floor,
      socket({ look: 'horn', takes: 'bell', sets: 'rung', keeps: true, id: 'mouth', holds: 2 }),
    ],
  ])
  const { w, land, run, thing } = enter(def, 25, floor)
  run('', 3)
  w.call('knock', thing('ear').x, thing('ear').y - 20, null, 100)
  run('', 10)
  assert.ok(!w.on(land, 'rung'), 'it only takes a bell')
  w.call('bell', thing('ear').x, thing('ear').y - 20, null, 100)
  run('', 10)
  assert.ok(w.on(land, 'rung'))
  assert.ok(w.rings.some((one) => one.name === 'bell' && one.x > at(38, 0).x))
})

test('Along the cable sound and knocks of water take their time', () => {
  const def = hall([
    [20, floor, socket({ gives: 'water', id: 'pump' })],
    [27, floor, socket({ look: 'bell', takes: 'water', sets: 'on', id: 'gong' })],
  ])
  const { w, land, run } = enter(def, 50, floor, { found: ['cable:hall/pump|hall/gong'] })
  run('', 20)
  assert.ok(!w.on(land, 'on'))
  run('', 60)
  assert.ok(w.on(land, 'on'))
  run('', 600, () => !w.on(land, 'on'))
  assert.ok(w.on(land, 'on'), 'it stays fed from knock to knock')
})

test('An exchange joins two of its lines from where she stands', () => {
  const lines = [
    { id: 'one', label: 'moon', gives: 'power' },
    { id: 'two', label: 'fish', takes: 'power', sets: 'call' },
  ]
  const { w, h, land, run, thing } = enter(hall([[20, floor, exchange({ lines })]]), 20, floor)
  run('left', 40, () => h.x < thing('one').x)
  run('use')
  run('right', 40, () => h.x > thing('two').x)
  run('use')
  run('', 5)
  assert.ok(w.on(land, 'call'))
})

test('The eel stops giving when she sits still beside it and wakes when something falls', () => {
  const def = hall([[20, floor, socket({ look: 'eel', gives: 'power', id: 'eel' })]])
  const { w, run, thing } = enter(def, 24, floor)
  run('', 3)
  assert.equal(thing('eel').charge, 'power')
  run('down', 600)
  assert.equal(thing('eel').charge, null)
  w.call('thud', thing('eel').x, thing('eel').y)
  run('down', 3)
  assert.equal(thing('eel').charge, 'power')
})

// ---- the swing ----

test('She swings higher by leaning with it and hangs still again when she stops', () => {
  const { h, run, it } = hanging(100)
  run('', 200)
  let widest = 0
  for (let i = 0; i < 720; i++) {
    pump(h, run, 1)
    widest = Math.max(widest, Math.abs(h.x - it.x))
    assert.ok(Math.abs(away(h, it) - h.hold.long) < 2.5 || away(h, it) < h.hold.long)
  }
  assert.ok(widest > 90, String(widest))
  run('', 1400)
  const x = Math.round(h.x)
  run('', 120, () => Math.round(h.x) !== x)
  assert.equal(Math.round(h.x), x)
  assert.ok(Math.abs(h.x - it.x) < 4)
})

test('Up and Down change the length between its two ends', () => {
  const { h, run } = hanging(80)
  run('down', 400)
  assert.equal(h.hold.long, longest)
  run('up', 400)
  assert.equal(h.hold.long, shortest)
})

test('Letting go at any moment throws her on with the speed she had', () => {
  for (let wait = 0; wait < 170; wait += 7) {
    const { w, h, run } = hanging(110)
    run('', 60)
    pump(h, run, 400 + wait)
    const before = [h.vx, h.vy]
    run('jump')
    assert.ok(!h.hold, 'still hanging after ' + wait)
    // One step of falling is allowed for.
    assert.ok(Math.abs(h.vx - before[0]) < 12, before + ' became ' + [h.vx, h.vy])
    assert.ok(h.vy < before[1] - 90 && h.vy > before[1] - 130, before + ' became ' + [h.vx, h.vy])
    run('', 400, () => {
      assert.ok(fits(w, h, Math.round(h.x), Math.round(h.y)))
      return h.ground
    })
    assert.ok(h.ground)
    assert.ok(!w.gear.tools.cable.holds(w.awake[0]), 'the cable came along')
  }
})

test('A full swing carries her sixteen squares, and she catches the next ring', () => {
  const def = hall(
    [
      [15, 1, ring({ id: 'one' })],
      [33, 1, ring({ id: 'two' })],
    ],
    [],
  )
  const { h, w, run, thing } = enter(def, 15, floor)
  Object.assign(h, { x: thing('one').x, y: mouthY(thing('one')) + hands + 120, ground: null })
  run('use')
  run('down', 60)
  pump(h, run, 600)
  run('left', 400, () => h.vx > 0)
  run('right', 200, () => h.vy < 0 && h.vx < 260)
  run('right+jump')
  const caught = run('right+jump', 200, () => w.target(h)?.it === thing('two'))
  assert.ok(caught, String((h.x - left) / 16))
  run('use')
  assert.ok(h.hold?.kind === 'cable' && w.gear.tools.cable.holds(thing('two')))
})

test('Walls, roofs and ledges stop a swing without letting her through or shaking her', () => {
  const rooms = [
    [[44, 1, 3, 30]],
    [[41, 1, 3, 30]],
    [
      [37, 1, 2, 36],
      [42, 1, 2, 36],
    ],
    [
      [34, 1, 4, 5],
      [44, 1, 4, 8],
    ],
    [
      [43, 8, 8, 1],
      [30, 12, 6, 1],
    ],
    [[37, 6, 1, 2]],
  ]
  const keys = ['', 'left', 'right', 'up', 'down', 'left+up', 'right+down', 'left+down', 'right+up']
  let seed = 7
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (const blocks of rooms)
    for (let round = 0; round < 6; round++) {
      const { w, h, run, it } = hanging(40, blocks)
      for (let n = 0; n < 30 && h.hold; n++) {
        const key = keys[Math.floor(chance() * keys.length)]
        run(key, 10 + Math.floor(chance() * 70), () => {
          assert.ok(fits(w, h, Math.round(h.x), Math.round(h.y)))
          if (h.hold?.stance === 'hang')
            assert.ok(away(h, it) < h.hold.long + 6, 'stretched to ' + away(h, it))
          return !h.hold
        })
      }
      if (!h.hold) continue
      run('', 1700)
      const [x, y] = [Math.round(h.x), Math.round(h.y)]
      run('', 100, () => Math.abs(Math.round(h.x) - x) + Math.abs(Math.round(h.y) - y) > 1)
      assert.ok(Math.abs(Math.round(h.x) - x) + Math.abs(Math.round(h.y) - y) <= 1, 'it shakes')
    }
})

test('She lets herself down a cliff on a post at its edge and climbs back over it', () => {
  for (const [sign, col] of [
    ['=', 38],
    ['=', 35],
    ['#', 37],
  ]) {
    const def = hall([[col, 12, socket({ id: 'post' })]], [[20, 12, 20, 26, sign]])
    const { h, run } = enter(def, col, 12)
    run('', 2)
    run('use')
    const edge = h.y
    run('right', 300, () => h.hold)
    assert.equal(h.hold?.kind, 'cable')
    run('down', 60)
    run('', 60)
    assert.ok(h.y > edge + 60, String(h.y - edge))
    run('up', 400, () => h.ground)
    assert.ok(h.ground && !h.hold)
    assert.ok(Math.abs(h.y - edge) < 8, String(h.y - edge))
  }
})

test('Her feet on the ground end a swing, and she stands', () => {
  const { h, run, thing } = enter(hall([[20, floor, ring({ stand: 150, id: 'mast' })]]), 21, floor)
  run('', 2)
  run('use')
  assert.equal(h.hold?.kind, 'cable')
  run('down', 200, () => h.ground)
  assert.ok(h.ground)
  assert.equal(h.hold, null)
  run('up', 30)
  assert.equal(h.hold?.kind, 'cable', 'Up takes her off the ground again')
  assert.ok(thing('mast').fed)
})

test('She hangs from what moves and is carried along', () => {
  const sails = { step: (it, w) => w.glide(it, it.homeX + 90 * Math.sin(w.time * 0.6), it.homeY) }
  const def = hall([
    [40, 5, { kind: sails, id: 'cradle' }],
    [40, 5, ring({ on: 'cradle', id: 'under' })],
  ])
  const { h, run, thing } = enter(def, 40, floor)
  run('', 2)
  const it = thing('under')
  Object.assign(h, { x: mouthX(it), y: mouthY(it) + hands + 80, ground: null })
  run('use')
  assert.equal(h.hold?.kind, 'cable')
  const from = it.x
  let far = 0
  run('', 300, () => {
    if (h.hold) far = Math.max(far, Math.abs(h.x - mouthX(it)))
    return !h.hold
  })
  assert.ok(Math.abs(it.x - from) > 30)
  assert.ok(far < 40, String(far))
})

test('A wire between two things that part comes home by itself', () => {
  const walks = { step: (it, w, dt) => w.glide(it, it.x + 60 * dt, it.y) }
  const def = hall([
    [20, floor, { kind: walks, id: 'cart' }],
    [20, floor, socket({ gives: 'power', on: 'cart', look: 'bare', dy: -20, id: 'a' })],
    [23, floor, socket({ takes: 'power', sets: 'on', id: 'b' })],
  ])
  const { w, land, run, thing } = enter(def, 60, floor, { found: ['cable:hall/a|hall/b'] })
  run('', 60)
  assert.ok(w.on(land, 'on'))
  assert.ok(thing('a').x > at(20, 0).x + 20, 'it goes along with the cart')
  run('', 600)
  assert.ok(!w.on(land, 'on'))
  assert.equal(wireIn(w).length, 0)
})

test('Wound back while hanging she stands on firm ground, and the cable is hers', () => {
  const { h, w, run, thing } = enter(hall([[20, floor, ring({ stand: 150, id: 'mast' })]]), 14, floor)
  run('right', 70)
  run('use')
  run('left+up', 80)
  assert.equal(h.hold?.kind, 'cable')
  w.hurt(h)
  run('', 200)
  assert.equal(h.hold, null)
  assert.ok(h.ground)
  assert.ok(!w.gear.tools.cable.holds(thing('mast')))
})

test('Wound back she loses no wire she left behind', () => {
  const def = hall([
    [20, floor, socket({ gives: 'power', id: 'a' })],
    [26, floor, socket({ takes: 'power', id: 'b' })],
  ])
  const { h, w, run } = enter(def, 30, floor, { found: ['cable:hall/a|hall/b'] })
  run('right', 100)
  w.hurt(h)
  run('', 200)
  assert.equal(wireIn(w).length, 1)
})

// ---- the umbrella ----

test('A jump on level ground stays the jump it was', () => {
  const flights = [[], ['umbrella']].map((gear) => {
    const { h, run } = enter(hall([]), 20, floor, { gear })
    run('right', 40)
    let ticks = 0
    run('right+jump', 300, () => ++ticks > 3 && h.ground)
    return [ticks, h.x]
  })
  assert.deepEqual(flights[0], flights[1])
})

test('Held in a long fall it opens, slows her to a drift and closes when she lands', () => {
  const { w, h, run } = enter(hall([], [[1, 10, 20, 28]]), 19, 10)
  run('right', 60, () => !h.ground)
  run('right', 14)
  run('right+jump', 3)
  assert.ok(h.gliding)
  run('right+jump', 60)
  assert.ok(Math.abs(h.vy - 70) < 3, String(h.vy))
  const [x, y] = [h.x, h.y]
  run('right+jump', 120)
  const reach = (h.x - x) / (h.y - y)
  assert.ok(reach > 2.2 && reach < 2.4, String(reach))
  run('', 20)
  assert.ok(!h.gliding && h.vy > 180)
  run('jump', 900, () => h.ground)
  run('jump', 60)
  assert.equal(w.gear.tools.umbrella.open, 0)
})

test('It stays shut while she carries, hangs or swims', () => {
  const { w, h, run } = enter(hall([], [[30, 30, 20, 8, '~']]), 20, floor)
  Object.assign(h, { ...at(20, 12), ground: null })
  w.carried = { x: h.x, y: h.y, w: 10, h: 10, weight: 1, kind: { paint() {} }, land: h.land }
  run('jump', 60)
  assert.equal(w.gear.tools.umbrella.open, 0)
  w.carried = null
  Object.assign(h, { ...at(40, 34), ground: null, vy: 0 })
  run('jump', 30)
  assert.ok(h.swimming)
  assert.equal(w.gear.tools.umbrella.open, 0)
})

test('The posts of a washing line end on what is under them, rock or boards', () => {
  for (const sign of ['=', '_']) {
    const { thing, w } = enter(
      hall([[30, 20, washing({ id: 'line' })]], [[20, 20, 20, 1, sign]]),
      12,
      floor,
    )
    let lowest = -Infinity
    const d = (tone, x, y, wide, tall = wide) => (lowest = Math.max(lowest, y + tall))
    const line = thing('line')
    line.kind.paint(line, { d }, w)
    assert.ok(Math.abs(lowest - line.y) < 3, sign + ' ' + (lowest - line.y))
  }
})

test('Warm air lifts her to the height it was given', () => {
  const { h, run } = enter(hall([[20, floor, thermal({ h: 200, id: 't' })]]), 20, floor)
  const low = h.y
  let high = 0
  run('jump', 700, () => {
    high = Math.max(high, low - h.y)
    return false
  })
  assert.ok(high > 190 && high < 215, String(high))
  assert.ok(low - h.y > 180, 'and holds her there')
})

test('A roof stops the canopy before it goes into the rock', () => {
  const { h, run } = enter(
    hall([[20, floor, thermal({ h: 400, id: 't' })]], [[10, 20, 20, 4]]),
    20,
    floor,
  )
  run('jump', 700)
  assert.ok(h.y - 66 > top + 24 * 16 - 2, String((h.y - top) / 16))
})

test('Wind carries an open umbrella, and a gale turns it inside out for a moment', () => {
  const drift = (speed) => {
    const wind = gust({ w: 900, h: 480, speed, id: 'wind' })
    const { h, w, run } = enter(hall([[30, floor, wind]]), 12, floor)
    Object.assign(h, { ...at(12, 12), ground: null })
    run('jump', 100)
    const x = h.x
    let dropped = 0
    run('jump', 120, () => {
      if (!h.gliding) dropped++
      return false
    })
    return { far: h.x - x, dropped, open: w.gear.tools.umbrella.open }
  }
  const breeze = drift(160)
  assert.ok(breeze.far > 110 && breeze.dropped === 0, JSON.stringify(breeze))
  const again = enter(hall([[30, floor, gust({ w: 900, h: 560, speed: 320 })]]), 12, floor)
  Object.assign(again.h, { ...at(12, 8), ground: null })
  let turned = 0
  again.run('jump', 300, () => {
    if (!again.h.gliding && again.w.gear.tools.umbrella.open === 1) turned++
    return false
  })
  assert.ok(turned > 60 && turned < 80, String(turned))
})

test('Wind of a rhythm shows before it pushes', () => {
  const wind = gust({ w: 600, h: 200, rhythm: [2, 2], id: 'wind' })
  const { w, run, thing } = enter(hall([[30, floor, wind]]), 30, floor)
  const it = thing('wind')
  run('', 480, () => w.time % 4 > 2.5 && it.power === 0 && it.lean < 0.05)
  run('', 480, () => it.lean > 0.3)
  assert.equal(it.power, 0)
  run('', 100, () => it.power > 0.5)
  assert.ok(it.power > 0.5)
})

test('Upside down on the water it is a boat that takes her ashore', () => {
  const { h, run, events } = enter(hall([], [[20, floor - 3, 20, 3, '~']]), 25, 10)
  Object.assign(h, { ...at(24, 26), ground: null })
  run('jump', 600, () => h.hold)
  assert.equal(h.hold?.kind, 'boat')
  run('', 60)
  const level = top + (floor - 3) * 16 + 3
  assert.ok(Math.abs(h.y - level) < 3, String(h.y - level))
  const x = h.x
  run('right', 120)
  assert.ok(h.x - x > 60)
  run('jump')
  assert.equal(h.hold, null)
  assert.ok(h.vy < 0)
  run('', 200)
  assert.ok(h.swimming)
  assert.ok(!events.includes('rewind'))
})

test('Down leaves the boat, and the bank ends the ride', () => {
  const { h, run } = enter(
    hall(
      [],
      [
        [20, floor - 3, 16, 3, '~'],
        [36, floor - 3, 10, 3],
      ],
    ),
    25,
    10,
  )
  Object.assign(h, { ...at(24, 26), ground: null })
  run('jump', 600, () => h.hold)
  run('right', 400, () => h.ground)
  assert.ok(h.ground && !h.hold && h.x > at(35, 0).x)
  Object.assign(h, { ...at(24, 26), ground: null })
  run('', 3)
  run('jump', 600, () => h.hold)
  run('down')
  assert.equal(h.hold, null)
  run('down', 20)
  assert.ok(h.swimming)
})

test('Tied to the ground in the wind she flies like a kite', () => {
  const def = hall([
    [30, floor, gust({ w: 900, h: 400, id: 'wind' })],
    [28, floor, socket({ id: 'peg' })],
  ])
  const { h, w, run, thing } = enter(def, 28, floor)
  run('', 3)
  run('use')
  run('right', 60)
  run('right+jump', 40, () => h.vy > 0)
  run('right+jump', 1)
  let high = 0
  run('jump', 700, () => {
    high = Math.max(high, thing('peg').y - h.y)
    return false
  })
  assert.ok(h.gliding && high > 90, String(high))
  assert.ok(w.gear.tools.cable.holds(thing('peg')))
  const [x, y] = [h.x, h.y]
  run('jump', 60)
  assert.ok(Math.hypot(h.x - x, h.y - y) < 20, 'she hangs in the wind')
})

test('The canopy keeps drops off her', () => {
  const { h, w, run } = enter(hall([]), 20, floor)
  const { umbrella } = w.gear.tools
  assert.ok(!umbrella.covers(h.x, h.y - 20))
  run('up', 40)
  assert.ok(umbrella.covers(h.x, h.y - 20))
  assert.ok(!umbrella.covers(h.x + 40, h.y - 20))
  assert.ok(!umbrella.catches(h.x, h.y - 200))
  assert.ok(Array.from({ length: 40 }, (_, n) => umbrella.catches(h.x, h.y - 90 + n)).some(Boolean))
})

test('Whatever she presses, wherever she is, she never ends up inside the ground', () => {
  const keys = ['', 'left', 'right', 'up', 'down', 'jump', 'right+jump', 'left+jump', 'use', 'right+use']
  let seed = 11
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  let held = 0
  let glided = 0
  for (const [col, row] of [
    [8, 16],
    [50, 16],
    [90, 13],
    [130, 16],
    [150, 8],
    [88, 31],
    [147, 29],
    [30, 36],
  ]) {
    const { w, h, run } = open(bench, {
      x: left + col * 16,
      y: top + row * 16,
      gear: ['cable', 'umbrella'],
    })
    for (let n = 0; n < 120; n++) {
      run(keys[Math.floor(chance() * keys.length)], 5 + Math.floor(chance() * 60), () => {
        assert.ok(fits(w, h, Math.round(h.x), Math.round(h.y)), [col, h.x - left, h.y - top].join())
        assert.ok(Number.isFinite(h.x + h.y + h.vx + h.vy))
        if (h.hold) held++
        if (h.gliding) glided++
        return false
      })
    }
  }
  assert.ok(held > 500 && glided > 500, held + ' and ' + glided)
})
