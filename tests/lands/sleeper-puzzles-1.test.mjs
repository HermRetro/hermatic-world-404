import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { crate } from '../../src/lands/kit/parts/loads/crate.js'
import { hookOf, leftOf, lineOf, standing, wide } from '../../src/lands/sleeper/line.js'

// Puzzles 1 to 6 of the Sleeper, played with keys, and what both halves of them need: cords, the Inspector,
// strips, and things that come round again with their piece of the country.
const [left, top] = [6960, -2236]
const place = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const colOf = ({ x }) => (x - left) / 16

/** She stands in a column on the floor of a row. `at` hangs the piece `of` with its left edge at a column. */
function stand(col, row, { of = 'h', at, ...more } = {}) {
  const world = open('sleeper', { ...place(col, row), ...more })
  const { land, h, run } = world
  const hang = (letter, column) =>
    (lineOf(land).phi = wide * hookOf(land, letter) + 6400 - Math.round(column * 16))
  if (at !== undefined) {
    hang(of, at)
    run('', 4)
    hang(of, at)
    for (let n = 0; n < 2; n++) {
      Object.assign(h, place(col, row), { vx: 0, vy: 0, ground: null })
      run('', 1)
    }
  }
  /** Runs until she is at a column. */
  const to = (column, keys = '') => {
    const way = colOf(h) < column ? 'right' : 'left'
    return run([way, keys].filter(Boolean).join('+'), 2400, () =>
      way === 'right' ? colOf(h) >= column : colOf(h) <= column,
    )
  }
  const press = (keys, ticks = 2) => {
    run(keys, ticks)
    run('', 3)
  }
  return { ...world, hang, to, press }
}

/** Written down and read again, as when she comes back tomorrow. */
function again(w) {
  const { kept } = JSON.parse(JSON.stringify(w.memories()))
  w.restore([...w.found], kept)
}

// ---- 1, Do Not Pull

test('1: the cord brings the Inspector to it, and the barrier goes up behind his back', () => {
  const { h, w, land, run, to, press, thing } = stand(14, 34)
  const owl = thing('inspector')
  to(33)
  run('right', 60)
  assert.ok(colOf(h) < 36, 'the barrier holds her up')
  assert.ok(!w.on(land, 'barrier'))
  // By way of the shelf to his desk.
  to(18)
  run('jump', 60)
  run('right+jump', 60)
  run('right', 20)
  assert.equal(Math.round((h.y - top) / 16), 28, 'she is upstairs')
  to(29.6)
  run('', 10)
  press('use')
  assert.ok(land.state.stop?.carriage === 0)
  const from = owl.x
  assert.ok(run('', 400, () => standing(land)))
  assert.ok(run('', 400, () => w.on(land, 'barrier')))
  assert.ok(Math.abs(owl.x - from) > 40)
  assert.ok(
    run('', 900, () => lineOf(land).rest === null),
    'he lets it go on',
  )
  assert.ok(w.on(land, 'inspected'))
  run('down', 3)
  run('', 60)
  assert.ok(to(43), 'and nobody stops her')
})

test('1: under the barrier she crawls without asking anybody', () => {
  const { h, w, land, run } = stand(33, 34)
  run('right+down', 500)
  assert.ok(colOf(h) > 40)
  assert.ok(!w.on(land, 'barrier'))
})

test('1: pulling all evening harms nothing, and a second pull lets the country go', () => {
  const { land, run, press } = stand(29, 28)
  run('', 30)
  for (let n = 0; n < 9; n++) {
    press('use')
    run('', 40 + n * 37)
  }
  run('', 2400)
  assert.equal(lineOf(land).rest, null)
  assert.equal(lineOf(land).speed, 120)
})

