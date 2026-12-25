import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/harbour/index.js'
import { words } from '../../src/lands/harbour/look/flags.js'
import { flown, read } from '../../src/lands/harbour/parts/flags/grammar.js'
import { open } from '../helpers/land.mjs'

// The first half of the harbour's puzzles, played with keys, also in the ways that do not work.
const x = (col) => def.at[0] + 16 * col + 8
const y = (row) => def.at[1] + 16 * row
const col = (h) => Math.floor((h.x - def.at[0]) / 16)
const floor = (h) => Math.round((h.y - def.at[1]) / 16)

// Where she stands to take the line of each mast.
const feet = {
  row: [67, 37],
  lee: [90, 56],
  ada: [105, 18],
  bram: [154, 22],
  hall: [171, 40],
  crown: [219, 12],
  field: [227, 34],
  dock: [235, 52],
}

/** The harbour with her on a square or at the foot of a mast. */
function harbour(at, { on = [], ...more } = {}) {
  const spot = typeof at === 'string' ? feet[at] : at
  const game = open('harbour', { x: x(spot[0]), y: y(spot[1]), ...more })
  const { w, land, h, run } = game
  for (const name of on) w.set(land, name, true, true)
  /** The same land opened again from what it remembers. */
  game.again = (where = at, tools = more.gear) =>
    harbour(where, { gear: tools, found: [...w.found], kept: structuredClone(land.kept) })
  /** A few steps with nothing held between two presses. */
  const press = (key) => {
    run(key, 3)
    run('', 4)
  }
  game.press = press
  /** Takes the line she stands at and hoists a sentence, by keys alone. */
  game.hoist = (mast, text) => {
    const line = game.thing('line-' + mast)
    assert.ok(w.target(h)?.it === line, `she reaches the line of ${mast}, not ${w.target(h)?.it.id}`)
    press('use')
    assert.ok(line.hand, 'it is in her hands')
    const said = text.toLowerCase().split(' ').filter(Boolean)
    for (let n = 0; n < 4; n++) {
      const { clip } = line.hand
      for (let turns = 0; (line.clips[clip] ?? '') !== (said[clip] ?? ''); turns++) {
        assert.ok(turns < 12, `${said[clip]} is on the board`)
        press('right')
      }
      press('down')
    }
    press('up')
    assert.ok(
      run('', 200, () => flown(land, mast)),
      'it flies',
    )
  }
  /** Walks until the middle of her feet is at this column, or something stops her. */
  game.walk = (goal, ticks = 400) => {
    const far = () => x(goal) - h.x
    run(far() > 0 ? 'right' : 'left', ticks, () => Math.abs(far()) < 3)
    run('', 12)
    run('', 200, () => h.ground)
    return Math.abs(far()) < 12
  }
  /** Jumps to a ledge: up first, and over as soon as she is high enough. */
  game.hop = (goal, row) => {
    for (let n = 0; n < 3 && floor(h) !== row; n++) {
      const way = () => (x(goal) > h.x + 3 ? '+right' : x(goal) < h.x - 3 ? '+left' : '')
      run('jump' + way(), 1)
      while (h.vy < 0) run('jump' + way(), 1)
      run(way().slice(1), 60, () => !way() || h.ground)
      run('', 60, () => h.ground)
      run('', 8)
    }
    return floor(h) === row
  }
  run('', 10)
  return game
}
const seconds = (n) => n * 120

test('Every pattern of flags is read or answered with a NOT, and none has two meanings', () => {
  const all = [null, ...words]
  let readable = 0
  for (const a of all)
    for (const b of all)
      for (const c of all)
        for (const d of all) {
          const order = read([a, b, c, d])
          if (order) readable++
          const said = [a, b, c, d].filter(Boolean)
          // Where the empty clips are makes no difference.
          assert.deepEqual(order, read([...said, null]))
        }
  assert.ok(readable > 300)
  assert.deepEqual(read(['not', 'she', 'up']), { thing: 'she', except: true, act: 'up', turned: false })
  assert.deepEqual(read(['she', 'not', 'up']), { thing: 'she', except: false, act: 'up', turned: true })
  assert.deepEqual(read(['not', 'not', 'she', 'up']), read(['she', 'up']))
  assert.equal(read(['she', 'kite']), null)
  assert.equal(read(['up']), null)
})

