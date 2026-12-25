import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import bench from '../benches/water.js'
import { hand } from '../../../src/lands/kit/parts/loads/load.js'
import { at } from '../../../src/lands/kit/place.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { basin } from '../../../src/lands/kit/parts/currents/basin.js'
import { vessel } from '../../../src/lands/kit/parts/water/vessel.js'
import { piece } from '../../../src/lands/kit/parts/pieces/index.js'
import { lane } from '../../helpers/lane.mjs'
import { doubled } from '../../../src/lands/kit/paint/flood.js'
import { air } from '../../../src/lands/kit/tiles.js'
import { skyline } from '../../../src/nature/shelter.js'
import { look } from '../../helpers/look.js'
import { waters } from '../../../src/lands/kit/paint/water.js'
import { windAt } from '../../../src/lands/kit/parts/currents/winds.js'

const [left, top] = bench.at
const square = 16
/** She is put into the middle of a square, in the air or in the water, not set down on the ground. */
function start(col, row, more = {}) {
  const game = open(bench, { x: left + 8 * square, y: top + 17 * square, ...more })
  return put(game, col, row)
}
function put(game, col, row) {
  const y = top + row * square
  Object.assign(game.h, { x: left + col * square, y, vx: 0, vy: 0, ground: null, lastFloor: y })
  return game
}
const colOf = (it) => (it.x - left) / square
const rowOf = (it) => (it.y - top) / square
const middle = (h) => h.y - (h.turned ? -17 : 17)
/** Runs step by step and answers the farthest she was moved in one of them. */
function farthest({ h, run }, keys, ticks) {
  let most = 0
  for (let i = 0; i < ticks; i++) {
    const [x, y] = [h.x, middle(h)]
    run(keys)
    most = Math.max(most, Math.hypot(h.x - x, middle(h) - y))
  }
  return most
}
const load = ({ w, thing }, name, col, row) => {
  const it = thing(name)
  hand(w, it, left + col * square, top + row * square)
  return it
}

// ---- One water in several rooms

test('Two waters pass each other in 2.4 s, and she swims where they meet', () => {
  const game = start(39.4, 6)
  const { h, run, thing, land } = game
  run('', 90)
  assert.ok(h.swimming)
  const [high, low] = [thing('left'), thing('right')]
  const [a, b] = [high.level, low.level]
  land.kept.high = 'right'
  assert.ok(farthest(game, '', 144) < 2.5, 'nothing throws her')
  assert.ok(Math.abs(high.level - low.level) < 40, 'halfway they are nearly level')
  assert.ok(farthest(game, '', 150) < 2.5)
  assert.equal(high.level, b)
  assert.equal(low.level, a)
  assert.ok(h.ground, 'it set her down on the sill')
  run('right', 90)
  assert.ok(colOf(h) > 40.5 && h.swimming, 'and on into the other one')
})

test('A load floats up and down with its water', () => {
  const game = start(8, 6)
  const { run, thing, land } = game
  const raft = load(game, 'raft', 20, 5)
  run('', 200)
  const draught = raft.y - thing('left').level
  land.kept.high = 'right'
  run('', 500)
  assert.ok(raft.wet)
  assert.ok(Math.abs(raft.y - thing('left').level - draught) < 4)
})

/** A bare pit twelve squares deep with her and a crate floating in it. */
function pit(water) {
  const game = lane((col, row) => (row > 19 ? '=' : '.'), {
    cols: 40,
    col: 12,
    things: [at(19, 19, water), at(24, 19, crate({ id: 'crate' }))],
  })
  game.run('', 240)
  return game
}
/** How far she and the crate get from where they lie in the water while it moves. */
function heaves({ h, run, thing }) {
  const [water, box] = [thing('water'), thing('crate')]
  const depths = () => [h.y - water.level, box.y - water.level]
  const rest = depths()
  const most = [0, 0]
  let n = 0
  run('', 900, () => {
    for (const [i, deep] of depths().entries()) most[i] = Math.max(most[i], Math.abs(deep - rest[i]))
    return n++ > 5 && water.part === 1
  })
  return most
}