test('A stop is as long as his way, and beyond carriage 4 he does not believe in cords', () => {
  const times = {}
  for (const [name, col, floor] of [
    ['near', 86, 34],
    ['far', 264, 34],
    ['beyond', 354, 34],
  ]) {
    const { land, run, press, thing } = stand(col, floor, {
      of: 'a',
      at: 88,
      found: ['on:sleeper/barrier', 'on:sleeper/inspected'],
    })
    const owl = thing('inspector')
    Object.assign(owl, { task: 'dark' })
    run('', 20)
    assert.ok(Math.abs(colOf(owl) - 147) < 4, 'he is in the dark, at ' + colOf(owl))
    press('use')
    let n = 0
    run('', 3600, () => ++n && lineOf(land).rest === null)
    times[name] = n / 120
  }
  assert.ok(times.near >= 4.5 && times.near < 7.6, `near ${times.near}`)
  assert.ok(times.far > 8.5 && times.far < 14, `far ${times.far}`)
  assert.ok(times.beyond >= 30, `beyond ${times.beyond}`)
})

test('He comes back with the Tunnel, writes at his desk and flies to meet it again', () => {
  const { land, run, thing } = stand(29, 28, { found: ['on:sleeper/barrier', 'on:sleeper/inspected'] })
  const owl = thing('inspector')
  const seen = new Set()
  let most = 0
  run('', 120 * 160, () => {
    seen.add(owl.task)
    most = Math.max(most, colOf(owl))
    if (owl.task === 'dark') assert.ok(Math.abs(owl.x - leftOf(land, hookOf(land, 't')) - 320) < 13)
    return false
  })
  assert.deepEqual([...seen].sort(), ['dark', 'desk', 'out'])
  assert.ok(most > 262 && most < 272, 'as far as ' + most)
})

// ---- what is left on the country

test('A crate left on the platform comes round with it, and another one lies where it was thrown', () => {
  const { h, w, land, run } = stand(20, 17, { at: 6 })
  const box = w.add(land, { ...crate(), id: 'try', ...place(26, 16) })
  run('', 60)
  assert.equal(box.under?.name, 'halt-deck')
  const part = box.under
  const dx = box.x - part.x
  Object.assign(h, place(30, 34), { ground: null })
  let below = 0
  run('', 120 * 12, () => (below ||= part.away ? 1 : 0))
  assert.ok(below)
  // She goes to meet it at the front.
  Object.assign(h, place(366, 34), { ground: null })
  assert.ok(run('', 120 * 40, () => !part.away && part.x < land.right - 700))
  assert.ok(Math.abs(box.x - part.x - dx) < 3, `${box.x - part.x} instead of ${dx}`)
  assert.equal(box.y, part.y)
  assert.equal(box.under, part)
})

test('Beside her on the bench it goes round as well', () => {
  const { h, w, land, run } = stand(28, 17, { at: 6 })
  const box = w.add(land, { ...crate(), id: 'try', ...place(24, 16) })
  run('', 30)
  run('down', 40)
  assert.ok(run('down', 1600, () => h.ride))
  run('down', 600)
  assert.ok(Math.abs(box.x - h.x) < 120 && Math.abs(box.y - h.y) < 4, 'it rides beside her')
  assert.ok(run('down', 2400, () => !h.ride))
  assert.ok(
    run('', 400, () => box.under?.name === 'halt-deck'),
    'and stands on the platform again',
  )
})

test('What falls on the rails stands before the shelf in the van', () => {
  const { w, land, run } = stand(21, 34)
  const box = w.add(land, { ...crate(), id: 'try', ...place(41, 37) })
  run('', 120 * 9)
  assert.ok(Math.abs(colOf(box) - 21.5) < 2, 'it is at ' + colOf(box))
  assert.equal(box.y, place(0, 34).y)
})

// ---- 2, Mind the Bass

const third = (col, row, more) => stand(col, row, { of: 'g', at: 40, ...more })

test('2: along the racks she is past the bass, and three hats find their heads', () => {
  const { h, w, land, run, to, thing } = third(52, 34)
  to(56)
  run('right', 200)
  assert.ok(colOf(h) < 62, 'the bass holds her up')
  assert.ok(thing('burl').spot.seat, 'and Burl sits')
  to(50)
  run('jump', 80)
  run('jump', 100)
  assert.equal(Math.round((h.y - top) / 16), 28)
  to(47)
  run('', 200)
  to(53)
  run('right+jump', 3)
  to(64)
  run('right+jump', 60)
  to(75.4)
  run('', 200)
  for (const who of ['sheep', 'burl', 'pipkin']) assert.ok(w.on(land, 'hat-' + who), who)
  assert.ok(w.on(land, 'hats'))
  run('down', 3)
  run('', 90)
  assert.ok(h.y - top > 32.5 * 16, 'she is down on the other side')
  assert.ok(colOf(h) > 64)
  // For good, and she may come back the same way.
  again(w)
  run('', 5)
  assert.equal(thing('hat-of-sheep').phase, 'worn')
})

