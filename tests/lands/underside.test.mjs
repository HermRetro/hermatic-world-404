import assert from 'node:assert/strict'
import test from 'node:test'
import underside from '../../src/lands/underside/index.js'
import { check } from '../../tools/lands/check.mjs'
import { explore } from '../../tools/lands/explore.mjs'
import { load } from '../../tools/lands/read.mjs'
import { open } from '../helpers/land.mjs'
import { look } from '../helpers/look.js'
import { solid } from '../../src/lands/kit/tiles.js'

const [left, top] = underside.at
const [cols, rows] = [160, 60]
const x = (col) => left + 16 * col + 8
const y = (row) => top + 16 * row
const col = (h) => (h.x - left) / 16
const row = (h) => (h.y - top) / 16

/** Her in the middle of a column with her feet at the upper edge of a row; `turned` she hangs from there. */
function at(c, r, { turned = false, ...more } = {}) {
  const game = open('underside', { x: x(c), y: y(r), ...more })
  Object.assign(game.h, { x: x(c), y: y(r), vx: 0, vy: 0, ground: null, turned, lastFloor: y(r) })
  return game
}

// ---- the ground

// What is waited for and what somebody else will set. Take a name out as soon as it is.
const later = ['door', 'moon', 'shower-off', 'tide']

test('Of what check.mjs names only the signals are left that others set', async () => {
  const { def, source } = await load('underside')
  const grave = check(def, { source }).filter((one) => one.grave)
  const signals = grave.filter((one) => one.kind === 'signal').map((one) => one.text)
  assert.deepEqual(
    signals.filter((text) => !later.some((name) => text.includes('signal ' + name + ','))),
    [],
  )
  const others = grave.filter((one) => one.kind !== 'signal')
  assert.deepEqual(
    others.map((one) => one.text),
    [],
  )
})

test('Nothing is open at the edge of the land but the well', () => {
  const { land } = at(24, 43)
  const { bits } = land.sheet
  const gaps = []
  for (let c = 0; c < cols; c++)
    for (const r of [0, rows - 1]) if (!(bits[r * cols + c] & solid)) gaps.push(c + ',' + r)
  for (let r = 0; r < rows; r++)
    for (const c of [0, cols - 1]) if (!(bits[r * cols + c] & solid)) gaps.push(c + ',' + r)
  assert.deepEqual(gaps, ['16,0', '17,0', '18,0', '19,0', '20,0', '21,0'])
})

// ---- the ways

// Places nobody gets to with nothing in her hands, as the squares she would stand in: left, top, right, bottom.
// explore.mjs also walks through the false rock before the fire nobody lit: it does not know a wall that is only
// there for whoever flies. That she stays out is tried with real keys below.
const shut = {
  "Ren's shelf and the hill beside it, for whoever comes with a splash": [2, 9, 37, 17],
  'the floor of the garden, for the same': [103, 0, 118, 4],
  "the ticket's shelf and its niche, for whoever is light": [118, 22, 126, 28],
}
const shutTurned = {
  'behind the great square': [66, 9, 72, 12],
  'the garden': [103, 0, 118, 5],
  "the roof of the lake's dome": [96, 14, 118, 24],
  'the underside of the pier': [87, 46, 94, 46],
}
const within = ([l, t, r, b], c, line) => c >= l && c <= r && line >= t && line <= b
function unreached({ goal, reached, over, overhead, brushed }) {
  const names = new Set()
  const others = []
  for (const turned of [false, true]) {
    const [wanted, got, list] = turned ? [over, overhead, shutTurned] : [goal, reached, shut]
    for (let i = 0; i < wanted.length; i++) {
      if (!wanted[i] || got[i] || brushed[i]) continue
      const [c, r] = [i % cols, Math.floor(i / cols)]
      const name = Object.keys(list).find((one) => within(list[one], c, r))
      if (name) names.add(name)
      // In the night water nobody hangs from anything, and a single square is the end of a floor.
      else if (!(turned && r > 50)) others.push([c, r, turned])
    }
  }
  const lone = ([c, r, t]) =>
    others.filter(([a, b, s]) => s === t && Math.abs(a - c) < 2 && Math.abs(b - r) < 2).length < 3
  return {
    names: [...names].sort(),
    others: others.filter((one) => !lone(one)).map(([c, r, t]) => c + ',' + r + (t ? ' turned' : '')),
  }
}
const lostIn = ({ lost }) =>
  lost.map(({ i, turned }) => (i % cols) + ',' + Math.floor(i / cols) + (turned ? ' turned' : ''))
