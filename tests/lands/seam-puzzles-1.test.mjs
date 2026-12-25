import assert from 'node:assert/strict'
import test from 'node:test'
import { afloat, at, colOf, rowOf, seam } from '../helpers/seam.mjs'

// Puzzles 1 to 6 of the Seam, played with keys from the picture she sees first to the place as it is afterwards,
// and in the ways they go wrong.

test('2: BALLOONS goes up as a fish and comes down as a book, and the owl pays with a card', () => {
  const { w, h, land, run, thing, go, use, crank, lead, where } = seam(62, 38)
  const book = thing('balloons')
  run('', 30)
  assert.ok(crank('spool-1', 90))
  assert.ok(go(66.2))
  assert.ok(use('balloons'), 'it is ' + w.target(h)?.it.name)
  assert.ok(w.carried === book)
  assert.ok(go(91))
  assert.ok(!w.carried && book.fish, 'it swims off')
  run('', 900, () => book.content)
  assert.ok(book.content && rowOf(book.y) < 26, where(book))
  assert.ok(Math.abs(colOf(book.x) - 90.5) < 1.6, where(book))
  // It has carried her up as well, so down from the bookcase first.
  go(84)
  run('', 60)
  // The foot of the stone arch stands in the way there, but that is far enough.
  assert.ok(lead(94), where())
  run('', 240)
  assert.ok(w.found.has('seam/owl'), 'the book lies at ' + where(book))
  assert.ok(!w.on(land, 'card'))
  assert.ok(go(85.5))
  run('', 260)
  assert.ok(w.on(land, 'card'))
  assert.ok(go(72.8))
  run('down', 1)
  run('', 90)
  assert.ok(rowOf(h.y) > 38.5, where())
})

/** Lays a load somewhere as if she had carried it there. */
function lay({ w }, it, col, row) {
  Object.assign(it, { ...at(col, row), vx: 0, vy: 0, under: null, placed: null, asleep: 0 })
  w.lifted.add(it)
}

test('2: swept too early, dropped at a wrong column or left behind, BALLOONS can always be fetched', () => {
  // The sea leaves while it is still rising: it falls down on the floor again.
  const early = seam(86, 38, { line: 90 })
  const book = early.thing('balloons')
  lay(early, book, 87, 38)
  early.run('', 10)
  assert.ok(early.use('balloons'))
  early.go(91)
  assert.ok(book.fish)
  assert.ok(early.lead(94), early.where())
  early.run('', 200)
  assert.ok(!book.fish && rowOf(book.y) === 38, early.where(book))
  // At another column nothing stops it before the skin of the sea.
  const wrong = seam(94, 38, { line: 96 })
  const other = wrong.thing('balloons')
  lay(wrong, other, 94, 38)
  wrong.run('', 10)
  assert.ok(wrong.use('balloons'))
  wrong.go(97.5)
  wrong.run('', 900)
  assert.ok(rowOf(other.y) < 9, wrong.where(other))
  assert.ok(wrong.go(94))
  assert.ok(wrong.lead(99.5) || wrong.lineOf() > 97)
  wrong.run('', 300)
  assert.ok(!other.fish && rowOf(other.y) === 18, 'on the gallery: ' + wrong.where(other))
  // Out of sight for long enough it is back on the trolley.
  wrong.go(44, { most: 400 })
  wrong.run('', 120 * 50)
  assert.ok(colOf(other.x) < 68 && rowOf(other.y) < 38, wrong.where(other))
})

test('2: the owl wants nothing else, and the card waits in a loaded game', () => {
  const world = seam(88, 38, { line: 96 })
  const moths = world.thing('moths')
  lay(world, moths, 88, 28)
  world.run('', 500)
  assert.ok(!world.w.found.has('seam/owl'))
  assert.ok(rowOf(moths.y) > 30, 'it throws it down: ' + world.where(moths))
  const later = seam(88, 38, { found: ['seam/owl'] })
  assert.ok(!later.w.on(later.land, 'card'))
  later.go(85)
  assert.ok(later.w.on(later.land, 'card'))
  const last = seam(88, 38, { found: ['seam/owl', 'on:seam/card'] })
  last.go(85)
  last.run('', 60)
  assert.ok(last.w.on(last.land, 'card'))
})