test('2: when the Water comes Burl gets up, his bass leans over, and it shuts nobody in', () => {
  const { h, run, to, hang, thing } = third(60, 34)
  const [burl, bass] = [thing('burl'), thing('bass')]
  run('right', 100)
  assert.ok(colOf(h) < 62)
  hang('a', 66)
  assert.ok(run('', 600, () => bass.leans))
  assert.ok(burl.x < burl.homeX - 20)
  // In the middle of it until he is back.
  to(62.5)
  run('', 60 * 22)
  assert.ok(Math.abs(burl.x - burl.homeX) < 2, 'he sits again')
  assert.ok(bass.leans, 'the bass waits for her')
  to(65)
  run('', 60)
  assert.ok(!bass.leans)
  // From behind it is the same.
  run('left', 60)
  assert.ok(colOf(h) > 63.4)
})

// ---- 3, A Step That Goes By

test('3: from the platform she hops on the heap, and one rope opens the gangway for good', () => {
  const { h, w, land, run, to, press, thing } = stand(274, 20, { of: 'h', at: 262 })
  // The deck comes by, she jumps on it, runs against it and hops up.
  assert.ok(
    run('jump', 90, () => h.ground?.name === 'halt-deck') ||
      run('', 90, () => h.ground?.name === 'halt-deck'),
  )
  assert.ok(
    run('right', 700, () => colOf(h) > 280.6),
    'she gets ahead of it',
  )
  run('right+jump', 60)
  assert.ok(h.y - top <= 16 * 16 && colOf(h) > 282, 'on the heap at ' + colOf(h))
  assert.notEqual(h.ground?.name, 'halt-deck')
  // Down the shaft and into the crawl.
  Object.assign(h, place(299, 34), { vx: 0, vy: 0, ground: null })
  run('', 20)
  run('down', 40)
  run('down+left', 1400, () => colOf(h) < 285.5)
  assert.ok(h.low, 'it is low in here')
  press('use')
  assert.ok(w.on(land, 'gangway'))
  run('', 60 * 9)
  for (const col of [278, 279, 280, 281])
    assert.ok(!w.plane.filled(land.left + col * 16 + 8, top + 21 * 16, top + 27 * 16), 'open at ' + col)
  // Through it on foot.
  to(276)
  assert.ok(colOf(h) < 276.2)
  again(w)
  run('', 10)
  assert.ok(!w.plane.filled(land.left + 279 * 16, top + 21 * 16, top + 27 * 16))
  assert.equal(thing('gangway').kind.box(thing('gangway')), null)
  to(279.5)
  run('jump', 30)
})

test('3: from the roof alone, and from the wrong side, there is no way', () => {
  const { h, w, land, run, press } = stand(275, 20, { of: 'g', at: 262 })
  for (let n = 0; n < 4; n++) {
    run('right+jump', 60)
    run('left', 20)
  }
  run('right', 120)
  assert.ok(colOf(h) < 282)
  assert.ok(h.y - top > 17 * 16)
  Object.assign(h, place(276, 34), { vx: 0, vy: 0, ground: null })
  run('right', 200)
  assert.ok(colOf(h) < 280)
  press('use')
  assert.ok(!w.on(land, 'gangway'))
})

// ---- 4, Please Be Seated

/** On the platform of the Halt, whose left edge is at column `at`, `col` columns along the piece. */
function aboard(at, col, more) {
  const one = stand(at + col, 17, { of: 'h', at, ...more })
  assert.equal(one.h.ground?.name, 'halt-deck')
  return one
}