for (const [name, water] of Object.entries({
  'a basin': basin({ id: 'water', w: 38, h: 12, low: 3, when: 'tap', speed: 60 }),
  'a vessel': vessel({
    id: 'water',
    parts: [[1, 8, 38, 19]],
    level: (w, land) => (w.on(land, 'tap') ? 8 : 17),
    speed: 60,
  }),
}))
  test(
    'Whoever swims at the surface of ' + name + ' and what floats there goes up and down with it',
    () => {
      const game = pit(water)
      const { h, w, land, thing } = game
      assert.ok(h.swimming && thing('crate').wet)
      const { level } = thing('water')
      for (const on of [true, false]) {
        w.set(land, 'tap', on)
        const [hers, its] = heaves(game)
        assert.ok(hers < 1, 'she: ' + hers)
        assert.ok(its < 4, 'the crate: ' + its)
        assert.equal(thing('water').level, on ? level - 9 * square : level)
      }
    },
  )

test('A basin that is built into a piece takes its water along', () => {
  const map = ['=......=', '=......=', '=..b...=', '========']
  const things = { b: basin({ id: 'water', w: 6, h: 3 }) }
  const { run, thing, w } = lane((col, row) => (row > 19 ? '=' : '.'), {
    things: piece({ id: 'tray', corner: [30, 6], map, things }),
  })
  const tray = thing('tray')
  const pool = () => {
    const [{ left, top: high, right, bottom }] = w.poolsOf(thing('water'))
    return [left - tray.x, high - tray.y, right - tray.x, bottom - tray.y].join()
  }
  const before = pool()
  assert.equal(before, '-48,-61,48,-16')
  for (let n = 0; n < 60; n++) {
    tray.go(tray.x + 1, tray.y + 0.5)
    run('')
  }
  assert.equal(pool(), before)
})

test('Waters say what their options are called now', () => {
  assert.throws(() => vessel({ parts: [], pace: 2 }), /pace is called period/)
  assert.throws(() => basin({ w: 4, h: 2, style: 'moss' }), /style is called tone/)
})

test('A vessel is empty where its floor is above the surface', () => {
  const { run, thing, w } = start(30, 110)
  const tub = thing('tub')
  run('', 2)
  assert.equal(tub.pools.length, 1)
  const deep = tub.level
  assert.equal(w.levelAt(left + 28 * square, deep + 4), deep)
  assert.equal(w.levelAt(left + 28 * square, deep - 4), null)
  tub.stands = 119
  run('', 300)
  assert.equal(tub.pools.length, 0)
})

test('A thing may answer with several rectangles, and they share the highest surface', () => {
  const { w } = start(8, 6)
  const rooms = [
    { left: 0, top: 40, right: 50, bottom: 90 },
    { left: 50, top: 10, right: 99, bottom: 90 },
  ]
  const pools = w.poolsOf({ kind: { pool: () => rooms } })
  assert.deepEqual(
    pools.map((pool) => pool.level),
    [10, 10],
  )
  assert.equal(w.poolsOf({ kind: { pool: () => rooms[0] } }).length, 1)
  assert.equal(w.poolsOf({ kind: {} }).length, 0)
})

test('A current carries her and what floats, and the water ends where it says', () => {
  const game = start(100, 75)
  const { h, run, thing } = game
  const barrel = thing('adrift')
  const before = [h.x, barrel.x]
  run('', 60)
  assert.ok(h.x < before[0] - 40)
  assert.ok(barrel.x < before[1] - 20)
  run('', 300)
  assert.ok(!h.swimming, 'out at the open side')
  assert.ok(colOf(h) < 90.5)
})

// ---- Two sides

test('She dives through a pond, stands under it, and comes back', () => {
  const game = start(20, 26)
  const { h, run } = game
  run('', 80)
  assert.ok(h.swimming && !h.turned)
  assert.ok(farthest(game, 'down', 150) < 4, 'the turn moves her no further than a stroke')
  assert.equal(h.turned, true)
  run('', 60)
  assert.ok(h.swimming, 'she floats at the lower skin')
  assert.ok(rowOf(h) > 29.5)
  run('left', 160)
  run('jump+left', 40)
  run('left', 40)
  assert.ok(h.ground && h.turned, 'and stands on the roof of the lower cave')
  assert.ok(colOf(h) < 16)
  run('down', 90)
  assert.ok(h.low, 'where she can sit down')
  run('', 20)
  run('right', 200, () => h.swimming)
  run('right', 50)
  run('', 40)
  run('down', 180)
  run('', 40)
  assert.ok(!h.turned && h.swimming)
})