test('3: the stool, jumped into the sea, takes her through the river to the second pin', () => {
  const world = seam(88, 38, { line: 96 })
  const { w, h, land, run, thing, go, use, where } = world
  const it = thing('stool')
  lay(world, it, 88, 38)
  run('', 10)
  assert.ok(use('stool'))
  assert.ok(go(94))
  run('right+jump', 60, () => it.fish)
  assert.ok(it.fish, where(it))
  assert.ok(rowOf(it.y) < 34, 'too low: ' + where(it))
  run('', 60)
  for (let n = 0; n < 300 && w.target(h)?.it !== it; n++)
    run((h.x < it.x - 12 ? 'right' : '') + (h.y - 12 > it.y ? '+up' : h.y < it.y ? '+down' : ''), 4)
  assert.ok(use('stool'), where() + ' beside ' + where(it))
  assert.equal(h.hold?.kind, 'turtle')
  assert.ok(
    run('', 120 * 30, () => colOf(h.x) >= 119),
    where() + ' behind ' + where(it),
  )
  run('', 60, () => h.hold?.prompt() === 'Open')
  assert.equal(h.hold?.prompt(), 'Open', where())
  run('use', 1)
  assert.ok(w.on(land, 'pin2'))
  // The river takes her home.
  run('', 500)
  assert.ok(colOf(h.x) < 117, where())
})

test('3: the stool, walked into the sea, thinks about the chest and comes back', () => {
  const world = seam(88, 38, { line: 96 })
  const { run, thing, go, use, where } = world
  const it = thing('stool')
  lay(world, it, 88, 38)
  run('', 10)
  assert.ok(use('stool'))
  go(97)
  assert.ok(it.fish)
  let far = 0
  run('', 120 * 25, () => {
    far = Math.max(far, colOf(it.x))
    return far > 108 && it.dir < 0 && colOf(it.x) < 100
  })
  assert.ok(far > 110 && far < 113, 'it came to ' + far)
  assert.ok(colOf(it.x) < 100, where(it))
  // The line takes the sea from it, and it is a stool again.
  go(95)
  assert.ok(go(96) && use('pull'), where())
  run('', 600, () => colOf(it.x) < 97.8)
  assert.ok(colOf(it.x) < 97.8, 'it comes to whoever holds the line: ' + where(it))
  run('right', 100, () => !it.fish)
  run('jump', 1)
  run('', 200)
  assert.ok(!it.fish, where(it))
})

test('4: MOTHS finds the light in the cave, falls on the scale, and the cage opens', () => {
  const world = seam(133, 32, { line: 145, on: ['pin2'] })
  const { w, land, run, thing, go, use, crank, where } = world
  const book = thing('moths')
  run('', 20)
  assert.ok(go(134.5))
  assert.ok(use('moths'))
  // The river at once takes her out again, but the book is through.
  go(146)
  assert.ok(book.fish, where(book))
  assert.ok(
    run('', 120 * 12, () => book.content),
    where(book),
  )
  assert.ok(colOf(book.x) > 152 && colOf(book.x) < 158, where(book))
  go(123, { most: 300 })
  assert.ok(crank('spool-3', 160), where())
  run('', 200)
  assert.ok(w.on(land, 'cage'), where(book))
  world.h.x = at(139, 0).x + 20
  world.h.y = at(0, 29).y
  assert.ok(go(158.8), where())
  assert.ok(use('pin-pin3'))
  assert.ok(w.on(land, 'pin3'))
})

test('4: whoever steps out of the sea into the cage opens it with her own weight', () => {
  const { w, h, land, run } = afloat(161, 28, { line: 160, on: ['pin2'] })
  run('left', 120, () => colOf(h.x) < 156)
  run('', 120)
  assert.ok(w.on(land, 'cage'))
})