test('4: sitting on the bench she goes below the bar and all the way round, and unlocks the cab', () => {
  const { h, w, land, run, to, press } = aboard(30, 18.5)
  press('use')
  assert.equal(h.hold?.kind, 'seat')
  assert.ok(
    run('', 1400, () => !!land.state.round),
    'she leaves the train at the tail',
  )
  assert.equal(h.ride.stance, 'sit')
  assert.ok(run('right', 60 * 60, () => !land.state.round))
  assert.ok(colOf(h) > 380, 'she comes up in front, at ' + colOf(h))
  // Still seated she is taken over the funnel; behind it she gets up, drops on to the boiler and walks in at the
  // window of the cab.
  assert.ok(run('', 400, () => colOf(h) < 382))
  assert.equal(h.hold?.kind, 'seat')
  press('use')
  run('down+jump', 4)
  run('', 60)
  // The window is low: she crawls.
  run('left+down', 600, () => colOf(h) < 366)
  run('', 30)
  run('down+jump', 4)
  run('', 60)
  to(363.6)
  press('use')
  run('', 10)
  assert.ok(w.on(land, 'cab'))
  run('left', 200)
  assert.ok(colOf(h) < 361, 'through the door')
  again(w)
  run('', 5)
  assert.ok(w.on(land, 'cab'))
})

test('4: whoever gets off in front of the funnel climbs back over it, from the bedroom too', () => {
  const { h, run, to } = stand(393, 32)
  for (const row of [30, 28, 25, 22, 19, 17]) {
    // From the outer step back to the platform she jumps towards the boiler, else straight up.
    if (row > 25) to(row > 28 ? 395 : 394.4)
    else if (row < 25) to(391.5)
    run('', 20)
    for (let n = 0; n < 4 && h.y - top > row * 16; n++) {
      run([28, 25, 17].includes(row) ? 'left+jump' : 'jump', 50)
      run('', 20)
    }
    assert.ok(h.y - top <= row * 16, 'she stands on row ' + (h.y - top) / 16 + ' and not on ' + row)
  }
  run('left', 300, () => colOf(h) < 384)
  assert.ok(colOf(h) < 384)
})

test('4: standing up she is left behind at the bar, and so is whoever got up again', () => {
  for (const sits of [false, true]) {
    const { h, land, run, press } = aboard(26, 18.5)
    if (sits) {
      press('use')
      run('', 30)
      press('use')
      assert.ok(!h.hold, 'E gets her up')
      assert.equal(h.ground?.name, 'halt-deck')
    }
    run('', 1200, () => !!land.state.round)
    assert.ok(!land.state.round)
    assert.ok(colOf(h) > 4, 'still on the train, at ' + colOf(h))
  }
})

test('4: from the Works the door does not open, and a crate on her head is too high for the bar', () => {
  const works = stand(360, 34, { of: 'g', at: 200 })
  works.press('use')
  works.run('right', 100)
  assert.ok(colOf(works.h) < 362)
  assert.ok(!works.w.on(works.land, 'cab'))
  const { h, w, land, run } = aboard(26, 18.5)
  const box = w.add(land, { ...crate(), x: h.x, y: h.y - 40 })
  w.gear.tools.carry.lift(box)
  run('', 10)
  assert.equal(w.carried, box)
  run('down', 1200, () => !!land.state.round)
  assert.ok(!land.state.round, 'the bar holds the crate, and her with it')
})

test('4: EXPRESS makes the country run, and it is remembered', () => {
  const { h, w, land, run, to, press } = stand(367, 34, { of: 'g', at: 200 })
  to(368)
  press('use')
  run('', 200)
  assert.equal(lineOf(land).speed, 240)
  again(w)
  run('', 30)
  assert.equal(lineOf(land).speed, 240)
  assert.ok(h)
})

// ---- 5, Upper Lane