test('Left stays left while she turns, and a held Down does not turn her back', () => {
  const { h, run } = start(20, 26)
  run('', 80)
  const x = h.x
  let turns = 0
  let last = !!h.turned
  for (let i = 0; i < 260; i++) {
    run('down' + (i > 30 && i < 90 ? '+left' : ''))
    if (!!h.turned !== last) turns++
    last = !!h.turned
  }
  assert.equal(turns, 1)
  assert.ok(h.x < x - 10)
})

test('A short press of Down does not take her across', () => {
  const { h, run } = start(20, 27)
  run('', 60)
  run('down', 20)
  run('', 120)
  assert.ok(!h.turned)
})

test('A long fall goes right through and comes out one square less high', () => {
  const heights = [4, 7].map((squares) => {
    const { h, run } = start(60, 39 + 0.2 - squares)
    let far = 0
    run('', 260, () => {
      if (h.turned && !h.swimming) far = Math.max(far, rowOf(h) - 43)
      return false
    })
    return far
  })
  assert.equal(heights[0], 0, 'from four squares she stays in the water')
  assert.ok(heights[1] > 5.4 && heights[1] < 6.6, 'seven became ' + heights[1])
})

test('What sinks lies on the middle as on a shelf, what floats stays on its side', () => {
  const game = start(20, 26)
  const heavy = load(game, 'heavy', 20, 26)
  const crate = load(game, 'crate', 22, 26)
  game.run('', 400)
  const line =
    game.thing('pond').level + (game.thing('pond').pools[0].under - game.thing('pond').level) / 2
  assert.ok(Math.abs(heavy.y - line) <= 1)
  assert.ok(crate.y < line + 4 && crate.wet)
})

test('A stone taken up in the middle of the water puts her on its line, and never turns her round and round', () => {
  for (const turned of [false, true])
    for (let past = -20; past <= 34; past += 6) {
      const game = start(20, 26)
      const { h, w, run } = game
      const pool = game.thing('pond').pools[0]
      const line = Math.round((pool.top + pool.under) / 2)
      const heavy = load(game, 'heavy', 20, 26)
      run('', 300)
      const s = turned ? -1 : 1
      Object.assign(h, { x: heavy.x, y: line + s * past, vx: 0, vy: 0, ground: null, turned })
      w.turn(heavy, turned)
      w.gear.tools.carry.lift(heavy)
      let turns = 0
      let last = h.turned
      run('', 240, () => {
        if (h.turned !== last) turns++
        last = h.turned
        return false
      })
      assert.ok(w.carried === heavy)
      assert.ok(turns <= 1, turns + ' turns from ' + past + (turned ? ' head down' : ''))
      assert.ok(Math.abs(h.y - line) <= 1, 'she stands on the line from ' + past)
    }
})

// ---- A ball

test('She swims in a ball of water while it swings, and it takes her along', () => {
  const game = start(100, 9)
  const { h, run, thing, land } = game
  const { ball } = thing('moon').all[0]
  run('', 60)
  assert.ok(h.swimming)
  land.kept.swing = true
  let most = 0
  let far = 0
  for (let i = 0; i < 900; i++) {
    most = Math.max(most, farthest(game, i % 400 > 150 && i % 400 < 260 ? 'down' : '', 1))
    far = Math.max(far, Math.hypot(h.x - ball.x, middle(h) - ball.y))
  }
  assert.ok(most < 6, 'one step took her ' + most)
  assert.ok(far < ball.r + 20, 'she never falls out of it')
  assert.ok(h.swimming)
})

// ---- Ice

for (const [name, col, row] of [
  ['shallow', 10, 71.8],
  ['deep', 33, 70.5],
  ['dived', 33, 71.6],
])
  test('Ice lifts her out of the water: ' + name, () => {
    const { h, run, w, land, thing } = start(col, row)
    run('', 10)
    w.set(land, 'cold', true)
    run('', 300)
    assert.ok(h.ground, 'she stands')
    assert.equal(Math.round(h.y), thing(col < 20 ? 'ice0' : 'ice1').level - 3)
    w.set(land, 'cold', false)
    run('', 260)
    assert.ok(col < 20 || h.swimming, 'and is back in the water')
  })

