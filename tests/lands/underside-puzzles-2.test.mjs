import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'

// The second half of the riddles, played with keys: the wrong iron, Lost Property, high water, the moon, and the
// fire nobody lit.
const [left, top] = [1200, 2564]
const x = (col) => left + 16 * col + 8
const y = (row) => top + 16 * row
const col = (h) => (h.x - left) / 16
const row = (h) => (h.y - top) / 16
const where = (h) => col(h).toFixed(1) + ',' + row(h).toFixed(1) + (h.turned ? ' turned' : '')

/** Her in the middle of a column with her feet at the upper edge of a row; `turned` she hangs from there. */
function at(c, r, { turned = false, ...more } = {}) {
  const game = open('underside', { x: x(c), y: y(r), ...more })
  Object.assign(game.h, { x: x(c), y: y(r), vx: 0, vy: 0, ground: null, turned, lastFloor: y(r) })
  const { h, w, run } = game
  /** Walks to the middle of a column. */
  const go = (c, ticks = 600) => {
    const way = x(c) > h.x ? 1 : -1
    const there = run(way > 0 ? 'right' : 'left', ticks, () => (h.x - x(c)) * way >= 0)
    run('', 6)
    return there
  }
  /** The same game, saved here and loaded again: she stands where she is told to. */
  const reload = (c, r, more) =>
    at(c, r, { found: [...w.found], kept: structuredClone(w.memories().kept.underside), ...more })
  return { ...game, go, reload }
}

// ---- 5.7

test('With the iron of the other side she reaches the shelf, and turned over by the shower she never gets it there', () => {
  // From the board into the bath pool with it, and out of the ceiling below.
  const { h, w, run, go, thing } = at(145, 14)
  run('', 30)
  const iron = thing('iron')
  go(147)
  run('use', 3)
  assert.ok(w.carried === iron && !iron.turned)
  go(133)
  run('down', 200, () => h.turned)
  run('', 60)
  run('right+jump', 200, () => !!h.ground && col(h) > 136.5)
  go(142)
  assert.ok(w.carried === iron && h.turned && iron.turned && row(h) === 19, where(h))
  run('down', 30)
  run('down+use', 2)
  run('', 60)
  assert.ok(
    !w.carried && iron.turned && Math.abs((iron.y - iron.h - top) / 16 - 19) < 0.1,
    'it lies on the ceiling',
  )
  // On through the water: upright on the right.
  go(152)
  run('', 120)
  assert.ok(!h.turned && row(h) === 34, where(h))
  // However often she showers, on its left she is turned.
  for (let n = 0; n < 6; n++) {
    go(145)
    run('', 90)
    assert.ok(h.turned, 'left ' + n + ': ' + where(h))
    go(153)
    run('', 90)
    assert.ok(!h.turned, 'right ' + n + ': ' + where(h))
  }
  // With the water held back she walks past it as she is.
  go(152)
  run('use', 3)
  assert.ok(w.on(thing('shower').land, 'shower-off'))
  run('', 30)
  go(145)
  assert.ok(!h.turned && row(h) === 35, where(h))
  run('', 120 * 7)
  assert.ok(!w.on(thing('shower').land, 'shower-off'), 'and it runs again')
  go(152)
  run('', 120)
  assert.ok(h.turned && row(h) < 19.2, 'on the ceiling at the right: ' + where(h))
  go(142)
  run('', 60)
  assert.ok(!h.turned && row(h) === 23, 'on the gallery: ' + where(h))
  run('use', 3)
  assert.ok(w.carried === iron && iron.turned && !h.turned, 'the iron pulls up')
  // Off the gallery, over the pool in one long leap, and up to the paper.
  go(134)
  run('', 200)
  run('left+jump', 60)
  run('left', 200, () => col(h) < 125.6)
  run('', 200)
  run('jump', 50)
  run('left+jump', 80)
  run('', 100)
  assert.equal(row(h), 29, 'on the shelf: ' + where(h))
  go(122)
  run('use', 2)
  assert.ok(w.paper && w.found.has('page:ticket') && w.carried === iron, 'and reads the ticket')
})