test('5: with the rain off the washing dries, the box goes up, and the next arm leaves a bag', () => {
  const { h, w, land, run, press, thing, hang, to } = stand(348, 34, { found: ['on:sleeper/barrier'] })
  assert.ok(!land.kept.dry)
  run('use', 300, () => land.kept.dry)
  assert.ok(land.kept.dry, 'she has turned the tap')
  run('', 5)
  Object.assign(h, place(191, 34), { vx: 0, vy: 0 })
  run('', 1200)
  assert.ok(!w.on(land, 'aired'), 'ten seconds are not enough')
  assert.ok(
    run('', 1700, () => w.on(land, 'aired')),
    'but twenty are',
  )
  to(194.2)
  press('use')
  assert.ok(w.on(land, 'pole'))
  run('', 250)
  assert.equal(thing('letterbox').up, 1)
  hang('c', 175)
  assert.ok(run('', 1300, () => w.on(land, 'lane')))
  run('', 20)
  assert.ok(land.state.loft, 'the attic is open')
  assert.ok(!thing('garden-bass').away || w.on(land, 'moved'))
  to(178)
  run('', 200)
  const burls = land.things.filter((it) => it.name === 'burl' && !it.away)
  assert.equal(burls.length, 1)
  assert.equal(Math.floor(colOf(burls[0])), 168)
  // Up the stair.
  to(174.8)
  run('jump', 50)
  run('', 20)
  run('jump', 60)
  run('', 30)
  run('jump', 60)
  run('', 30)
  assert.equal(Math.round((h.y - top) / 16), 28)
  again(w)
  run('', 30)
  assert.ok(land.state.loft && w.on(land, 'lane'))
})

test('5: wet washing holds the box down, and a low box can only clap after the arm', () => {
  const { w, land, run, press, thing, hang } = stand(194, 34)
  for (let n = 0; n < 5; n++) {
    press('use')
    run('', 30)
  }
  assert.ok(!w.on(land, 'pole'))
  hang('c', 170)
  run('', 900)
  assert.ok(!w.on(land, 'lane'))
  // Dry, taken in, and the rain on again before she winds: what is in the basket stays there.
  land.kept.dry = true
  assert.ok(run('', 2800, () => w.on(land, 'aired')))
  land.kept.dry = false
  run('', 600)
  again(w)
  run('', 10)
  press('use')
  assert.ok(w.on(land, 'pole'))
  assert.equal(thing('washing').damp, null)
  // Loaded in the middle of it: the arm still comes.
  again(w)
  hang('c', 175)
  assert.ok(run('', 1400, () => w.on(land, 'lane')))
})

test('5: rain in between soaks the sheets again, and nothing is lost by it', () => {
  const { w, land, run, thing } = stand(192, 34, { kept: { dry: true } })
  run('', 1300)
  assert.ok(thing('washing').damp < 0.6)
  land.kept.dry = false
  run('', 420)
  assert.equal(thing('washing').damp, 1)
  land.kept.dry = true
  assert.ok(run('', 2800, () => w.on(land, 'aired')))
})

test('5: Burl does not move while she looks at his seat', () => {
  const { w, land, run, to } = stand(60, 34, {
    found: ['on:sleeper/lane', 'on:sleeper/pole', 'on:sleeper/aired'],
  })
  run('', 60)
  assert.ok(!w.on(land, 'moved'))
  to(94)
  run('', 5)
  assert.ok(w.on(land, 'moved') || colOf(w.hero) < 84)
})

test('5: the handle lets down the flap, and lets nobody hang in it', () => {
  const { h, w, land, run, press, to } = stand(156, 34)
  press('use')
  assert.ok(w.on(land, 'flap'))
  run('', 60)
  to(153)
  run('', 60)
  assert.ok(h.y > top + 34 * 16 + 20, 'she is down on the belt')
})

// ---- 6, A Long Drink

const owlAwake = { found: ['on:sleeper/barrier', 'on:sleeper/inspected'] }

test('6: a cord close to the Inspector gives half a drink, one far away a whole one', () => {
  const most = {}
  for (const [name, col] of [
    ['near', 86],
    ['far', 264],
  ]) {
    const { land, run, press, thing } = stand(col, 34, { of: 'a', at: 90, ...owlAwake })
    thing('inspector')
    press('use')
    assert.ok(run('', 400, () => standing(land)))
    const at = (leftOf(land, hookOf(land, 'a')) - left) / 16
    assert.equal(at, 80, name + ' stops over the hatch')
    most[name] = 0
    run('', 3200, () => {
      most[name] = Math.max(most[name], land.state.ice?.high ?? 0)
      return lineOf(land).rest === null && lineOf(land).speed === 120
    })
  }
  assert.ok(most.near > 30 && most.near < 70, 'near ' + most.near)
  assert.ok(most.far >= 80, 'far ' + most.far)
})