test('Ice is slippery', () => {
  const { h, run, w, land } = start(29.5, 69)
  w.set(land, 'cold', true)
  run('', 300)
  run('left', 90)
  const x = h.x
  run('', 90)
  assert.ok(x - h.x > 15, 'on stone she stops within two pixels')
})

test('Under a low roof the ice waits, and she is not caught', () => {
  const { h, run, w, land, thing } = start(54, 70.8)
  run('', 20)
  w.set(land, 'cold', true)
  run('', 300)
  const ice = thing('ice2')
  assert.ok(!ice.floes.some((one) => one.left < h.x && one.right > h.x))
  run('left', 400)
  assert.ok(h.x < left + 54 * square, 'she can go')
})

test('A load is lifted onto the ice and lies on it', () => {
  const game = start(8, 69)
  const { run, w, land, thing } = game
  const barrel = load(game, 'float', 32, 70)
  run('', 200)
  w.set(land, 'cold', true)
  run('', 400)
  assert.equal(Math.round(barrel.y), thing('ice1').level - 3)
})

test('A game that opens in the cold finds the ice, and a level where it belongs', () => {
  const game = start(8, 69)
  game.land.kept.high = 'right'
  game.w.set(game.land, 'cold', true)
  for (const name of ['left', 'ice1']) {
    const it = game.thing(name)
    it.kind.start(it, game.w)
  }
  assert.ok(game.thing('left').level > top + 13 * square)
  assert.equal(game.thing('ice1').floes.length, 1)
})

// ---- The mirror

test('The mirror sets apart what it shows differently, and only that', () => {
  const { thing, run, land, w } = start(94, 88)
  run('', 30)
  assert.ok(thing('false').layer >= 100, 'painted after the picture was taken')
  assert.ok(!(thing('true').layer >= 100))
  const mirror = thing('mirror')
  assert.equal(typeof mirror.apart.get(thing('house')).way, 'function')
  assert.equal(mirror.twin(w, land), true)
  land.state.alone = true
  assert.equal(mirror.twin(w, land), false)
  thing('false').twin = true
  run('', 2)
  assert.ok(!(thing('false').layer >= 100), 'and back in its place')
})

test('The mirror breaks where something falls into it, for a while', () => {
  const { thing, run, h } = start(104, 88)
  run('', 60)
  const mirror = thing('mirror')
  assert.ok(mirror.ripples.some((one) => Math.abs(one.x - h.x) < 20))
  run('', 400)
  assert.equal(mirror.ripples.length, 0)
})

test('Whatever lies on the mirror is cut to where the water is open', () => {
  const { thing, w, run } = start(104, 88)
  run('', 60)
  const it = thing('mirror')
  const [stack, laid] = [[], []]
  let [path, cut] = [[], null]
  const own = {
    save: () => stack.push(cut),
    restore: () => (cut = stack.pop()),
    beginPath: () => (path = []),
    rect: (...box) => path.push(box),
    clip: () => (cut = path),
    drawImage: (_, ...box) => laid.push(['copy', cut, box.slice(4)]),
    fillRect: (...box) => laid.push(['dash', cut, box]),
    getTransform: () => ({ e: 0, f: 0 }),
  }
  const ctx = new Proxy(own, { get: (_, name) => own[name], set: () => true })
  const whole = { left: it.left, right: it.right, deep: it.deep, whole: it.deep }
  it.kind.over({ ...it, sheet: {}, shine: [], view: whole }, { ctx }, w, w.time)
  assert.ok(laid.some(([what]) => what === 'dash'))
  assert.ok(laid.every(([, among]) => among?.length > 0))
  for (const [x, y, wide, tall] of laid[0][1])
    assert.ok(!w.plane.filled(x + wide / 2, y + 1, y + Math.max(2, tall - 8)), [x, y, wide, tall].join())
})