const all = [...Object.keys(shut), ...Object.keys(shutTurned)].sort()

test('With nothing in her hands she gets everywhere that is not shut on purpose, and home again', () => {
  const result = explore(underside, { from: [x(19), y(3)] })
  const { names, others } = unreached(result)
  assert.deepEqual(others, [])
  assert.deepEqual(names, all)
  assert.deepEqual(lostIn(result), [])
  // The Eye lies in the waterworks, the lamp hangs over her head, and the pots stand in the garden.
  assert.deepEqual(result.missed.map((it) => it.name).sort(), [
    'cave-lamp',
    'long-dive',
    'pot-2',
    'pot-3',
    'pot-4',
  ])
})

for (const gear of [['handheld'], ['cable'], ['umbrella'], ['handheld', 'cable', 'umbrella']])
  test('Whoever comes in through the well is caught nowhere with ' + gear.join(', '), () => {
    const result = explore(underside, { gear, from: [x(19), y(3)] })
    assert.deepEqual(lostIn(result), [])
    assert.deepEqual(unreached(result).others, [])
  })

// ---- with real keys

test('A pond is a way through the ground, there and back', () => {
  const { h, run } = at(24, 9, { turned: true })
  run('', 30)
  assert.ok(h.turned && h.ground)
  run('right', 50)
  run('right+down', 90)
  assert.ok(!h.turned && h.swimming)
  run('right+jump', 60)
  run('', 30)
  assert.ok(h.ground && row(h) < 5.1 && col(h) > 32, 'in the cave: ' + col(h) + ',' + row(h))
  run('left', 60)
  run('left+down', 90)
  assert.ok(h.turned, 'and hanging again')
})

test('From the hatch she flies on to the sand on the ceiling, and from the shore she does not', () => {
  const drop = at(110, 13)
  drop.run('', 30)
  drop.run('down', 6)
  drop.run('', 60)
  assert.ok(drop.run('right', 200, () => drop.h.ground))
  assert.ok(drop.h.turned && drop.h.ground && col(drop.h) > 114, col(drop.h) + ',' + row(drop.h))
  assert.ok(Math.abs(row(drop.h) - 38) < 1.2)
  const shore = at(114, 23)
  shore.run('', 20)
  shore.run('left+jump', 40)
  shore.run('down', 100)
  shore.run('right+jump', 200)
  assert.ok(row(shore.h) < 35, String(row(shore.h)))
})

test('Falling water turns her over and back again', () => {
  const { h, run } = at(104, 14)
  run('', 20)
  run('left', 90, () => h.turned)
  assert.ok(h.turned && Math.abs(col(h) - 99.8) < 1.2, String(col(h)))
  run('left', 80)
  run('', 40)
  assert.ok(h.turned && h.ground && row(h) < 9.1, 'on the ceiling: ' + row(h))
  run('right', 200, () => !h.turned)
  assert.ok(!h.turned && h.x > x(99))
})

test('From the Mouth she lands in the basket, and the parapet keeps her out of the falls', () => {
  const { h, run, thing } = at(77, 4)
  run('', 20)
  run('right', 160)
  run('', 60)
  const basket = thing('basket')
  assert.ok(h.ground && Math.abs(h.y - basket.y) < 2, row(h) + '')
  for (const lead of [0, 12, 30]) {
    run('left', lead)
    run('right+jump', 60)
    run('right', 40)
    assert.ok(col(h) < 88, String(col(h)))
  }
})

test('She jumps into the belly of the moon and falls up onto the ceiling beside it', () => {
  const { h, run } = at(69, 51)
  run('', 30)
  run('jump', 80)
  run('', 60)
  assert.ok(h.turned && h.swimming)
  run('right', 700)
  assert.ok(h.turned && h.ground && row(h) < 30, col(h) + ',' + row(h))
})