test('A line is hoisted with the keys she walks with, and letting go loses nothing', () => {
  const { w, h, land, thing, hoist, press, run } = harbour('ada')
  const line = thing('line-ada')
  assert.equal(flown(land, 'ada').clips.filter(Boolean).join(' '), 'kettle come')
  hoist('ada', 'ship not come')
  assert.ok(flown(land, 'ada').read.turned && !h.hold)
  run('', seconds(4))
  // Taken down again it is still on the clips.
  press('use')
  assert.equal(line.clips.filter(Boolean).join(' '), 'ship not come')
  press('jump')
  assert.ok(!h.hold && h.ground, 'letting go is no jump')
  // Held keys walk her away and turn nothing.
  run('left', 60)
  assert.ok(h.x < x(105) - 20)
  // Far away from the land everything is as the keepers left it.
  Object.assign(h, { x: land.left - 900 })
  run('', 200)
  assert.equal(line.clips.filter(Boolean).join(' '), 'kettle come')
  assert.ok(w.time > 0)
})

test('A string that bears her carries her up to a ledge she cannot jump to', () => {
  const { w, h, run, press, thing } = harbour([73, 56])
  assert.equal(w.target(h)?.label, 'Untie')
  // Without it the ledge is out of reach.
  run('left', 45)
  run('right+jump', 60)
  run('right', 60)
  assert.equal(floor(h), 56)
  Object.assign(h, { x: x(73), y: y(56), vx: 0, vy: 0 })
  run('', 5)
  press('use')
  assert.ok(w.carried && h.weight() === 0)
  run('left', 60)
  assert.ok(col(h) < 70)
  run('jump', 50)
  run('jump+right', 80, () => h.ground && floor(h) <= 50)
  assert.ok(floor(h) === 50 || floor(h) === 49, 'she is up')
  // Let go it rises away, and the cleat has grown another one.
  press('use')
  assert.ok(!w.carried)
  run('', seconds(9))
  assert.ok(thing('cleat-string').has)
})

test('The pail on the quay leaves the cleat free for a balloon', () => {
  const pail = harbour([232, 52])
  assert.equal(pail.w.target(pail.h)?.label, 'Kick')
  const { w, h, thing, hoist, run, walk, press } = harbour('dock')
  hoist('dock', 'balloon come')
  const cleat = thing('cleat-dock')
  assert.ok(run('', seconds(8), () => cleat.has))
  assert.ok(walk(231))
  assert.equal(w.target(h)?.label, 'Untie')
  press('use')
  const balloon = w.carried
  assert.equal(balloon?.what, 'balloon')
  assert.equal(w.target(h)?.it?.name, 'cleat-dock')
  press('use')
  assert.ok(cleat.has === balloon)
  assert.equal(w.target(h)?.label, 'Untie')
  press('use')
  assert.ok(w.carried === balloon)
})

test('At most three strings are about, and the first goes home when a fourth is untied', () => {
  const { w, h, land, run, press } = harbour([57, 37])
  for (let n = 0; n < 6; n++) {
    Object.assign(h, { x: x(57), y: y(37), vx: 0, vy: 0 })
    assert.ok(run('', seconds(4), () => w.target(h)?.label === 'Untie'))
    press('use')
    assert.ok(w.carried)
    run('left', 30)
    press('use')
  }
  const out = land.things.filter((it) => it.what === 'balloon' && !it.gone)
  assert.ok(out.length <= 6, out.length + ' balloons')
  run('', seconds(12))
  assert.ok(land.things.filter((it) => it.what === 'balloon' && !it.gone).length <= 3)
})

