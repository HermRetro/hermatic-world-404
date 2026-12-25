import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { prompts } from '../../src/lands/words.js'
import def from '../../src/lands/unfinished/index.js'
import { potsOf } from '../../src/lands/unfinished/parts/pot.js'

// Puzzles 1 to 7, played with keys. Columns and rows are those of the land, a row being that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)

/** She stands somewhere with so many pots on her head. */
function start(col, row, { pots = [], land: kept = {}, ...more } = {}) {
  const game = open(
    { ...def, fresh: { ...def.fresh, ...kept } },
    { ...at(col, row), found: ['unfinished/dog'], ...more },
  )
  const { w, h, land, run } = game
  run('', 3)
  for (const n of pots) {
    const one = potsOf(land).find((it) => it.number === n)
    if (!w.carried) w.gear.tools.carry.lift(one)
    else {
      Object.assign(one, { x: h.x + 12 * h.dir, y: h.y, vx: 0, vy: 0 })
      run('use', 1)
    }
    run('', 10)
  }
  run('', 40)
  return game
}
const put = ({ h, run }, col, row) => {
  Object.assign(h, at(col, row), { vx: 0, vy: 0 })
  run('', 4)
}
const real = (game, name) => !!game.thing(name)?.real
const total = ({ w, land }) =>
  potsOf(land).filter((one) => !one.gone).length + (w.carried ? (w.carried.n ?? 1) - 1 : 0)
/** Walks there with keys, on the level. */
function walk({ h, run }, col, ticks = 1200) {
  const goal = at(col, 0).x
  const way = h.x < goal ? 'right' : 'left'
  assert.ok(
    run(way, ticks, () => (h.x - goal) * (way === 'right' ? 1 : -1) > -3),
    'she comes to column ' + col + ', and stands at ' + where(h),
  )
  run('', 12)
}
function pourHere({ run }) {
  run('use', 1)
  run('', 180)
}
const sit = ({ run }, ticks = 240) => run('down', ticks)

test('1. The duck walks off with the pot on its head, looks both ways, and gives it back wherever it is', () => {
  const game = start(4, 52)
  const { w, h, run, land } = game
  walk(game, 7)
  assert.equal(w.target(h)?.label, 'Lift')
  run('use', 1)
  run('', 20)
  assert.equal(potsOf(land)[0], w.carried)
  walk(game, 9)
  assert.equal(w.target(h)?.label, 'Pour')
  pourHere(game)
  const duck = game.thing('duck')
  assert.ok(duck.real && !w.carried)
  const seen = new Set()
  run('', 1800, () => {
    const pot = potsOf(land)[0]
    assert.ok(Math.abs(pot.x - duck.x) < 14, 'the pot goes with it')
    seen.add(Math.round((duck.x - duck.homeX) / 16))
    return false
  })
  assert.ok(Math.min(...seen) <= -2 && Math.max(...seen) >= 2, [...seen].join())
  walk(game, colOf(duck.x) - 1)
  run('', 200, () => Math.abs(duck.x - h.x) < 30)
  assert.equal(w.target(h)?.label, 'Take')
  run('use', 1)
  run('', 80)
  assert.ok(w.carried && !duck.real)
  // It is lines where it stood, and takes ink there as well.
  assert.ok(Math.abs(game.thing('duck-lines').home.x - duck.x) < 2)
  run('', 10)
  pourHere(game)
  assert.ok(duck.real)
  assert.equal(total(game), 4)
})

test('1. After loading the duck has its pot, and a pot that is thrown at it pours as well', () => {
  const game = start(8, 54, {
    land: { pots: ['@duck-lines', '', '', ''], fills: ['duck-lines<duck-lines'] },
  })
  game.run('', 30)
  const [pot] = potsOf(game.land)
  assert.ok(real(game, 'duck') && Math.abs(pot.x - game.thing('duck').x) < 14)
  const other = start(5, 53, { pots: [1] })
  other.run('right', 14)
  other.run('right+use', 1)
  other.run('', 260)
  assert.equal(total(other), 4)
})