test('Nobody flies into the cliff where the hidden room is, and from the basket she walks in', () => {
  for (const turned of [false, true])
    for (let from = 0; from < 48; from += 4) {
      const { h, run, land } = at(86, turned ? 23 : 18, { turned })
      land.state.hoist = 1
      Object.assign(h, { y: h.y + (turned ? from : -from), vx: 196 })
      const inside = () => col(h) > 87.7 && row(h) > 17.9 && row(h) < 22.1
      assert.ok(
        !run('right', 60, inside),
        (turned ? 'up ' : 'down ') + from + ': ' + col(h) + ',' + row(h),
      )
    }
  const { h, run, thing } = at(85, 21.9)
  const basket = thing('basket')
  basket.land.state.hoist = 6 / 29
  Object.assign(basket, { y: basket.homeY + 6 * 16 })
  Object.assign(h, { y: basket.y, ground: basket })
  run('right', 60)
  assert.ok(col(h) > 90 && row(h) === 22, col(h) + ',' + row(h))
  run('left', 120, () => col(h) < 87.4)
  assert.ok(col(h) < 87.4, 'and out again')
})

test('A stone and she bring the moon up, and it comes down when she steps off', () => {
  const game = at(85, 15)
  const { h, run, w, land, thing } = game
  run('', 30)
  const { load } = w
  w.load = (it) => (it === thing('basket') && h.ground === it ? 3 : load.call(w, it))
  const high = thing('moon').pools[0].ball.y
  run('', 60 + 120 * 7)
  assert.equal(land.state.hoist, 1)
  assert.ok(Math.abs(row(h) - 45) < 0.2, 'beside the pier: ' + row(h))
  assert.ok(Math.abs(high - thing('moon').pools[0].ball.y - 29 * 16) < 2)
  run('right', 60)
  assert.ok(col(h) > 88 && h.ground)
  run('', 120 * 7)
  assert.equal(land.state.hoist, 0)
})

test('The Long Dive turns her over on the way down and sets her upright above', () => {
  const { h, run, w } = at(24, 9, { turned: true })
  const map = Array.from({ length: 20 }, (_, r) =>
    [...'.'.repeat(40)]
      .map((sign, c) => (c > 0 && c < 39 && r > 1 && (r < 19 || (c > 15 && c < 22)) ? sign : '#'))
      .join(''),
  )
  w.raise({
    id: 'waterworks',
    at: [1200, 1924],
    look,
    rooms: [{ at: [0, 0], map: map.join('\n') }],
    things: [],
  })
  Object.assign(h, { x: 1504, y: 2244, turned: false, ground: null })
  run('')
  assert.ok(h.ride)
  assert.ok(run('', 120 * 6, () => !h.ride))
  run('', 60)
  assert.ok(h.turned && h.ground && Math.abs(col(h) - 22.5) < 1, col(h) + ',' + row(h))
  run('left', 50)
  run('down', 400, () => !!h.ride)
  assert.ok(h.ride, 'the way back begins')
  assert.ok(run('', 120 * 6, () => !h.ride))
  assert.ok(!h.turned && h.y < 2244 && h.y > 2180, String(h.y))
})

test('Where she lands on a hill a wave runs away through the ground, on tiles it does not', () => {
  const { h, run, thing } = at(58, 4)
  const stir = thing('stir')
  run('', 30)
  assert.equal(stir.waves.length, 0)
  run('jump', 20)
  run('', 200, () => !!h.ground)
  run('', 2)
  assert.equal(stir.waves.length, 1)
  assert.equal(stir.waves[0].way, 1)
  run('', 240)
  assert.equal(stir.waves.length, 0, 'and it is over')
  const above = at(24, 11, { turned: true })
  above.run('', 60)
  assert.equal(above.thing('stir').waves.at(-1)?.way, -1, 'also over her head')
})

test('The dry basin over the bath pool lets her out again', () => {
  const { h, run } = at(131, 6, { turned: true })
  run('', 60)
  assert.ok(h.turned && h.ground && row(h) < 3.2, 'at its bottom: ' + row(h))
  run('right', 60)
  run('right+jump', 60)
  run('', 40)
  assert.ok(col(h) > 136 && h.ground && row(h) > 4.8, col(h) + ',' + row(h))
})

test('Elsewhere nobody is turned over', () => {
  const { h, run, w } = at(24, 9, { turned: true })
  w.turn(h, true)
  Object.assign(h, { x: -2000, y: 700 })
  run('', 3)
  assert.ok(!h.turned)
})