test('A lamp has a double in the mirror only where the water shows it, and never inside the rock', () => {
  const { thing, run, w } = start(94, 88)
  run('', 2)
  const mirror = thing('mirror')
  const view = { left: mirror.left, right: mirror.right, deep: mirror.deep }
  const x = left + 104 * square
  assert.equal(doubled(mirror, w, view, x, mirror.surface - 20), true)
  assert.equal(doubled(mirror, w, view, x, mirror.surface - mirror.deep - 20), false, 'too high over it')
  assert.equal(doubled(mirror, w, view, x, mirror.surface + 4), false, 'under water itself')
  const rock = { ...w, plane: { filled: () => true } }
  assert.equal(doubled(mirror, rock, view, x, mirror.surface - 20), false, 'over a bank')
})

// ---- Falling water, air and rain

test('Rain ends on the water of a basin, as high as it stands, and not on its floor', () => {
  const high = -3196
  const map = [...Array(16).fill(':'.repeat(40)), ...Array(4).fill('#'.repeat(40))].join('\n')
  const level = (w, land) => (land.kept.low ? 14 : 11)
  const { w, land, run } = open(
    {
      id: 'wet',
      at: [48000, high],
      look,
      kept: { low: false },
      rooms: [{ at: [0, 0], map }],
      things: [vessel({ id: 'tub', parts: [[10, 9, 20, 15]], level })],
    },
    { x: 48040, y: high + 16 * square },
  )
  run('', 2)
  const view = { ox: 48000, oy: high, W: 640, H: 320 }
  const at = (col) => skyline()(w, view, 0)(48000 + col * square + 8)
  const [skin] = w.poolsOf(land.things[0])
  assert.deepEqual(at(5), { y: high + 16 * square, wet: false })
  assert.deepEqual(at(15), { y: skin.level ?? skin.top, wet: true })
  assert.ok(at(15).y < high + 12 * square)
})

test('Falling water goes down with the surface it lands on', () => {
  const { land, run, thing } = start(30, 110)
  const [fall, tub] = [thing('filler'), thing('tub')]
  run('', 200)
  assert.equal(fall.head, tub.level)
  land.state.full = true
  run('', 400)
  assert.equal(fall.head, tub.level)
  let splashes = 0
  land.state.full = false
  run('', 400, () => {
    if (fall.head < fall.end - 8) splashes++
    return false
  })
  assert.equal(splashes, 0, 'it never lets go of it')
  assert.equal(fall.head, tub.level)
})

test('Under her umbrella she stays dry, and the stick goes on burning', () => {
  const { h, w, run, thing } = start(8.3, 116, { gear: ['umbrella'] })
  let doused = 0
  w.gear.tools.stick.douse = () => doused++
  run('', 60)
  assert.ok(doused > 0)
  run('up', 60)
  doused = 0
  run('up', 60)
  assert.equal(doused, 0)
  assert.ok(thing('fall').head < h.y - 40, 'it ends on the canopy')
  assert.ok(w.sheltered(h.x, h.y - 20))
})

test('Rising air tells the umbrella, and a held Jump opens it', () => {
  const { h, run } = start(16.5, 116, { gear: ['umbrella'] })
  run('', 20)
  run('jump', 200)
  assert.ok(h.gliding)
  assert.ok(rowOf(h) < 110)
})

test('The wind of a fan can be asked for like any other', () => {
  const { w, thing, run } = start(8, 116)
  const fan = thing('d')
  run('', 2)
  assert.equal(windAt(w, fan.x, fan.y - 20), 0, 'straight up is not sideways')
  fan.way = [1, 0]
  fan.blow = 1
  assert.equal(windAt(w, fan.x, fan.y - 20), fan.power)
})

test('Rain asks whether anything is above a place', () => {
  const { w } = start(8, 116)
  assert.ok(w.sheltered(left + 5 * square, top + 115 * square), 'in a cave')
  w.boxes.length = 0
  Object.assign(w.plane, { bitsAt: () => air, filled: () => false })
  assert.ok(!w.sheltered(left + 5 * square, top + 115 * square), 'under the sky')
})

test('What glints in a water stays in it, also in a puddle and left of the middle of the world', () => {
  const drawn = []
  const ctx = { fillRect: (x, y, w, h) => drawn.push({ y, h }) }
  const { glints } = waters()
  for (const x of [-1900, 200])
    for (const deep of [13, 40]) {
      drawn.length = 0
      glints(ctx, x, 0, 700, 1, { deep })
      assert.ok(drawn.length > 2)
      assert.ok(drawn.every(({ y, h }) => y > 2 && y + h <= deep))
    }
})