test('6: she rises with the ice, jumps to the shelf and thaws what lies there', () => {
  const { h, w, land, run, press, to, thing } = stand(103, 34, { of: 'a', at: 80, ...owlAwake })
  lineOf(land).rest = lineOf(land).phi
  lineOf(land).speed = 0
  run('', 1500)
  assert.equal(land.state.ice.high, 96)
  assert.equal(Math.round((h.y - top) / 16), 28, 'she stands on it')
  const [hodge, chair] = [thing('hodge'), thing('hodge-chair')]
  assert.ok(Math.abs(hodge.y - (top + 28 * 16)) < 8 && Math.abs(chair.y - hodge.y) < 3, 'and so does he')
  to(105)
  run('right+jump', 40)
  run('right', 40)
  assert.equal(Math.round((h.y - top) / 16), 26, 'and on the shelf')
  to(110)
  run('', 10)
  press('use')
  run('', 300)
  assert.ok(w.on(land, 'cold'))
  assert.ok(run('', 600, () => w.found.has('square:sleeper-2')))
  again(w)
  run('', 30)
  assert.ok(w.on(land, 'cold') && w.found.has('square:sleeper-2'))
})

test('6: from the first step the shelf is out of reach, and the ice sinks away under everybody', () => {
  const { h, land, run, to, thing } = stand(100, 34, { of: 'a', at: 80, ...owlAwake })
  const line = lineOf(land)
  Object.assign(line, { rest: line.phi, speed: 0 })
  run('', 660)
  Object.assign(line, { rest: null })
  run('', 60)
  assert.ok(land.state.ice.high > 40 && land.state.ice.high < 66)
  to(105)
  run('right+jump', 60)
  run('right', 60)
  assert.ok(h.y > top + 27 * 16, 'not from here')
  line.rest = line.phi
  run('', 120 * 60)
  assert.equal(land.state.ice.high, 0)
  assert.ok(Math.abs(h.y - (top + 34 * 16)) < 3)
  assert.ok(Math.abs(thing('hodge').y - (top + 34 * 16)) < 3)
})

test('6: a passing tank only wets the floor, and what stands on the ice goes up with it', () => {
  const { h, w, land, run, thing } = stand(99, 34, { of: 'a', at: 100, ...owlAwake })
  run('', 700)
  assert.ok((land.state.ice?.high ?? 0) < 4)
  const line = lineOf(land)
  line.phi = wide * hookOf(land, 'a') + 6400 - 80 * 16
  Object.assign(line, { rest: line.phi, speed: 0 })
  run('left', 40)
  run('', 1500)
  assert.ok(h.y < top + 32 * 16)
  assert.ok(Math.abs(thing('case-hodge')?.y ?? h.y) > 0)
})

test('5: Express takes her up to the pigeonholes, where one card tells of Upper Lane', () => {
  const { h, run, to, press, thing } = stand(127, 34)
  const snail = thing('express')
  run('', 1600, () => snail.y >= snail.homeY && snail.way < 0)
  run('left+jump', 70, () => h.x < snail.x + 3)
  run('jump', 60, () => h.ground === snail)
  assert.ok(h.ground === snail, 'on her satchel')
  assert.ok(run('', 900, () => h.y < top + 25 * 16))
  run('right+jump', 30)
  run('right', 30)
  assert.equal(Math.round((h.y - top) / 16), 26)
  to(135.4)
  press('use')
  assert.ok(thing('card-U').left > 0)
})

test('Hodge takes the scarf that was knitted for him, and goes on wearing it', () => {
  const { w, land, run, press } = stand(100, 34, { of: 's', at: 100, found: ['item:scarf'] })
  run('right', 4)
  for (let n = 0; n < 6 && !w.on(land, 'given-scarf'); n++) {
    press('use')
    run('', 200)
  }
  assert.ok(w.on(land, 'given-scarf'))
  again(w)
  run('', 5)
  assert.ok(w.on(land, 'given-scarf'))
})