test('The deck and she weigh the same, and it flies up only without her', () => {
  const game = harbour([71, 50])
  const { w, h, run, press, walk, thing, again } = game
  const pan = thing('pan')
  const crate = thing('pan-crate')
  const rests = pan.y
  const up = () => (rests - pan.y) / 16
  run('right+jump', 20)
  walk(73)
  assert.ok(h.ground === pan, 'she stands on it')
  walk(74)
  press('use')
  assert.ok(w.carried === crate)
  run('', seconds(2))
  assert.ok(up() < 0.1, up() + 'she and the crate are too much')
  // She takes the crate away with her, and the deck flies up without either of them.
  walk(71)
  run('', seconds(5))
  assert.equal(Math.round(up()), 12)
  // The cord brings it back, for as long as it takes to step on. Alone on it she hangs still.
  walk(73)
  run('left', 8)
  press('use')
  assert.ok(!w.carried)
  aboard(game)
  assert.ok(h.ground === pan, 'she caught it at ' + col(h) + ',' + floor(h))
  run('', seconds(6))
  assert.ok(up() < 0.5)
  assert.ok(!w.kept(pan) && again().thing('pan').y === rests)
})

// Pulls the cord beside the ledge and hops on as soon as the deck is there.
function aboard({ w, h, run, press, walk, thing }) {
  const pan = thing('pan')
  walk(78)
  press('left')
  assert.ok(run('left', 60, () => w.target(h)?.label === 'Pull'))
  press('use')
  walk(78)
  assert.ok(run('', seconds(4), () => Math.abs(pan.y - pan.homeY) < 1))
  run('left+jump', 14)
  walk(76)
}

for (const tied of [false, true])
  test(
    'With a string ' + (tied ? 'tied to the deck' : 'in her hands') + ' it lifts her, for good',
    () => {
      const game = harbour([71, 50])
      const { w, h, run, press, walk, thing, again } = game
      const pan = thing('pan')
      const rests = pan.y
      const up = () => (rests - pan.y) / 16
      // The crate goes over the edge.
      run('right+jump', 20)
      walk(74)
      press('use')
      run('left', 8)
      press('use')
      // Down for the string, and up again with it.
      Object.assign(h, { x: x(73), y: y(56), vx: 0, vy: 0 })
      run('', 5)
      press('use')
      walk(67)
      run('jump', 50)
      run('jump+right', 200, () => h.ground)
      assert.equal(floor(h), 50)
      assert.ok(
        run('', seconds(4), () => up() > 11),
        'without the crate it is off',
      )
      aboard(game)
      assert.ok(h.ground === pan)
      if (tied) {
        press('use')
        assert.ok(pan.tied.length === 1 && !w.carried)
      }
      run('', seconds(6))
      assert.equal(Math.round(up()), 12)
      assert.equal(floor(h), 37)
      assert.ok(w.kept(pan), 'somebody ties a second one to it')
      // Another day two weights go up by themselves, with her or without.
      const later = again([71, 50])
      later.run('', seconds(5))
      aboard(later)
      later.run('', seconds(6))
      assert.equal(floor(later.h), 37)
    },
  )

// The house stands at the ledge of the Loft, in the middle, or at Bram's sill.
const stops = [113, 131, 149]
const middle = (it) => (it.x - def.at[0]) / 16

test('One vote on the washing line brings the house, the opposite sends it off with her', () => {
  const game = harbour('lee')
  const { w, h, run, hoist, press, walk, thing } = game
  const it = thing('house')
  assert.equal(middle(it), stops[1])
  hoist('lee', 'kettle come')
  // The crews stamp for five seconds before anything that heavy moves.
  run('', seconds(4.5))
  assert.equal(middle(it), stops[1])
  assert.ok(
    run('', seconds(12), () => middle(it) === stops[0] && !it.moves),
    'at ' + middle(it),
  )
  // The opposite counts for the other side. She has to be quick now.
  press('use')
  const line = thing('line-lee')
  assert.equal(line.hand.clip, 2)
  // Back to the second clip: kettle, not, come.
  while (line.hand.clip !== 1) press('down')
  while (line.clips[1] !== 'not') press('right')
  press('down')
  while (line.clips[2] !== 'come') press('right')
  press('up')
  const began = w.time
  // Up the chimney of socks.
  walk(92)
  assert.ok(climb(game), 'up at ' + col(h) + ',' + floor(h))
  run('right', 200, () => col(h) >= 107)
  run('', 10)
  assert.ok(
    h.ground === it,
    'inside, after ' +
      (w.time - began) +
      ' at ' +
      [h.x - x(0), h.y - y(0), middle(it), it.y - it.y0, h.ground?.name].join(),
  )
  assert.ok(run('', seconds(16), () => middle(it) === stops[2] && !it.moves))
  assert.ok(h.ground === it && w.kept(it))
  run('right', 200, () => col(h) >= 156)
  run('', 20)
  assert.equal(floor(h), 42, "on Bram's side")
})