test('Without the iron the shelf is out of her reach, and upright the iron only makes her heavier', () => {
  const { h, w, run, thing } = at(124.5, 34)
  const highest = () => {
    let most = h.y
    run('', 30)
    run('jump', 1)
    for (let n = 0; n < 200; n++) {
      run(n < 40 ? 'jump' : 'left')
      most = Math.min(most, h.y)
    }
    return (y(34) - most) / 16
  }
  const free = highest()
  assert.ok(free < 4, free)
  Object.assign(h, { x: x(124.5), y: y(34), vx: 0, vy: 0 })
  const iron = thing('iron')
  w.gear.tools.carry.lift(iron)
  assert.ok(highest() < free)
  assert.ok(row(h) > 33)
})

test('The iron comes home to its board from wherever she leaves it', () => {
  for (const [c, r, turned] of [
    [122, 29, false],
    [142, 19, true],
    [130, 36, false],
    [100, 40, false],
  ]) {
    const { w, run, thing, reload } = at(c, r, { turned })
    const iron = thing('iron')
    const home = [iron.x, iron.y]
    w.turn(iron, turned)
    w.gear.tools.carry.lift(iron)
    run('', 20)
    run('down+use', 2)
    run('', 60)
    const again = reload(147, 14)
    assert.deepEqual([again.thing('iron').x, again.thing('iron').y], home)
    assert.ok(!again.thing('iron').turned)
  }
})

// ---- 5.8

/** Turns the three wheels to a number, standing before each. */
function dial(game, text) {
  const { h, run, thing } = game
  for (const [n, digit] of [...text].entries()) {
    const wheel = thing('drawers-wheel-' + n)
    const way = wheel.x > h.x ? 'right' : 'left'
    run(way, 200, () => Math.abs(h.x - wheel.x) < 2)
    run('', 20)
    for (let i = 0; i < 10 && thing('drawers').digits[n] !== Number(digit); i++) {
      run('use', 2)
      run('', 14)
    }
    assert.equal(thing('drawers').digits[n], Number(digit))
  }
}
/** Goes to the drawers and pulls. */
function pull({ h, run, thing }) {
  const front = thing('drawers-front')
  run(front.x > h.x ? 'right' : 'left', 200, () => Math.abs(h.x - front.x) < 2)
  run('', 20)
  run('use', 2)
  run('', 200)
}

test('981 opens the drawer with the odd thing for good, 186 only the one with the sock', () => {
  const game = at(150, 14)
  game.run('', 20)
  dial(game, '186')
  pull(game)
  assert.ok(!game.w.found.has('odd:underside') && !game.w.kept(game.thing('drawers')))
  assert.equal(game.thing('drawers').out.sock, 1)
  dial(game, '404')
  pull(game)
  assert.ok(!game.w.kept(game.thing('drawers')), 'a polite click')
  dial(game, '981')
  pull(game)
  assert.ok(game.w.kept(game.thing('drawers')))
  const again = game.reload(150, 14)
  again.run('', 30)
  assert.ok(again.w.kept(again.thing('drawers')))
  // Loaded before she took it out, it still lies there.
  again.run('right', 60)
  again.run('left', 40)
  assert.ok(again.w.found.has('odd:underside'))
})

// ---- 5.9

const water = (game) => (game.thing('night').level - top) / 16

