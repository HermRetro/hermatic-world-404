import assert from 'node:assert/strict'
import test from 'node:test'
import { lane } from '../../helpers/lane.mjs'
import { at } from '../../../src/lands/kit/place.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { stone } from '../../../src/lands/kit/parts/loads/stone.js'

// Built ground, whose steps are not smoothed: from column 30 on it lies so many squares higher.
const step =
  (high = 1) =>
  (c, r) =>
    r >= (c >= 30 ? 20 - high : 20) ? '=' : '.'

// Runs and tells how she got there: steps of the clock without ground and without way, the greatest jump of her
// height from one to the next, her least speed, and how often she came down on something.
function watch(game, keys, ticks, until) {
  const { h, run } = game
  const seen = { air: 0, stood: 0, leap: 0, slowest: Infinity, landed: 0 }
  let last = [h.x, h.y]
  run(keys, ticks, () => {
    if (!h.ground) seen.air++
    if (h.x === last[0]) seen.stood++
    if (h.landing > 0.07) seen.landed++
    assert.equal(h.y, Math.round(h.y))
    seen.leap = Math.max(seen.leap, Math.abs(h.y - last[1]))
    seen.slowest = Math.min(seen.slowest, Math.abs(h.vx))
    last = [h.x, h.y]
    return until?.()
  })
  return seen
}
const smooth = ({ air, landed, leap }, most = 3) =>
  assert.ok(!air && !landed && leap <= most, JSON.stringify({ air, landed, leap }))

test('She runs up a step of one square and down again without a stop and without a fall', () => {
  const game = lane(step(), { col: 24 })
  for (let ticks = 0; ticks < 12; ticks++) {
    game.back()
    game.run('right', 20 + ticks)
    const up = watch(game, 'right', 80)
    smooth(up)
    assert.equal(up.stood, 0)
    assert.ok(up.slowest > 190, String(up.slowest))
    assert.equal(game.up(), 16)
    game.run('left', 12 + ticks)
    const down = watch(game, 'left', 90)
    smooth(down)
    assert.equal(down.stood, 0)
    assert.equal(game.up(), 0)
  }
})

test('From wherever she stands before it, also right against it, she gets up', () => {
  const game = lane(step(), { col: 24 })
  for (let off = 0; off < 20; off++) {
    game.back()
    game.h.x = game.x(30) - 8 - off
    smooth(watch(game, 'right', 40))
    assert.equal(game.up(), 16, String(off))
  }
})

test('Two squares stop her as ever', () => {
  const game = lane(step(2), { col: 26 })
  game.run('right', 100)
  assert.equal(game.up(), 0)
  assert.equal(game.h.against, 1)
})

test('Whenever she lets go on a step she comes to stand on one of its two floors', () => {
  const game = lane(step(), { col: 26 })
  for (const crawl of ['', '+down'])
    for (let ticks = 1; ticks < 90; ticks++) {
      game.back()
      game.run('right' + crawl, ticks)
      smooth(watch(game, '', 30))
      assert.ok([0, 16].includes(game.up()), ticks + crawl + ': ' + game.up())
      assert.equal(game.h.stair ?? null, null)
    }
})

test('Turning round halfway puts her down again', () => {
  const game = lane(step(), { col: 26 })
  let halfway = 0
  for (let ticks = 1; ticks < 45; ticks++) {
    game.back()
    game.run('right', ticks)
    if (game.up() % 16) halfway++
    smooth(watch(game, 'left', 40))
    assert.equal(game.up(), 0)
  }
  assert.ok(halfway > 1)
})

test('Crawling she goes up and down as well, and slower', () => {
  // Two open rows over either floor.
  const low = lane((c, r) => (step()(c, r) === '=' || r < (c >= 28 ? 17 : 18) ? '=' : '.'), { col: 26 })
  const { h, run } = low
  h.low = true
  run('down', 20)
  const up = watch(low, 'right+down', 250, () => h.x > low.x(32))
  smooth(up, 1)
  assert.ok(h.low)
  assert.equal(low.up(), 16)
  smooth(
    watch(low, 'left+down', 250, () => h.x < low.x(28)),
    3,
  )
  assert.equal(low.up(), 0)
})