test('One pull less lets it go to the other side, and a tie brings it back', () => {
  const { land, h, run, press, hoist, thing, again } = harbour('ada')
  const it = thing('house')
  press('use')
  assert.ok(!thing('line-ada').up && h.hold)
  press('jump')
  run('', seconds(4))
  assert.equal(middle(it), stops[1], 'they do not let go at once')
  assert.ok(run('', seconds(16), () => middle(it) === stops[2]))
  hoist('ada', 'kettle come')
  assert.ok(run('', seconds(20), () => middle(it) === stops[1]))
  // Two of them say that it shall stay, or be lifted: no vote at all.
  hoist('ada', 'kettle hold')
  run('', seconds(20))
  assert.equal(middle(it), stops[1])
  hoist('ada', 'kettle not hold')
  assert.ok(run('', seconds(20), () => middle(it) === stops[2]))
  // Once she has gone away the two of them hold it in the middle again, and nothing of it is saved.
  Object.assign(h, { x: land.left - 900 })
  assert.ok(run('', seconds(22), () => middle(it) === stops[1]))
  assert.equal(middle(again().thing('house')), stops[1])
})

test('It goes down onto the rock and up again, and never squeezes whoever is below it or in it', () => {
  const { w, h, land, run, hoist, thing } = harbour('lee')
  const it = thing('house')
  const deep = () => Math.round((it.y - it.y0) / 16)
  hoist('lee', 'kettle not up')
  run('', seconds(5))
  // She stands in its way, under the floor.
  Object.assign(h, { x: x(127), y: y(56), vx: 0, vy: 0 })
  run('', seconds(12))
  assert.ok(deep() > 8 && deep() < 12, 'it waits above her at ' + deep())
  run('left', 60, () => col(h) <= 122)
  assert.ok(run('', seconds(10), () => deep() === 13))
  run('', 90)
  assert.ok(w.on(land, 'bellrock'), 'its weight is what the stud waited for')
  // Both hatches are open now, and she falls through them down into the rock.
  Object.assign(h, { x: x(131), y: y(43), vx: 0, vy: 0, ground: null })
  run('', 200, () => h.ground)
  assert.ok(floor(h) > 56, 'down at ' + floor(h))
  Object.assign(h, { x: x(126), y: y(55), vx: 0, vy: 0, ground: null })
  run('', 20)
  assert.equal(h.ground, it)
  thing('line-lee').kind.use(thing('line-lee'), w, h)
  h.hold = null
  assert.ok(run('', seconds(30), () => deep() === 0))
  assert.equal(h.ground, it, 'she came up with it')
  assert.ok(!thing('house-flap').open)
})

// Up the chimney of socks, whose ledges are three squares apart, and out over the boards at its top.
function climb(game) {
  const { h, run, hop } = game
  for (const [column, row] of [
    [94.5, 53],
    [96.5, 50],
    [96.5, 47],
    [96.5, 44],
    [94.5, 41],
    [96.5, 38],
  ])
    if (!hop(column, row)) return false
  run('right', 200, () => col(h) >= 104)
  run('', 30, () => h.ground)
  return floor(h) === 42
}