test('The tune brings the night water up to the cave, and the square comes along from there only', () => {
  const game = at(121, 51, { gear: ['handheld'], found: ['tape:tide'] })
  const { h, w, run, go, thing } = game
  run('', 60)
  // From the rock she calls it: it hears her, and does not come.
  go(123)
  run('', 30)
  run('down', 400)
  assert.ok(!w.kept(thing('underside-2')), 'not over the water')
  run('use', 4)
  run('', 30)
  run('use', 6)
  run('', 500)
  assert.ok(w.on(game.land, 'tide'))
  run('right', 700, () => col(h) > 133)
  run('down', 500)
  assert.ok(row(h) === 48 && w.found.has('square:underside-2'), where(h))
  // Whoever stays too long drops out of it.
  run('', 120 * 20)
  assert.ok(!w.on(game.land, 'tide') && water(game) > 52)
  run('left', 400)
  assert.ok(h.swimming && col(h) < 126, where(h))
})

test('Without the tide she does not reach the cave', () => {
  for (const from of [123, 126, 128]) {
    const { h, run } = at(from, 51)
    run('', 60)
    for (let n = 0; n < 900; n++) {
      run(n % 90 < 60 ? 'right+jump' : 'right')
      assert.ok(col(h) < 131.2 || row(h) > 48.5, where(h))
    }
    assert.ok(col(h) > 131, 'she has been under it: ' + where(h))
  }
})

test('The raised moon holds the water up, and a while longer once it goes down', () => {
  const game = at(85, 15, { kept: { stones: 3 } })
  const { run, land, w, thing } = game
  run('', 120 * 6)
  assert.equal(land.state.hoist, 1)
  assert.ok(w.on(land, 'tide') && Math.abs(water(game) - 47) < 0.3, String(water(game)))
  // One of the stones is taken out.
  const stone = thing('stone-2')
  w.gear.tools.carry.lift(stone)
  run('', 60)
  run('right', 60)
  assert.ok(w.carried === stone && row(game.h) === 45, 'on the pier: ' + where(game.h))
  run('down+use', 2)
  run('', 120 * 7)
  assert.ok(land.state.hoist < 0.03, 'only the weight of one is left')
  assert.equal(land.kept.stones, 1)
  assert.ok(w.on(land, 'tide'), 'the water waits a while')
  run('', 120 * 20)
  assert.ok(!w.on(land, 'tide') && water(game) > 52)
})

// ---- 5.10

test('A stone from the lake, a splash and herself bring up the moon, for good', () => {
  const game = at(104, 31, { turned: true })
  const { h, w, run, go, land, thing } = game
  const stone = thing('stone-1')
  run('', 60)
  run('left', 60, () => Math.abs(h.x - stone.x) < 3)
  for (let n = 0; n < 60 && w.target(h)?.it !== stone; n++) run('down')
  run('use', 3)
  run('', 60)
  assert.ok(
    w.carried === stone && stone.turned && Math.abs(row(h) - 28) < 0.2,
    'on the middle of the lake: ' + where(h),
  )
  // Up the ramp, along the lower shore, and off its edge: up the shaft and through the boards of the basket.
  run('left', 1200, () => col(h) < 87)
  run('', 400)
  assert.ok(h.turned && row(h) < 9.1, 'on the ceiling over the basket: ' + where(h))
  go(86)
  run('down+use', 3)
  run('', 60)
  assert.ok(stone.turned && !w.carried && land.state.hoist === 0, 'nothing lies in the basket')
  // Through the falls to the bath house, upright, and back with a bucket, turned over with it.
  const bucket = thing('bucket-floor')
  go(126, 1500)
  run('use', 3)
  assert.ok(w.carried === bucket && !h.turned, where(h))
  go(122)
  run('left+jump', 60)
  go(89, 1500)
  // One step over the edge of the rock, to the stone.
  run('left+jump', 60, () => col(h) < 87.6)
  run('', 80)
  assert.ok(w.carried === bucket && bucket.full && bucket.turned && h.turned)
  run('', 20)
  run('up+use', 3)
  run('right', 60)
  run('', 200)
  assert.ok(!stone.turned && stone.under === thing('basket'), 'the stone lies in the basket')
  run('', 120)
  assert.ok(land.state.hoist > 0 && land.state.hoist < 0.03, 'which only gives a little')
  assert.equal(land.kept.stones, 1)

  // She saves, goes away, and comes back by the cave another day: the stone is still there.
  const later = game.reload(90, 14)
  later.run('', 60)
  later.run('left+jump', 90, () => col(later.h) < 86)
  later.run('', 60)
  later.run('', 120 * 14)
  assert.ok(Math.abs(row(later.h) - 45) < 0.1 && later.land.state.hoist === 1, 'beside the pier')
  const big = later.thing('big')
  assert.ok(later.w.found.has('on:underside/moon') && !big.turned)
  const ball = () => later.thing('moon').pools[0].ball
  const inside = () => Math.abs(big.x - ball().x) < 2 && Math.abs(big.y - 40 - ball().y) < 2
  assert.ok(inside(), 'in the middle of the moon')
  // She steps off, and it comes down again with the square in it.
  later.run('right', 90)
  later.run('', 120 * 9)
  assert.ok(later.land.state.hoist < 0.03 && inside())
  // The next day, from the reef under it.
  const last = later.reload(69, 51)
  last.run('', 30)
  last.run('jump', 80)
  last.run('', 60)
  last.run('down', 200, () => !!last.h.ground)
  assert.ok(last.h.turned && last.h.ground === last.thing('big'), 'on its lower face: ' + where(last.h))
  last.run('use', 3)
  assert.ok(
    last.run('', 120 * 40, () => last.w.found.has('on:road/home-underside')),
    'and home it goes',
  )
})