test('With a crate or a stone on her head she goes up and down', () => {
  for (const load of [crate(), stone()]) {
    const game = lane(step(), { col: 26, load: { ...load } })
    smooth(watch(game, 'right', 120))
    assert.equal(game.up(), 16)
    assert.ok(game.w.carried)
    smooth(watch(game, 'left', 120))
    assert.equal(game.up(), 0)
  }
})

test('Under a roof that is too low for her, or for her load, the step stops her', () => {
  const under = (rows) => (c, r) => (step()(c, r) === '=' || (c >= 26 && r < 19 - rows) ? '=' : '.')
  const free = lane(under(3), { col: 24 })
  free.run('right', 100)
  assert.equal(free.up(), 16)
  const low = lane(under(2), { col: 24 })
  low.run('right', 100)
  assert.equal(low.up(), 0)
  assert.equal(low.h.against, 1)
  // There is room for her alone, and for the crate on the floor below.
  const laden = lane((c, r) => (step()(c, r) === '=' || r < (c >= 26 ? 16 : 15) ? '=' : '.'), {
    col: 24,
    load: { ...crate(), h: 24 },
  })
  laden.run('right', 100)
  assert.equal(laden.up(), 0)
})

test('Things still stop her: a crate on the floor, and one on the step', () => {
  for (const [col, row, up] of [
    [27, 19, 0],
    [30, 18, 0],
    [33, 18, 16],
  ]) {
    const game = lane(step(), { col: 24, things: [at(col, row, { id: 'box', ...crate() })] })
    game.run('right', 150)
    assert.equal(game.up(), up, String(col))
    assert.ok(game.h.x < game.x(col), String(col))
    assert.equal(game.h.against, 1)
  }
})

test('She does not walk into thorns on a step, nor up over a gap', () => {
  const thorns = lane((c, r) => (c >= 30 && r === 18 ? '^' : step()(c, r)), { col: 24 })
  thorns.run('right', 100)
  assert.equal(thorns.up(), 0)
  assert.ok(!thorns.events.includes('rewind'))
  const gap = lane((c, r) => (c === 29 && r < 24 ? '.' : step()(c, r)), { col: 24 })
  gap.run('right', 150)
  assert.ok(gap.up() < 0)
})

test('Turned upside down it is the same on the ceiling', () => {
  const game = lane((c, r) => (r <= (c >= 30 ? 11 : 10) || r >= 25 ? '=' : '.'), { col: 24, floor: 25 })
  const { h, run, y, x } = game
  h.turned = true
  Object.assign(h, { x: x(24), y: y(11), ground: null })
  run('', 10)
  assert.ok(h.ground)
  assert.equal(h.y, y(11))
  smooth(watch(game, 'right', 100))
  assert.equal(h.y, y(12))
  smooth(watch(game, 'left', 100))
  assert.equal(h.y, y(11))
})

test('She runs up and down five steps at full speed', () => {
  const stairs = (c, r) => (r >= 20 - Math.min(5, Math.max(0, c - 29)) ? '=' : '.')
  const game = lane(stairs, { col: 24 })
  game.run('right', 12)
  const from = game.h.x
  const up = watch(game, 'right', 110)
  smooth(up)
  assert.equal(game.up(), 80)
  assert.ok(up.slowest > 190, String(up.slowest))
  assert.ok(game.h.x - from > 110 * 1.62, String(game.h.x - from))
  smooth(watch(game, 'left', 130))
  assert.equal(game.up(), 0)
})