test('They ask where she is until she answers, and then never again', () => {
  const { w, h, land, run, hoist, press, thing, again } = harbour('row')
  const asked = () => land.state.talk.name === 'visitor'
  assert.ok(
    run('', seconds(20), () => land.state.talk.now),
    'they talk',
  )
  assert.ok(asked(), 'about her, first of all')
  // SHE UP is an answer of a kind: she is hauled up to the shelf, and they ask again.
  hoist('row', 'she up')
  const it = thing('chair-row')
  assert.ok(
    run('', seconds(16), () => it.y === it.homeY),
    'the plank comes down for her',
  )
  run('left+jump', 14)
  run('', 60)
  assert.equal(h.ground, it)
  assert.ok(run('', seconds(6), () => it.y === it.high))
  assert.ok(asked() && !w.on(land, 'answered'))
  run('', 10)
  run('right+jump', 60)
  run('right', 60, () => h.ground)
  assert.equal(floor(h), 27, 'on the shelf')
  // Down again the plank waits below, and what flies is only her name now.
  Object.assign(h, { x: x(67), y: y(37), vx: 0, vy: 0 })
  run('', 20)
  hoist('row', 'she')
  assert.ok(run('', seconds(4), () => w.on(land, 'answered')))
  run('', 2)
  assert.equal(land.state.talk.name, 'answer', 'both answer at once')
  assert.ok(land.state.talk.now?.clips[0] === 'she')
  for (let n = 0; n < 5; n++) {
    run('', seconds(25))
    assert.ok(!asked())
  }
  press('use')
  const later = again()
  later.run('', seconds(60))
  assert.ok(later.w.on(later.land, 'answered') && later.land.state.talk.name !== 'visitor')
})

test('Her name can be shown at every mast with wind, and under a roof nobody can read it', () => {
  for (const mast of ['lee', 'ada', 'bram', 'crown', 'field', 'dock']) {
    const { w, land, run, hoist } = harbour(mast)
    hoist(mast, 'she')
    assert.ok(
      run('', seconds(4), () => w.on(land, 'answered')),
      mast,
    )
  }
  const { w, land, run, hoist } = harbour('hall')
  hoist('hall', 'she')
  run('', seconds(4))
  assert.ok(!w.on(land, 'answered'))
  w.set(land, 'loading', true, true)
  assert.ok(run('', seconds(4), () => w.on(land, 'answered')))
})

test('SHE UP at the Field brings her up to the Crown', () => {
  const { h, run, hoist, thing } = harbour('field')
  hoist('field', 'she up')
  const it = thing('chair-field')
  assert.ok(run('', seconds(20), () => it.y === it.homeY))
  run('left+jump', 16)
  run('', 60)
  assert.equal(h.ground, it)
  assert.ok(run('', seconds(10), () => it.y === it.high))
  run('left+jump', 60)
  run('left', 60, () => h.ground)
  assert.equal(floor(h), 12, 'at ' + col(h))
})

test('The way up on the left: walk away to the right with the rope, and let go', () => {
  const { w, h, land, run, press, thing } = harbour([11, 56])
  press('use')
  assert.equal(h.hold?.kind, 'stretch')
  run('right', 900, () => h.x > x(40.5))
  run('right', 60)
  assert.ok(col(h) <= 41, 'it does not give more than it has')
  press('jump')
  run('', 200, () => h.y < y(50))
  run('right', 300, () => h.ground)
  assert.ok(floor(h) <= 37 && col(h) >= 13, 'the West End')
  run('', 20)
  assert.ok(w.kept(thing('stretch')), 'and it is done')
  assert.ok(w.on(land, 'flung'))
})