test('Whoever has never been turned over takes a stone of her own side out of the lake', () => {
  const { h, w, run, thing } = at(115, 24)
  run('left', 400, () => col(h) < 110.9)
  run('', 90)
  run('down', 60)
  run('use', 2)
  const stone = thing('stone-2')
  assert.ok(w.carried === stone && !stone.turned, 'it does not pull her up')
  run('', 120)
  assert.ok(!h.turned && Math.abs(row(h) - 28) < 0.1, 'she stands on the middle line: ' + where(h))
})

const basketWith = (stones, more = {}) => at(85, 15, { kept: { stones }, ...more })

test('Sitting down beside the stone under the bucket she falls into the basket with it, and off they go', () => {
  const { w, h, run, land, thing } = at(86, 9, { turned: true })
  const stone = thing('stone-1')
  w.turn(stone, true)
  w.gear.tools.carry.lift(stone)
  h.dir = -1
  run('', 40)
  run('down+use', 3)
  run('', 40)
  assert.ok(stone.turned && !w.carried)
  w.gear.tools.carry.lift(thing('bucket-ceiling'))
  run('up+use', 3)
  run('', 20)
  run('down', 240)
  assert.ok(
    !h.turned && !stone.turned && h.ground === thing('basket') && stone.under === h.ground,
    where(h),
  )
  run('', 120 * 14)
  assert.ok(land.state.hoist === 1 && w.found.has('on:underside/moon'))
})

test('Whoever steps out halfway only lets the moon sink again', () => {
  const { h, run, land, w } = basketWith(1)
  assert.ok(run('', 120 * 9, () => land.state.hoist > 0.5))
  // The stone lies on that side; she has to hop over it.
  run('left+jump', 60)
  run('', 120 * 9)
  assert.ok(land.state.hoist < 0.03 && land.kept.stones === 1, String(land.state.hoist))
  assert.ok(!w.found.has('on:underside/moon') && (h.ground || h.swimming), where(h))
})

test('Two stones need nobody, and without motion it all happens just the same', () => {
  const { w, run, land, thing } = at(40, 42, { kept: { stones: 3 } })
  w.reduced = true
  assert.equal(land.state.hoist, 1, 'the moon is up when she comes')
  run('', 120 * 6)
  assert.ok(w.found.has('on:underside/moon'))
  const { ball } = thing('moon').pools[0]
  assert.ok(Math.abs(thing('big').y - 40 - ball.y) < 2 && !thing('big').turned)
})