test('At every moment of a step she can jump, and never higher than from its top', () => {
  const game = lane(step(), { col: 26 })
  let halfway = 0
  for (let ticks = 1; ticks < 60; ticks++) {
    game.back()
    game.run('right', ticks)
    const from = game.up()
    if (from % 16) halfway++
    let best = 0
    game.run('right+jump', 60, () => void (best = Math.max(best, game.up())))
    assert.ok(best - from > 58 && best <= 16 + 63, ticks + ': ' + from + ' ' + best)
  }
  assert.ok(halfway > 1)
})

test('Down does not drop her through a step, and from boards she comes down softly', () => {
  const game = lane((c, r) => (r >= 20 ? '=' : c < 30 && c > 20 && r === 19 ? '-' : '.'), {
    col: 26,
    floor: 19,
  })
  for (let ticks = 1; ticks < 40; ticks++) {
    game.back()
    game.run('right', ticks)
    if (!game.h.stair) continue
    game.run('down', 2)
    smooth(watch(game, '', 30))
  }
  game.back()
  smooth(watch(game, 'right', 120))
  assert.equal(game.up(), -16)
})

test('Wading she goes up and down under water as on dry ground', () => {
  const game = lane((c, r) => (step()(c, r) === '=' ? '=' : r === 19 ? '~' : '.'), { col: 26 })
  smooth(watch(game, 'right', 150))
  assert.equal(game.up(), 16)
  smooth(watch(game, 'left', 150))
  assert.equal(game.up(), 0)
  assert.ok(!game.h.swimming)
})

test('Over a hole before the lower floor the step leads nowhere: whenever she lets go she comes to stand or falls', () => {
  const game = lane((c, r) => (r >= (c < 30 ? 19 : c === 30 ? 99 : 20) ? '=' : '.'), {
    col: 26,
    floor: 19,
  })
  let fell = 0
  for (const crawl of ['', '+down'])
    for (let ticks = 20; ticks < (crawl ? 140 : 80); ticks++) {
      game.back()
      game.run('right' + crawl, ticks)
      assert.ok(!game.h.stair, 'on a line over the hole after ' + ticks + crawl)
      game.run('', 200)
      if (game.up() < -16 * 5) fell++
      else assert.ok([0, -16].includes(game.up()), ticks + crawl + ': ' + game.up())
    }
  assert.ok(fell > 5, String(fell))
})

test('If the ground before a step goes while she sinks to it, she falls', () => {
  const flap = {
    kind: {
      paint() {},
      box: ({ x, y, open }) => (open ? null : { left: x - 8, right: x + 4, top: y - 16, bottom: y }),
    },
    w: 16,
    h: 16,
  }
  const draw = (c, r) => (r >= (c < 30 ? 19 : c === 30 ? 99 : 20) ? '=' : '.')
  const game = lane(draw, { col: 26, floor: 19, things: [at(30, 20, { id: 'flap', ...flap })] })
  const it = game.land.things.find((one) => one.name === 'flap')
  let halfway = 0
  for (let ticks = 20; ticks < 140; ticks++) {
    it.open = false
    game.back()
    game.run('right+down', ticks)
    const { stair, x } = game.h
    it.open = true
    if (!stair || Math.abs(x - game.x(30) - 8) > 2) continue
    halfway++
    game.run('', 200)
    assert.ok(game.up() < -16 * 5, ticks + ': ' + game.up())
  }
  assert.ok(halfway > 1, String(halfway))
})

test('A slope that begins on the step itself takes her on', () => {
  const slope = (c, r) => (c >= 30 && c < 33 && r === 48 - c ? '/' : null)
  const draw = (c, r) => slope(c, r) ?? (r >= (c < 30 ? 20 : c < 33 ? 49 - c : 16) ? '=' : '.')
  const game = lane(draw, { col: 25 })
  for (const crawl of ['', '+down']) {
    game.back()
    smooth(watch(game, 'right' + crawl, crawl ? 300 : 90))
    assert.equal(game.up(), 64)
    smooth(watch(game, 'left' + crawl, crawl ? 300 : 100))
    assert.equal(game.up(), 0)
  }
})
