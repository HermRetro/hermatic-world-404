import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/mines/index.js'
import { likeTuesday } from '../../src/lands/mines/parts/knocks.js'

// The second half of the puzzles, played with keys: the Canon, Quicker Wet, A Touch Late, the Work Song, the
// ledger and its second row, Tuesday's Knock. Columns and rows are those of the land, a row is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => (x - def.at[0]) / 16
const ticks = (seconds) => Math.round(seconds * 120)

/** Opens the land with her on a floor and lets it settle. */
function begin(col, row, more = {}) {
  const game = open('mines', { ...at(col, row), ...more })
  const { h, run, land, w } = game
  run('', 30)
  const xOf = (c) => def.at[0] + 16 * c
  return {
    ...game,
    on: (name) => !!w.on(land, name),
    /** Runs until the middle of her is at that column, jumping where a step stops her. */
    go(col) {
      const way = xOf(col) > h.x ? 'right' : 'left'
      const there = () => (way === 'right' ? h.x >= xOf(col) : h.x <= xOf(col))
      for (let n = 0; n < 1200 && !there(); n++) {
        const { x } = h
        if (run(way, 3, there)) return
        if (h.x === x) run(way + '+jump', 24, there)
      }
      assert.ok(there(), `came to ${colOf(h.x)}, not ${col}`)
    },
    wait: (seconds) => run('', ticks(seconds)),
  }
}

// The Work Song. She starts left of the first stone and runs along beside the ring.
function song(game, pauses = [0, 0]) {
  const { go, run, wait } = game
  for (const [n, col] of [78, 85, 89].entries()) {
    go(col)
    if (pauses[n - 1]) wait(pauses[n - 1])
    run('use', 1)
  }
}

test('The Work Song: struck as the sound goes by, all four voices reach the heart together', () => {
  const game = begin(74, 44)
  const { on, run, thing, wait, go } = game
  // One stone alone lights two facets, for the last one joins in.
  go(78)
  run('use', 1)
  wait(3)
  assert.equal(thing('ear').heard.filter((when) => when > 0).length, 2)
  assert.ok(!on('heart'))
  wait(4)
  go(77)
  song(game)
  wait(1.7)
  assert.ok(!on('heart'), 'it holds its breath first')
  wait(4)
  assert.ok(on('heart'))
  // And it is a room now.
  go(103)
  assert.ok(Math.abs(colOf(game.h.x) - 103) < 1)
})

test('The Work Song: with a rest at every stone the voices come one by one, and a near miss makes it patient', () => {
  const game = begin(77, 44)
  song(game, [0.9, 0.9])
  game.wait(5)
  assert.ok(!game.on('heart'))
  const ear = game.thing('ear')
  assert.equal(ear.window, 0.35)
  // Two in time and the third late: three facets, and next time it waits longer.
  game.go(77)
  song(game, [0, 0.9])
  game.wait(5)
  assert.ok(!game.on('heart'))
  assert.ok(ear.window > 0.44)
})

test('The Work Song: neither a bell nor a tune opens the heart, and the tune shows the rhythm', () => {
  const { w, land, wait, on, h } = begin(82, 44, { gear: ['handheld'] })
  for (const col of [70, 78, 84, 92, 100]) {
    w.call('bell', land.left + col * 16, land.top + 42 * 16, null, 480)
    wait(6)
  }
  assert.ok(!on('heart'))
  w.call('tune:amethyst', h.x, h.y - 20, null, 260)
  wait(8)
  assert.ok(!on('heart'))
})

// The Canon. Its door stands open, and she starts between the two stones.
const canon = { found: ['on:mines/canon'] }
test('The Canon: the mouth sings the first part again while she runs to the second', () => {
  for (const [first, second, pause] of [
    [8, 32, 2.8],
    [32, 8, 5.2],
  ]) {
    const { go, run, w, h, wait, on } = begin(20, 56, canon)
    go(first)
    run('use', 1)
    const began = w.time
    go(second)
    wait(began + pause - w.time)
    run('use', 1)
    wait(4)
    assert.ok(on('plug'), `first the stone at ${first}`)
    // And there is a way down now.
    go(28.8)
    wait(1.5)
    assert.ok(h.y >= at(0, 60).y, `${first}: ${colOf(h.x)}, ${(h.y - def.at[1]) / 16}`)
  }
})