test('2. Over the step and the pot along: the stair is climbed and its pot taken from above', () => {
  const game = start(60, 31, { pots: [1] })
  const { w, h, run } = game
  walk(game, 59)
  assert.equal(w.target(h)?.label, 'Pour')
  pourHere(game)
  assert.ok(real(game, 'stair'))
  run('jump', 95)
  assert.equal(rowOf(h.y), 29, where(h))
  run('jump', 95)
  assert.equal(rowOf(h.y), 27, where(h))
  run('left+jump', 30)
  run('left', 60, () => colOf(h.x) <= 56)
  run('', 60)
  assert.equal(rowOf(h.y), 26, where(h))
  run('right', 2)
  run('', 10)
  assert.equal(w.target(h)?.label, 'Take', where(h))
  assert.ok(!w.found.has('unfinished/over-the-step'))
  run('use', 1)
  run('', 80)
  assert.ok(w.carried && !real(game, 'stair'))
  assert.ok(w.found.has('unfinished/over-the-step'))
})

test('2. Taken back from below nothing is ticked off, and the stair is lines again', () => {
  const game = start(59, 31, { pots: [1] })
  pourHere(game)
  pourHere(game)
  assert.ok(game.w.carried && !real(game, 'stair') && !game.w.found.has('unfinished/over-the-step'))
})

test('3. A pot in the mouse hole, and she crawls in to the mouse and its picture', () => {
  const game = start(54, 54, { pots: [2] })
  const { w, h, run } = game
  assert.equal(w.target(h)?.label, 'Pour')
  pourHere(game)
  assert.ok(real(game, 'mouse-hole'))
  run('down+right', 700, () => colOf(h.x) >= 58)
  assert.equal(colOf(h.x), 58, where(h))
  assert.equal(w.target(h)?.label, 'Read')
  run('down+right', 200, () => colOf(h.x) >= 60)
  run('down', 10)
  assert.equal(w.target(h)?.label, 'Touch')
  assert.ok(w.found.has('unfinished/mouse-house'))
  run('down+left', 700, () => colOf(h.x) < 55)
  assert.ok(colOf(h.x) < 55, 'and out again')
})

test('4. Without the dog it runs out, and with the dog in the gap the shelves hold', () => {
  const game = start(94, 54, { pots: [2] })
  const { w, h, run, land } = game
  const dog = game.thing('dog')
  walk(game, 97)
  pourHere(game)
  assert.ok(!real(game, 'bookcase') && game.thing('bookcase').blot, 'it runs out')
  pourHere(game)
  assert.ok(w.carried && !game.thing('bookcase').blot, 'the blot goes with the pot')
  walk(game, 101)
  sit(game)
  assert.equal(dog.mood, 'plug')
  walk(game, 98)
  assert.equal(dog.mood, 'plug', 'it stays when she gets up')
  pourHere(game)
  assert.ok(real(game, 'bookcase'))
  run('', 60)
  assert.ok(dog.mood !== 'plug' && dog.wet, 'and then it may get up')
  walk(game, 102)
  for (const row of [51, 48, 45]) {
    run('jump', 90)
    assert.equal(rowOf(h.y), row, where(h))
  }
  walk(game, 108)
  walk(game, 110)
  assert.equal(w.target(h)?.label, 'Lift')
  run('use', 1)
  run('', 30)
  assert.ok(w.found.has('unfinished/draught') && land.kept.pots[2])
  assert.equal(total(game), 4)
})

test('4. Called, or left behind, the dog gets up; saved and loaded it is with her again', () => {
  const game = start(100, 54)
  const { w, h, run } = game
  const dog = game.thing('dog')
  sit(game)
  assert.equal(dog.mood, 'plug')
  walk(game, 102)
  assert.equal(w.target(h)?.label, 'Call')
  run('use', 1)
  run('', 60)
  assert.ok(dog.mood !== 'plug')
  sit(game)
  assert.equal(dog.mood, 'plug')
  put(game, 40, 54)
  assert.ok(dog.mood !== 'plug')
  run('', 400)
  assert.ok(Math.abs(dog.x - h.x) < 40 && Math.abs(dog.y - h.y) < 2, 'it has come after her')
})