test('The rope let go too early, too late, half way, with E and with nothing in her head', () => {
  const pulled = (squares, key = 'use', then = 'right') => {
    const game = harbour([11, 56])
    const { h, run, press } = game
    press('use')
    if (squares) run('right', 900, () => h.x > x(11 + squares))
    let top = h.y
    press(key)
    run('', 200, () => !h.hold)
    run(then, 400, () => {
      top = Math.min(top, h.y)
      return h.ground && h.vy >= 0 && !h.hold
    })
    return { ...game, up: 56 - floor({ x: 0, y: top }) }
  }
  // Nothing, or not enough: she stands where she stood.
  for (const n of [0, 5, 11]) {
    const { h, up } = pulled(n)
    assert.ok(up <= 1 && !h.hold && floor(h) === 56, `${n} squares: ${up}`)
  }
  // Fifteen are for the ledge of the cat.
  const cat = pulled(15.5, 'jump', 'left')
  assert.equal(floor(cat.h), 46)
  assert.ok(col(cat.h) <= 8)
  // Neither here nor there: down again, and once more.
  const { h, up, run, press, w, thing } = pulled(22)
  assert.ok(up >= 14 && up <= 16 && floor(h) === 56, `${up}`)
  assert.ok(!w.kept(thing('stretch')))
  // She changes her mind and walks it back.
  h.x = x(11)
  press('use')
  run('right', 200)
  run('left', 600, () => h.x <= x(11))
  press('use')
  assert.ok(!h.hold && floor(h) === 56)
  // A save in the middle of it has her standing there without it.
  h.x = x(11)
  run('', 20)
  press('use')
  run('right', 200)
  const late = pulled(0).again([25, 56])
  assert.ok(!late.h.hold && late.thing('stretch').phase === 'loose')
})

test('The biscuit floor bears nobody who weighs anything, and her with a string in her hands', () => {
  const { w, h, thing, hoist, press, run, walk, hop } = harbour('hall', { on: ['loading'] })
  hoist('hall', 'balloon come')
  const cleat = thing('cleat-hall')
  assert.ok(
    run('', seconds(8), () => cleat.has),
    'a balloon at the cleat',
  )
  // The pile lies between them, and she climbs over it like over stairs.
  assert.ok(hop(175, 37) && hop(178, 36), `over the pile: ${col(h)},${floor(h)}`)
  assert.ok(walk(183))
  assert.equal(floor(h), 40)
  press('use')
  assert.equal(w.carried?.what, 'balloon')
  assert.ok(walk(187))
  assert.ok(hop(193, 34))
  assert.ok(hop(189, 31))
  assert.ok(walk(161, 2400), `she is at ${col(h)}`)
  assert.equal(floor(h), 31)
  for (let n = 1; n < 8; n++) assert.equal(thing('biscuit-' + n).missing, 0)
  // The balloon may have to go for the tin, and she can always get down again.
  run('left', 20)
  for (let n = 0; n < 3 && !w.found.has('page:kit-3'); n++) {
    press('use')
    run('', 60)
  }
  assert.ok(w.found.has('page:kit-3'), 'the page in the tin')
})

test('No haste gets her over the biscuits, neither running nor jumping, and they are baked again', () => {
  const { h, thing, run } = harbour([189, 31])
  for (const way of ['left', 'jump+left']) {
    let far = 189
    h.x = x(189)
    h.y = y(31)
    run('', 20)
    for (let n = 0; n < 400 && floor(h) < 38; n++) {
      run(way === 'left' || !h.ground ? way.split('+').at(-1) : way, 1)
      if (h.ground) far = Math.min(far, col(h))
    }
    assert.ok(floor(h) >= 36, 'she falls')
    assert.ok(far > 182 || floor(h) > 31, `${way}: ${far}`)
  }
  run('', seconds(5))
  for (let n = 1; n < 8; n++) assert.equal(thing('biscuit-' + n).missing, 0, 'whole again')
})

test('What has no flag is everything but her: the pile goes up, and the lid under it is hers', () => {
  const { w, h, land, thing, hoist, press, run, walk } = harbour('hall', { on: ['loading'] })
  const pile = thing('pile')
  const raised = () => (pile.homeY - pile.y) / 16
  assert.ok(!walk(178), 'the pile is in the way')
  walk(171)
  hoist('hall', 'not she up')
  assert.ok(
    run('', seconds(14), () => raised() > 3.9),
    'it is up',
  )
  assert.ok(!h.hold && floor(h) === 40, 'and she is not')
  assert.ok(walk(177))
  press('use')
  assert.ok(w.on(land, 'hatch') && w.kept(thing('lid-ring')))
  run('', seconds(3))
  assert.ok(floor(h) >= 55 || h.hold, `down in the Bilge, ${floor(h)}`)
})