test('The Canon: running as fast as she can is too early', () => {
  const { go, run, wait, on } = begin(20, 56, canon)
  go(8)
  run('use', 1)
  go(32)
  run('use', 1)
  wait(7)
  assert.ok(!on('plug'))
})
test('The Canon: who strikes the low stone as the sound of the other goes by hears both out of one mouth', () => {
  const { go, run, wait, on } = begin(20, 56, canon)
  go(32)
  run('use', 1)
  go(8.2)
  wait(0.4)
  run('use', 1)
  wait(5)
  assert.ok(on('plug'))
})

// Quicker Wet. From the needle on the shore down to the stump on the bottom.
function pool(game, when) {
  const { go, run, w, h, land, on } = game
  go(127.6)
  run('use', 1)
  const began = w.time
  const goal = { x: land.left + 134.2 * 16, y: land.top + 52.6 * 16 }
  run('', 720, () => {
    run([h.x < goal.x ? 'right' : '', h.y < goal.y ? 'down' : ''].filter(Boolean).join('+'), 1)
    return Math.abs(h.x - goal.x) < 14 && h.y > goal.y - 8
  })
  const down = w.time - began
  run('', ticks(Math.max(0, when - down)))
  run('use', 1)
  run('', ticks(4))
  return { down, solved: on('grate') }
}
test('Quicker Wet: the stump under water is struck as the slow ring crosses the white one', () => {
  const { down, solved } = pool(begin(123, 46), 1.78)
  assert.ok(down < 1.75, `she is down there after ${down}`)
  assert.ok(solved)
})
test('Quicker Wet: too early and too late nothing opens', () => {
  assert.ok(!pool(begin(123, 46), 1.2).solved || pool(begin(123, 46), 0).down > 1.4)
  assert.ok(!pool(begin(123, 46), 2.4).solved)
})

// A Touch Late.
function late(game) {
  const { go, run, wait } = game
  go(128)
  run('use', 1)
  // She strikes the stump out of her run, from as far as she can reach it.
  const stump = game.land.things.find((it) => it.voice === 'low' && Math.abs(colOf(it.x) - 156.5) < 1)
  // One step up, to the boards of the station.
  go(141)
  run('right', 700, () => {
    if (game.w.target(game.h)?.it !== stump) return false
    run('right+use', 1)
    return true
  })
  assert.ok(stump.rang > 0)
  wait(3)
}
test('A Touch Late: without a wire even a perfect run is late', () => {
  const game = begin(133, 36, { gear: ['cable'] })
  late(game)
  assert.ok(!game.on('wire'))
})
test('A Touch Late: with her cable from horn to horn it is in time, and what sat in the cupboard comes', () => {
  const game = begin(145, 36, { gear: ['cable'] })
  const { go, run, on, wait, w, thing } = game
  go(149.9)
  run('use', 1)
  go(154.4)
  run('use', 1)
  assert.ok(w.gear.tools.cable.far(thing('horn-stump')) === thing('horn-stone'))
  late(game)
  assert.ok(on('wire'))
  go(151)
  run('down', ticks(4))
  wait(1)
  assert.ok(w.found.has('square:mines-4'))
})