test('The belly of the dog is as high as her feet, two squares behind her, and it never leaves the paper', () => {
  const game = start(67, 36)
  const { h, run } = game
  const dog = game.thing('dog')
  put(game, 65, 34)
  run('left', 1)
  run('', 400)
  assert.deepEqual([Math.round(dog.y), Math.round(dog.x - h.x)], [Math.round(h.y), 32])
  run('right', 1)
  run('', 300)
  assert.equal(Math.round(dog.x - h.x), -32)
  // In the Curl there is no paper on the wall.
  put(game, 20, 56)
  run('', 200)
  assert.ok(colOf(dog.x) > 38, 'it stays where the paper ends')
})

test('5. The manhole takes the floor from under her, and the way out beside the fourth pot stays open', () => {
  const game = start(160, 36, { pots: [2] })
  const { w, h, run, land } = game
  walk(game, 164)
  assert.equal(w.target(h)?.label, 'Pour')
  pourHere(game)
  run('', 120)
  assert.equal(rowOf(h.y), 48, where(h))
  walk(game, 170)
  assert.equal(w.target(h)?.label, 'Lift')
  run('use', 1)
  run('', 30)
  assert.ok(w.found.has('unfinished/minded') && land.kept.pots[3])
  assert.equal(total(game), 4)
})

/** Until the eraser has been at the side of the cupboard. */
const untilRubbed = ({ run, w, land }) => run('', 120 * 70, () => w.on(land, 'lid'))

test('6. The eraser opens the side of the cupboard, and the ink of one ring fills the hatch as well', () => {
  const game = start(124, 54, { pots: [1] })
  const { w, h, run, land } = game
  assert.ok(untilRubbed(game), 'the eraser comes by')
  const from = w.time
  assert.ok(run('', 120 * 20, () => !w.on(land, 'lid')))
  assert.ok(w.time - from > 6.5 && w.time - from < 11, 'eight seconds: ' + (w.time - from))
  assert.ok(untilRubbed(game))
  pourHere(game)
  assert.ok(real(game, 'cupboard') && real(game, 'hatch'))
  // Now that there is ink nobody can draw or rub anything there, and whoever goes his round hops over the hole.
  run('', 120 * 30)
  assert.ok(real(game, 'cupboard') && real(game, 'hatch'))
  run('right', 120, () => rowOf(h.y) >= 56)
  run('', 60)
  assert.ok(w.found.has('unfinished/forgotten-ring'))
  // The nest is low: she crawls to what lies in its corner.
  assert.equal(
    run('left+down', 400, () => w.found.has('odd:unfinished')),
    true,
    where(h),
  )
  assert.ok(w.found.has('odd:unfinished'))
  // And out again.
  run('right+down', 400, () => colOf(h.x) >= 129)
  run('right+jump', 60)
  run('right', 60)
  run('', 60)
  assert.ok(rowOf(h.y) <= 54, where(h))
})

test('6. Poured too early it is only a cupboard, and whoever sits before the pencil has all the time', () => {
  const game = start(125, 54, { pots: [1] })
  const { w, h, run, land } = game
  pourHere(game)
  assert.ok(real(game, 'cupboard') && !real(game, 'hatch'))
  run('', 120 * 60)
  assert.ok(!w.on(land, 'lid'), 'the line of a real cupboard stays')
  pourHere(game)
  assert.ok(w.carried)
  assert.ok(untilRubbed(game))
  walk(game, 131)
  const pencil = game.thing('pencil')
  assert.ok(
    run('down', 120 * 12, () => pencil.waits),
    'it waits',
  )
  run('down', 120 * 40)
  assert.ok(pencil.waits && w.on(land, 'lid'))
  walk(game, 126)
  pourHere(game)
  assert.ok(real(game, 'hatch'), where(h))
})

test('The eraser comes to a blot in the Hall, scrubs there and goes on, and the pencil follows', () => {
  const game = start(122, 36, { pots: [1] })
  const { w, run } = game
  const [eraser, pencil] = [game.thing('eraser'), game.thing('pencil')]
  pourHere(game)
  assert.ok(game.thing('tower-b').blot)
  assert.ok(
    run('', 120 * 20, () => eraser.scrubbed > 0),
    'it comes',
  )
  assert.ok(Math.abs(colOf(eraser.x) - 118) <= 1, colOf(eraser.x) + '')
  assert.ok(run('', 120 * 8, () => !eraser.scrubbed && !eraser.job))
  run('', 120 * 40)
  assert.ok(!eraser.job, 'once is enough')
  assert.ok(colOf(pencil.x) > 100 && w.found)
})