test('5: the turtle tows the line while she is in the cellar', () => {
  const world = seam(74, 38, { line: 78, on: ['card'] })
  const { w, h, land, run, thing, go, use, where, lineOf } = world
  const it = thing('stool')
  lay(world, it, 75, 38)
  run('', 20)
  assert.ok(go(74.4) && use('stool'), where())
  // The ground of the sea is one step higher here.
  go(77.4)
  run('right+jump', 90, () => it.fish)
  assert.ok(it.fish, where(it))
  // She takes the line, the turtle comes, and she ties it on.
  assert.ok(go(78) && use('pull'), where())
  run('', 600, () => h.hold?.prompt() === 'Tie on')
  run('', 60)
  assert.equal(h.hold?.prompt(), 'Tie on', where(it))
  run('use', 1)
  assert.ok(it.tied && !h.hold)
  run('', 240)
  assert.ok(lineOf() > 79, 'the line goes with it: ' + lineOf())
  assert.ok(go(72.8), where())
  run('down', 1)
  run('', 60)
  const potatoes = thing('potatoes')
  // Down the stair and through the sea into the cellar, over the sill where the fire door is.
  assert.ok(go(104, { most: 400 }), where())
  run('', 120 * 40, () => !potatoes.fish)
  assert.ok(!potatoes.fish, 'the line has come by: ' + lineOf())
  run('', 120 * 8)
  assert.ok(lineOf() > 107 && lineOf() < 111, 'and rests at ' + lineOf())
  assert.ok(!it.tied, 'the chest is stronger than the turtle')
  assert.ok(go(105.4) && run('', 90) !== null && use('potatoes'), where() + ' and ' + where(potatoes))
  assert.ok(go(98.4), where())
  assert.ok(use('fire-door'), w.target(h)?.it.id)
  run('', 120)
  assert.ok(go(90), where())
  assert.ok(w.carried === potatoes)
})

test('5: whoever is too slow stops the line, and is not squeezed', () => {
  const world = seam(79, 38, { line: 78, on: ['card'] })
  const { h, run, thing, use, go, where, lineOf } = world
  const it = thing('stool')
  lay(world, it, 80, 34.4)
  run('', 20)
  assert.ok(go(78) && use('pull'), where())
  run('', 900, () => h.hold?.prompt() === 'Tie on')
  run('use', 1)
  assert.ok(it.tied, where(it))
  // She stands west of the fire door, in the sea, where the dry side has a wall.
  Object.assign(h, at(98, 56), { vx: 0, vy: 0 })
  run('', 120 * 40, () => !it.tied)
  assert.ok(lineOf() < 101, 'the line waits for her: ' + lineOf())
  const before = lineOf()
  assert.ok(Math.abs(colOf(h.x) - before) < 6, where())
  // The stool can be sent again.
  run('', 600)
  assert.ok(it.fish)
})

const pan = ({ thing }) => thing('pan')

test('6: what swims off lets the sea go up again, and what stays keeps it down', () => {
  const world = seam(20, 58, {})
  const { land, run, thing, where } = world
  const hermits = thing('hermits')
  const low = () => rowOf(land.state.low)
  assert.equal(low(), 30)
  lay(world, hermits, 20, 55)
  let deepest = 0
  run('', 120 * 20, () => {
    deepest = Math.max(deepest, low())
    return hermits.fish
  })
  assert.ok(hermits.fish && deepest > 52, 'it came down to ' + deepest + ' ' + where(hermits))
  run('', 120 * 14)
  assert.equal(low(), 30)
  const potatoes = thing('potatoes')
  lay(world, potatoes, 20, 55)
  run('', 120 * 14)
  assert.equal(low(), 55)
  assert.ok(potatoes.fish && land.kept.pan === 'potatoes')
  // It lies there in a loaded game as well, and she can hoist it with the sea.
  const later = world.again(9, 58)
  later.run('', 60)
  assert.equal(rowOf(later.land.state.low), 55)
  assert.ok(later.thing('potatoes').fish, later.where(later.thing('potatoes')))
  assert.ok(later.use('hem-wheel'))
  later.run('up', 10)
  later.run('', 10)
  later.run('jump', 1)
  assert.equal(later.land.kept.hook, 1)
  later.run('', 120 * 12)
  assert.equal(rowOf(pan(later).y), 40)
  assert.equal(rowOf(later.land.state.low), 40)
  assert.equal(rowOf(later.thing('potatoes').y), 40)
})