test('Whoever swims in the moon while it rises stays whole, whichever way up she is', () => {
  for (const [c, r] of [
    [69, 43],
    [66, 46],
    [73, 41],
  ]) {
    const { h, w, run, land, thing } = at(c, r)
    run('', 30)
    const { load } = w
    w.load = (it) => (it === thing('basket') ? 3 : load.call(w, it))
    run('', 120 * 14)
    assert.equal(land.state.hoist, 1)
    assert.ok(w.found.has('on:underside/moon'))
    assert.ok(h.swimming || h.ground, where(h))
    // And she gets out of it again.
    if (!h.turned) run('down', 60)
    assert.ok(
      run('right+jump', 120 * 6, () => !h.swimming),
      where(h),
    )
  }
})

// ---- 5.11

test('Whoever walks on while the basket goes down stands before the fire nobody lit, and finds out what the stars are', () => {
  const { h, w, run, thing } = basketWith(1)
  assert.ok(
    run('right', 120 * 9, () => col(h) > 89),
    where(h),
  )
  run('right', 60, () => col(h) > 91.5)
  run('', 30)
  assert.equal(row(h), 22)
  const window = thing('back-window')
  assert.ok(!w.kept(window))
  run('down', 300)
  assert.ok(w.kept(window) && w.found.has('fire:underside-3') && window.part === 1, String(window.part))
  run('', 5)
  run('left', 40)
  run('', 200)
  assert.equal(window.part, 0, 'as she gets up the stars go out')
  // And out again by the way she came.
  run('left', 300, () => col(h) < 87)
  assert.ok(col(h) < 87, where(h))
})

test('Down the shaft beside the basket nobody gets in by falling', () => {
  for (let n = 0; n < 24; n++) {
    const { h, run, land } = at(80 + (n % 8), 10 - (n % 3))
    land.state.hoist = 1
    run('', n)
    run('right', 300, () => row(h) > 24)
    assert.ok(!(col(h) > 88 && row(h) > 17 && row(h) < 23), where(h))
  }
})

test('The telescope is turned with the arrows and put down with E or with a jump', () => {
  for (const key of ['use', 'jump']) {
    const { h, run, thing } = at(51, 34)
    const glass = thing('telescope')
    run('', 30)
    run('use', 2)
    run('', 60)
    assert.ok(h.hold && glass.open === 1)
    const [from, height] = glass.aim
    run('right', 120)
    run('up', 60)
    assert.ok(glass.aim[0] > from + 25 && glass.aim[1] < height - 10)
    assert.ok(Math.abs(col(h) - 51.5) < 0.1, 'she stands still')
    run(key, 2)
    run('', 60)
    assert.ok(!h.hold && glass.open === 0 && row(h) === 34)
  }
})

test('Whatever is thrown into the sky, the moon, the night water or the well is at home again later', () => {
  for (const [c, r, turned] of [
    [40, 38, false],
    [69, 43, true],
    [110, 55, false],
    [18, 3, true],
  ])
    for (const name of ['iron', 'stone-1', 'stone-2']) {
      const { w, h, run, thing } = at(c, r)
      const it = thing(name)
      run('', 5)
      w.gear.tools.carry.lift(it)
      run('', 5)
      w.turn(it, turned)
      run('use', 3)
      run('', 240)
      // She has gone far enough to see neither it nor its place. Out there is only sky, so she is held up in it.
      for (let n = 0; n < 120 * 6; n++) {
        Object.assign(h, { x: 1500, y: -400, vx: 0, vy: 0 })
        run('', 1)
      }
      const away = Math.hypot(it.x - it.homeX, it.y - it.homeY)
      assert.ok(away < 24, [name, c, r, turned, Math.round(away)].join(' '))
    }
})