test('One rides on the eraser from Rounds up the ruler into the Hall', () => {
  const game = start(126, 54)
  const { h, run } = game
  const eraser = game.thing('eraser')
  assert.ok(run('', 120 * 60, () => eraser.s < 200 && eraser.way > 0 && Math.abs(eraser.x - h.x) < 6))
  run('jump', 100)
  assert.ok(h.ground === eraser, where(h))
  assert.ok(run('', 120 * 40, () => rowOf(eraser.y) === 38))
  assert.ok(h.ground === eraser, 'still on it, at ' + where(h))
  run('', 120 * 4)
  assert.equal(rowOf(h.y), 36, 'the boards of the Hall take her off, ' + where(h))
})

test('7. With the dog in the gap the broad tower holds, and from its roof she comes to the ruler and pulls the pin', () => {
  const game = start(114, 36, { pots: [1, 2] })
  const { w, h, run, land } = game
  assert.equal(w.carried.n, 2)
  walk(game, 117)
  sit(game)
  assert.equal(game.thing('dog').mood, 'plug')
  walk(game, 121)
  assert.equal(w.target(h)?.label, 'Pour')
  pourHere(game)
  assert.ok(real(game, 'tower-b') && w.carried)
  walk(game, 119)
  for (const row of [33, 30, 27, 24, 21, 19, 16, 13]) {
    run('jump', 90)
    assert.equal(rowOf(h.y), row, where(h))
  }
  walk(game, 120)
  run('right', 4)
  run('right+jump', 60)
  run('', 40)
  assert.equal(rowOf(h.y), 10, where(h))
  walk(game, 124)
  assert.equal(w.target(h)?.label, 'Pour')
  pourHere(game)
  assert.ok(real(game, 'kitchen-steps'))
  walk(game, 125)
  run('jump', 80)
  assert.equal(rowOf(h.y), 8, where(h))
  run('right+jump', 60)
  run('', 20)
  walk(game, 129)
  assert.ok(h.ground === game.thing('big'), where(h))
  assert.equal(w.target(h)?.label, 'Pull')
  run('use', 1)
  run('', 200)
  assert.ok(w.on(land, 'pin') && w.found.has('unfinished/pin'))
  assert.equal(w.target(h)?.label, prompts.sitOnIt)
  run('use', 1)
  assert.ok(h.ride)
  assert.ok(
    run('', 120 * 40, () => w.found.has('on:road/home-unfinished')),
    'it flies home',
  )
})

test('7. The pin stays out after loading, and before that the square only jolts', () => {
  const game = start(129, 4)
  const { w, h, run, land } = game
  run('', 60)
  assert.ok(game.thing('big').kind.use(game.thing('big'), w, h) === 'locked')
  const again = start(128, 4, { found: ['unfinished/pin'] })
  assert.ok(again.w.on(again.land, 'pin'))
  assert.equal(again.w.target(again.h)?.label, prompts.sitOnIt)
  assert.ok(land)
})

/** Saved and loaded: everything is put up anew from what is remembered, and she stands where she stood. */
function reload(game) {
  const { x, y } = game.h
  const { land, w } = game
  const next = open(
    { ...def, fresh: { ...def.fresh, ...structuredClone(land.kept) } },
    { x, y, found: [...w.found] },
  )
  next.run('', 60)
  return next
}

test('Played wrong: the roller is rocked while the duck walks about, and it is lines again with every pot at home', () => {
  const game = start(8, 54, { pots: [1] })
  pourHere(game)
  game.run('', 500)
  assert.ok(real(game, 'duck'))
  put(game, 43, 54)
  assert.equal(game.w.target(game.h)?.label, 'Rock')
  game.run('use', 1)
  game.run('', 120)
  assert.ok(!real(game, 'duck-lines') && !real(game, 'duck'))
  assert.equal(total(game), 4)
})