test('With the wrong noun she goes along, and what comes down never comes down on her', () => {
  const { w, h, land, thing, hoist, press, run, walk, again } = harbour('hall', { on: ['loading'] })
  const pile = thing('pile')
  const raised = () => (pile.homeY - pile.y) / 16
  hoist('hall', 'not kettle up')
  run('', seconds(14), () => raised() > 3.9)
  assert.equal(h.hold?.kind, 'sling')
  assert.ok(raised() > 3.9 && floor(h) < 36, 'both are up')
  press('jump')
  run('', seconds(1))
  // She stands under it when the line comes down.
  assert.ok(walk(176))
  const line = thing('line-hall')
  assert.ok(!w.on(land, 'hatch'))
  line.kind.unsaid?.(line)
  for (const one of land.things) if (one.kind.obey && one.wish) one.kind.unsaid(one, w)
  run('', seconds(5))
  assert.ok(raised() >= 2 && h.ground && floor(h) === 40, `it waits over her head, ${raised()}`)
  assert.ok(walk(172), 'and she can still walk out')
  run('', seconds(4))
  assert.equal(raised(), 0)
  // Saved under it and opened again it is not on top of her.
  const back = again([175, 40])
  back.run('', 30)
  assert.ok(back.walk(171), 'she gets out')
})

test('The goose shows her out however she comes, and passes a cloth with two feet', () => {
  const { w, h, land, thing, hoist, run, walk } = harbour('field')
  const goose = thing('customs')
  // Walking, jumping, crawling and running.
  for (const keys of ['right', 'right+jump', 'right+down']) {
    h.x = x(238)
    h.y = y(33)
    run('', 30)
    let far = 0
    for (let n = 0; n < 40; n++) {
      run(keys, 20)
      far = Math.max(far, h.x)
    }
    assert.ok(far < x(247), `${keys}: ${(far - x(0)) / 16}`)
    run('', seconds(1))
    assert.ok(!h.hold && h.ground && floor(h) === 33)
  }
  assert.ok(!w.on(land, 'goose'))
  h.x = x(227)
  h.y = y(34)
  run('', 30)
  hoist('field', 'she not where')
  run('', seconds(5))
  run('down', 30)
  run('down+right', seconds(9), () => w.on(land, 'goose'))
  assert.ok(w.on(land, 'goose') && w.kept(goose), `at ${col(h)}`)
  // From now on she comes and goes as she likes.
  h.x = x(238)
  run('', 60)
  assert.ok(walk(258, 900))
})

test('Without the cloth, half way, or from the train: the goose is fair', () => {
  const { w, h, land, hoist, run, walk } = harbour('field')
  hoist('field', 'she not where')
  run('', seconds(5))
  run('down', 30)
  run('down+right', seconds(9), () => h.x > x(248))
  assert.ok(col(h) >= 248)
  // She stands up and runs: the cloth is gone, and so is she.
  run('right', 60)
  run('', seconds(2))
  assert.ok(col(h) < 243 && floor(h) === 33 && !w.on(land, 'goose'), `${col(h)}`)
  // Whoever gets off the train walks out to the field.
  h.x = x(270)
  run('', 30)
  assert.ok(walk(238, 1200), `${col(h)}`)
  run('', 30)
  walk(246, 200)
  run('', seconds(1))
  assert.ok(col(h) < 243, 'and in again is another matter')
})

test('SHE HOLD puts a rope under the gantry, for whoever goes through its boards', () => {
  const { h, thing, hoist, press, run, walk } = harbour('ada')
  hoist('ada', 'she hold')
  run('', seconds(4))
  assert.ok(thing('tether').on)
  assert.ok(walk(107))
  run('down', 6)
  run('', seconds(2), () => h.hold)
  assert.equal(h.hold?.kind, 'swing')
  // To and fro, until it carries her over to the slot in the rock.
  const rope = thing('tether')
  for (let n = 0; n < seconds(14) && !(h.x < x(104.7) && rope.v < 0); n++)
    run(rope.v > 0 ? 'right' : 'left')
  run('left+down', 1)
  run('left', 200, () => h.ground)
  assert.deepEqual([floor(h), col(h) <= 103], [27, true], `${col(h)},${floor(h)}`)
})