test('1: a fish looks at the gallery, and she kicks off to it from where it hangs', () => {
  const world = seam(65, 38, { line: 90 })
  const { h, run, go, crank, where } = world
  assert.ok(go(63) && crank('spool-1', 64), where())
  assert.ok(go(65.5), where())
  assert.ok(run('up', 120 * 20, () => rowOf(h.y) < 17.4) !== false, where())
  assert.ok(rowOf(h.y) < 17.5, where())
  run('left', 90, () => colOf(h.x) < 63.7)
  run('left+jump', 140, () => !!h.ground)
  assert.ok(colOf(h.x) < 59 && rowOf(h.y) < 21, where())
})

test('4: a candle she has brought along is nearer to MOTHS than the cave', () => {
  const world = seam(142, 29, { line: 145, on: ['pin2'] })
  const { run, thing, use, go, where } = world
  const [book, candle] = [thing('moths'), thing('candlestick')]
  lay(world, candle, 142.6, 29)
  run('', 20)
  assert.ok(use('candlestick'), where(candle))
  run('right', 90, () => candle.fish)
  assert.ok(candle.fish, where(candle))
  lay(world, book, 146, 28)
  run('', 240)
  assert.equal(book.lamp?.by, candle, book.lamp?.by.id)
  // It is not for good: without the candle it finds the other light.
  go(135)
  lay(world, candle, 100, 38)
  run('', 120 * 15, () => colOf(book.x) > 151)
  assert.ok(colOf(book.x) > 151, where(book))
})

test('4: a book that is swept outside the cage lies on the shelf or under it, and can be taken again', () => {
  const world = seam(128, 35, { line: 145, on: ['pin2'] })
  const { w, land, run, thing, go, crank, where } = world
  const book = thing('moths')
  // Too early: it is still on its way.
  lay(world, book, 146, 27)
  run('', 60)
  assert.ok(book.fish)
  assert.ok(go(123) && crank('spool-3', 160), where())
  run('', 240)
  if (!w.on(land, 'cage')) assert.ok(rowOf(book.y) <= 38 && !book.fish, where(book))
  // Out of sight for a while, it lies on the cabinet again.
  go(90, { most: 500 })
  run('', 120 * 14)
  assert.ok(w.on(land, 'cage') || Math.abs(colOf(book.x) - 135.5) < 1, where(book))
})

test('6: with the sea at the middle hook she falls out of it into the room without an entrance', () => {
  const kept = { pan: 'potatoes', hem: 40, hook: 1 }
  const world = seam(31, 18, { kept })
  const { w, h, land, run, use, where } = world
  run('', 30)
  assert.ok(use('well-lid'), where())
  run('down', 60)
  const inside = () => colOf(h.x) > 26 && colOf(h.x) < 37 && rowOf(h.y) > 41.5 && rowOf(h.y) < 45
  for (let n = 0; n < 60 && !inside(); n++)
    run(rowOf(h.y) > 24 && colOf(h.x) < 31 ? 'right+down' : 'down', 20)
  run('', 60)
  assert.ok(inside(), where())
  assert.ok(!w.on(land, 'niche'))
})

test('6: she and the pan: her own weight brings the sea to her, and it leaves when she does', () => {
  const world = seam(20, 58, {})
  const { h, land, run, where } = world
  Object.assign(h, { ...at(20, 55), vx: 0, vy: 0 })
  run('', 60)
  assert.ok(land.state.low > land.top + 30 * 16, where())
  run('', 120 * 14)
  run('left', 200)
  run('', 120 * 14)
  assert.equal(rowOf(land.state.low), 30)
})

test('6: POTATOES taken out of the pan lets the sea go, and is a book again', () => {
  const world = seam(18, 58, { kept: { pan: 'potatoes', hem: 55 } })
  const { land, run, thing, go, where } = world
  const book = thing('potatoes')
  run('', 30)
  assert.ok(book.fish)
  assert.ok(go(19.6), where())
  assert.ok(world.use('potatoes'), world.w.target(world.h)?.it.id)
  run('', 60)
  assert.ok(!book.fish && rowOf(book.y) > 57, where(book))
  run('', 120 * 14)
  assert.equal(rowOf(land.state.low), 30)
  assert.equal(land.kept.pan, '')
})