test('Played wrong: loaded in the mouse hole, in the nest and in the cellar she comes out of each', () => {
  const chest = start(54, 54, { pots: [2] })
  pourHere(chest)
  chest.run('down+right', 700, () => colOf(chest.h.x) >= 58)
  const inChest = reload(chest)
  assert.equal(total(inChest), 4)
  inChest.run('down+left', 700, () => colOf(inChest.h.x) < 55)
  assert.equal(colOf(inChest.h.x), 54, where(inChest.h))

  const cupboard = start(125, 54, {
    land: { pots: ['cupboard', '', '', ''], fills: ['cupboard<cupboard', 'hatch<cupboard'] },
  })
  cupboard.run('right', 200, () => rowOf(cupboard.h.y) >= 56)
  cupboard.run('', 60)
  const nest = reload(cupboard)
  assert.ok(real(nest, 'hatch') && rowOf(nest.h.y) >= 56, where(nest.h))
  // The heap throws her, and a jump alone will do as well.
  nest.run('right+jump', 60)
  nest.run('right', 60)
  nest.run('', 40)
  assert.ok(rowOf(nest.h.y) <= 54, where(nest.h))

  const street = start(160, 36, { pots: [2] })
  walk(street, 164)
  pourHere(street)
  street.run('', 120)
  const cellar = reload(street)
  assert.ok(real(cellar, 'manhole') && rowOf(cellar.h.y) === 48, where(cellar.h))
  assert.equal(total(cellar), 4)
})

test('Played wrong: the ink goes back while she stands on the stair, and she only comes down', () => {
  const game = start(59, 31, { pots: [1] })
  const { w, h, run } = game
  pourHere(game)
  run('jump', 95)
  assert.equal(rowOf(h.y), 29, where(h))
  assert.equal(w.target(h)?.label, 'Take')
  run('use', 1)
  run('', 200)
  assert.ok(rowOf(h.y) === 31 && w.carried && !real(game, 'stair'), where(h))
  assert.equal(total(game), 4)
})

test('Played wrong: called away in the middle of the pour the dog lets it run out, and nothing is lost', () => {
  const game = start(100, 54, { pots: [2] })
  const { h, run, w } = game
  sit(game)
  assert.equal(game.thing('dog').mood, 'plug')
  walk(game, 98)
  run('use', 1)
  run('right', 20)
  // She calls it as soon as she can reach it.
  for (let n = 0; n < 6; n++) run('use', 6)
  run('', 260)
  assert.equal(total(game), 4, where(h))
  // Whatever became of it: once more with the dog in the gap, and it holds.
  if (!real(game, 'bookcase')) {
    walk(game, 97)
    if (!w.carried) pourHere(game)
    walk(game, 101)
    sit(game)
    walk(game, 98)
    pourHere(game)
  }
  assert.ok(real(game, 'bookcase'))
})

test('Played wrong: a pot is left before the pencil, and it waits there until the pot is gone', () => {
  const game = start(129, 54, { pots: [1] })
  const { run, w, land } = game
  const pencil = game.thing('pencil')
  run('down+use', 1)
  run('', 30)
  if (w.carried) run('use', 1)
  run('', 30)
  assert.ok(!w.carried, 'the pot stands on the floor')
  assert.ok(
    run('', 120 * 90, () => !!pencil.waits),
    'it waits',
  )
  run('', 120 * 20)
  assert.ok(pencil.waits && pencil.waits !== game.h)
  put(game, colOf(pencil.waits.x), 54)
  run('use', 1)
  run('', 200)
  assert.ok(w.carried && !pencil.waits, 'and goes on')
})

test('What lies about in the Hall answers whoever walks by, and never gets far', () => {
  const game = start(120, 36)
  const { run, land } = game
  const scraps = land.things.filter((it) => it.look && it.range)
  const [ball] = scraps.filter((it) => it.look === 'ball')
  const slip = scraps.find((it) => it.look === 'slip' && colOf(it.homeX) === 129)
  let high = 0
  let far = 0
  run('right', 1500, () => {
    high = Math.max(high, slip.high)
    far = Math.max(far, Math.abs(ball.x - ball.homeX))
    return colOf(game.h.x) >= 141
  })
  assert.ok(far > 30 && high > 20, far + ', ' + high)
  run('', 240)
  for (let n = 0; n < 6; n++) for (const way of ['left', 'right']) run(way, 300)
  for (const it of scraps) assert.ok(Math.abs(it.x - it.homeX) <= it.range, it.look)
  run('', 240)
  assert.equal(slip.high, 0)
})