// The Fifth Cup.
const heard = (row) => row.dents.map((one) => one.voice).join()
function setDown(game, col) {
  const { go, run, h, wait } = game
  // It comes to stand one step before her.
  go(col - 1.1)
  run('right', 2)
  wait(0.1)
  assert.ok(game.w.carried)
  run('use', 1)
  // The sound goes to the door, and then it writes for 3.6 seconds.
  wait(6.5)
  return colOf(h.x)
}
test('Where Would You Have to Stand: right of the low stone the answers fall under their pins', () => {
  const game = begin(123, 68)
  const { go, run, on, thing, w, wait } = game
  const [bell, row] = [thing('hand-bell'), thing('first-row')]
  go(125)
  run('use', 1)
  assert.ok(w.carried === bell)
  setDown(game, 133)
  assert.equal(row.dents.length, 3)
  assert.ok(row.dents[0].at < 0.1, 'the bell stood in the way of its own answer')
  assert.ok(!on('ledger'))
  go(colOf(bell.x))
  run('use', 1)
  assert.ok(w.carried === bell)
  setDown(game, 138.3)
  assert.equal(heard(row), 'low,middle,high')
  assert.ok(on('ledger'), JSON.stringify(row.dents.map((one) => one.at)))
  assert.ok(!on('cup'))
  // The rope behind the door leads up.
  go(157.5)
  wait(0.2)
})
test('The Second Row: with the low stone under felt, from the shelf', () => {
  const game = begin(130, 74)
  const { go, run, on, thing, w, h, land, wait } = game
  const [bell, cushion, low] = [thing('hand-bell'), thing('cushion'), thing('cup-low')]
  const lay = (it, col, row) => {
    Object.assign(it, { homeX: land.left + col * 16, homeY: land.top + row * 16, placed: null })
    it.kind.start(it, w)
  }
  // On the shelf without the cushion the low one is heard, and nothing opens.
  const upThere = () => {
    lay(bell, 143, 68)
    Object.assign(h, { x: land.left + 143 * 16, y: land.top + 68 * 16, vx: 0, vy: 0 })
    run('', 100)
    run('use', 1)
    assert.ok(w.carried === bell)
    setDown(game, 144.7)
  }
  upThere()
  assert.ok(!on('cup'))
  Object.assign(h, { x: land.left + 132 * 16, y: land.top + 74 * 16, vx: 0, vy: 0 })
  lay(cushion, 132.5, 74)
  run('', 400)
  run('use', 1)
  assert.ok(w.carried === cushion)
  go(136)
  run('use', 1)
  assert.ok(low.has === cushion)
  upThere()
  assert.equal(heard(thing('second-row')), 'middle,high')
  assert.ok(on('cup'), JSON.stringify([colOf(bell.x), thing('second-row').dents.map((one) => one.at)]))
  // She can have the cushion back.
  Object.assign(h, { x: land.left + 136 * 16, y: land.top + 74 * 16, vx: 0, vy: 0 })
  wait(1)
  run('use', 1)
  assert.ok(w.carried === cushion && !low.has)
})

// Tuesday's Knock.
test('Long, short, long is all that counts', () => {
  const knocks = (...gaps) => gaps.reduce((all, gap) => [...all, all.at(-1) + gap], [5])
  for (const right of [
    [0.7, 0.4, 0.7],
    [1.5, 0.9, 1.3],
    [0.35, 0.2, 0.3],
  ])
    assert.ok(likeTuesday(knocks(...right)))
  for (const wrong of [
    [0.5, 0.5, 0.5],
    [0.4, 0.7, 0.4],
    [0.7, 0.4],
    [0.7, 0.4, 0.4],
    [2, 0.4, 0.7],
  ])
    assert.ok(!likeTuesday(knocks(...wrong)))
})
function knock(game, gaps) {
  const { run, wait } = game
  run('use', 1)
  for (const gap of gaps) {
    wait(gap)
    run('use', 1)
  }
  wait(6)
}
test("Tuesday's Knock: the boards are taken down for four knocks in the right time", () => {
  const game = begin(16, 30)
  const { go, on } = game
  go(13.6)
  knock(game, [0.5, 0.5, 0.5])
  assert.ok(!on('tuesday'))
  knock(game, [])
  assert.ok(!on('tuesday'))
  knock(game, [0.8, 0.4, 0.8])
  assert.ok(on('tuesday'))
  go(7)
})
