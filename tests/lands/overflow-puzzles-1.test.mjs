import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/overflow/index.js'
import { less, number, write } from '../../src/lands/overflow/parts/number.js'
import { dot } from '../../src/lands/overflow/parts/dot.js'

// Puzzles 1 to 5. Columns and rows are the land's, a row is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)
const start = (col, row, more) => {
  const world = open('overflow', { ...at(col, row), ...more })
  world.run('', 30)
  return world
}
/** Puts something loose of the kit down in the air over a square. */
const throwIn = ({ w, land }, spec, col, row) => w.add(land, { ...spec, ...at(col, row) })

// ---- 1, The Three

test('1: three landings on the Three, and she is in the sea', () => {
  const { h, run, thing } = start(96, 55)
  const three = thing('three')
  assert.ok(run('left', 90, () => h.x < at(93, 0).x))
  run('', 60)
  assert.equal(rowOf(h.y), 56, where(h))
  assert.equal(three.digits, '3', 'walking about on it is nothing')
  for (const left of ['2', '1', '0']) {
    run('jump', 30)
    assert.ok(
      run('', 200, () => three.digits === left),
      left,
    )
    run('', 30)
  }
  assert.ok(run('', 400, () => h.swimming))
})

test('1: from the rope below three knocks with the head open it, and it counts back when she is gone', () => {
  const { h, run, thing } = start(93, 66)
  const three = thing('three')
  Object.assign(h, at(93, 61))
  run('up', 8)
  assert.ok(h.hold, 'she has the rope')
  assert.ok(
    run('up', 600, () => three.shown[0] !== '3'),
    'climbing against it knocks',
  )
  assert.ok(
    run('up', 900, () => h.y < at(0, 57).y),
    where(h) + ' ' + three.digits,
  )
  run('left+jump', 20)
  run('left', 60)
  assert.equal(rowOf(h.y) <= 56, true, where(h))
  assert.ok(run('', 3000, () => three.digits === '3'))
})

// ---- 3, A hundred

test('3: a hundred less one is ninety-nine, and with a dot there are two numbers', () => {
  assert.equal(less('100', null, 0), '099')
  assert.equal(less('100', null, 2), '099')
  assert.equal(less('000403', null, 5), '000402')
  assert.equal(less('000404', 3, 1), '000304')
  assert.equal(less('000404', 3, 5), '000403')
  assert.equal(less('000004', 3, 1), '000004')
})

test('3: she leaps the noughts, lands on the 1 and is gone, down to the counter', () => {
  const { h, run, thing } = start(83, 51)
  run('left', 60, () => h.x < at(81, 0).x)
  run('left+jump', 50)
  run('left', 40, () => h.ground)
  assert.equal(thing('hundred').digits, '099')
  run('', 40)
  assert.ok(
    run('', 400, () => h.ground && rowOf(h.y) >= 67),
    where(h),
  )
  assert.ok(colOf(h.x) >= 71 && colOf(h.x) <= 75, where(h))
})

test('3: something thrown on the 1 makes lids of the noughts, and she walks to the cliff', () => {
  const world = start(83, 51)
  const { h, run, thing } = world
  const cup = throwIn(world, dot({}), 73, 46)
  run('', 160)
  assert.equal(thing('hundred').digits, '099')
  assert.ok(rowOf(cup.y) > 54, 'what was thrown has gone down')
  run('left', 160, () => h.x < at(75, 0).x + 4)
  assert.equal(rowOf(h.y), 51, where(h))
  run('left+jump', 40)
  assert.ok(run('left', 60, () => h.ground))
  assert.ok(colOf(h.x) <= 71 && rowOf(h.y) <= 51, where(h))
})

test('3: from the cliff the 1 carries whoever only walks, and one leap leads over the noughts', () => {
  const { h, run, thing } = start(70, 51)
  run('right', 120, () => h.x > at(74, 0).x + 2)
  assert.equal(rowOf(h.y), 51)
  run('right+jump', 50)
  run('right', 60, () => h.ground)
  assert.equal(where(h).split(',')[1], '51', where(h))
  assert.ok(colOf(h.x) >= 81)
  assert.equal(thing('hundred').digits, '100')
})

test('3: whoever is among the noughts when they would shut is not caught by them', () => {
  const { w, h, run, thing } = start(83, 51)
  const hundred = thing('hundred')
  run('left', 60, () => h.x < at(80, 0).x)
  assert.ok(run('', 60, () => h.y > at(0, 53).y))
  write(hundred, w, '099')
  run('', 200)
  assert.ok(!h.rewound)
  assert.equal(rowOf(h.y), 54, 'she stands on the board under them')
  assert.equal(hundred.shown[2], '0', 'and the last one stays open above her')
  run('left', 60)
  run('', 60)
  assert.equal(hundred.shown.join(''), '099')
  assert.equal(rowOf(h.y), 57, where(h))
})

test('3: with ninety-nine shut above her she waits in the pocket until it has counted back', () => {
  const { w, h, run, thing } = start(77, 57)
  const hundred = thing('hundred')
  write(hundred, w, '099')
  run('', 60)
  assert.deepEqual(hundred.shown.join(''), '099')
  assert.ok(run('', 3200, () => hundred.shown.join('') === '100'))
  run('right', 30, () => colOf(h.x) >= 79)
  run('jump', 45)
  run('', 60)
  assert.equal(where(h), '79,54')
  run('right+jump', 45)
  assert.ok(run('right', 60, () => h.ground))
  assert.ok(colOf(h.x) >= 81 && rowOf(h.y) <= 52, where(h))
})

test('A dot laid between two slabs makes two numbers, survives a save and can be taken out again', () => {
  const world = start(70, 51)
  const { w, h, run, thing } = world
  const hundred = thing('hundred')
  run('right', 120, () => h.x > at(74, 0).x)
  run('', 10)
  const ball = throwIn(world, dot({}), 74, 48)
  w.gear.tools.carry.lift(ball)
  run('', 5)
  assert.equal(w.target(h)?.label, 'Set in')
  run('use', 1)
  run('', 80)
  assert.equal(hundred.dot, 0)
  assert.ok(!w.carried)
  assert.equal(w.target(h)?.label, 'Take')
  run('use', 1)
  assert.equal(w.carried?.what, 'dot')
  assert.equal(hundred.dot, null)
})

test('A number that keeps is as it was after a save, with its dot', () => {
  const { w, land } = start(70, 51)
  const it = w.add(land, { ...number({ id: 'try', digits: '000403', keeps: 'try' }), ...at(20, 30) })
  write(it, w, '000402')
  it.dot = 3
  write(it, w, '000401')
  assert.equal(land.kept.try, '0004.01')
  w.begin(it)
  assert.equal(it.digits, '000401')
  assert.equal(it.dot, 3)
})

// ---- 4, Low, low, low, dot, tall

const words = ['hello', 'home', 'snail', 'moon', 'is', 'all', 'nowhere', 'nobody']
const withWord = (text, col, row = 36) => {
  const world = start(col, row)
  world.land.kept.word = text
  world.run('', 5)
  return world
}
/** Runs on to the right and leaps whenever something stops her. `lift` takes what lies in her way. */
function press(world, lift, goal, steps = 40) {
  const { h, w, run } = world
  for (let n = 0; n < steps && !goal(); n++) {
    run('right', 12, goal)
    if (!h.against || goal()) continue
    if (lift && !w.carried && w.target(h)?.label === 'Lift') run('use', 1)
    else {
      run('right+jump', 26, goal)
      run('', 80, () => h.ground)
    }
  }
}

test('4: with every one of the eight words she gets over the first gap', () => {
  for (const text of words) {
    const world = withWord(text, 164)
    const { h, run } = world
    const end = at(168 + 2 * Math.min(6, text.length), 0).x - 16
    press(world, true, () => h.x >= end && h.ground)
    const over = () => h.x > at(180, 0).x
    if (!run('right+jump', 60, over)) run('right', 60, () => over() || h.ground)
    assert.ok(run('', 120, () => h.ground))
    assert.ok(colOf(h.x) >= 179 && rowOf(h.y) <= 36, text + ' ' + where(h))
  }
})

test('4: only the snail lifts her onto the ledge behind the second gap, and only without its dot', () => {
  for (const text of words)
    for (const lift of [true, false]) {
      const world = withWord(text, 181)
      const { h, run } = world
      press(world, lift, () => colOf(h.x) >= 194 && rowOf(h.y) === 31)
      const there = rowOf(h.y) === 31
      assert.equal(there, text === 'snail' && lift, text + (lift ? '' : ', the dot left lying'))
      if (there) continue
      // Nobody is caught: back on the step, or down in the hall.
      for (let n = 0; n < 30 && rowOf(h.y) < 50; n++) {
        run('left', 40)
        run('left+jump', 40)
      }
      run('left', 60)
      assert.ok(rowOf(h.y) >= 50 || colOf(h.x) < 184, text + ' ' + where(h))
    }
})

test('4: the word goes when she goes, and no letter is ever set where she is', () => {
  const world = withWord('snail', 181)
  const { h, run, thing } = world
  const second = thing('second-field')
  run('right', 60)
  assert.ok(second.set.filter(Boolean).length > 3)
  run('left', 60)
  run('', 90)
  assert.ok(!second.set.some(Boolean))
  // Falling into the gap from above she is not walled in.
  Object.assign(h, { ...at(186, 37), vx: 0, vy: 0 })
  for (let n = 0; n < 200; n++) {
    run('right', 1)
    for (const box of world.w.boxesOf(second))
      assert.ok(h.x + 7 <= box.left || h.x - 7 >= box.right || h.y <= box.top || h.y - 34 >= box.bottom)
  }
})

test('4: turning round in the middle she always has letters on both sides', () => {
  const world = withWord('nowhere', 164)
  const { h, run } = world
  press(world, true, () => colOf(h.x) >= 174)
  for (let n = 0; n < 6; n++) {
    run(n % 2 ? 'right' : 'left', 25)
    assert.ok(rowOf(h.y) <= 36, where(h))
  }
})

test('4: the dot stays in her hands when the word goes, and another i has none of its own meanwhile', () => {
  const world = withWord('snail', 164)
  const { w, h, run, land } = world
  press(world, true, () => !!w.carried)
  assert.equal(w.carried?.what, 'dot')
  const ball = w.carried
  assert.ok(run('left', 300, () => colOf(h.x) < 165))
  run('', 120)
  assert.equal(w.carried, ball)
  run('right', 110)
  const dots = () => land.things.filter((it) => it.what === 'dot' && !it.gone)
  assert.equal(dots().length, 1)
  run('use', 1)
  run('', 60)
  // Put down and written again there is still only one.
  run('left', 160)
  run('right', 100)
  assert.equal(dots().length, 1)
})

test('4: once she has stood on the ledge a cord hangs down to the hall, for good', () => {
  const world = withWord('snail', 181)
  const { w, h, run, land } = world
  press(world, true, () => colOf(h.x) >= 194 && rowOf(h.y) === 31)
  run('', 120)
  assert.ok(w.found.has('overflow/ledge-cord'))
  const other = open('overflow', { ...at(191, 56), found: [...w.found] })
  other.run('', 20)
  other.run('right', 60, () => other.h.x > at(193, 0).x)
  other.run('jump+up', 40)
  assert.ok(
    other.run('up', 700, () => rowOf(other.h.y) <= 32),
    where(other.h),
  )
  other.run('right+jump', 40)
  other.run('right', 40)
  assert.equal(rowOf(other.h.y), 31, where(other.h))
  assert.ok(land.kept.word === 'snail')
})

// ---- 2, Nothing Is Wrong

const standing = (land) =>
  land.things.filter((it) => it.group === 'box' && it.state === 'open').map((it) => it.n)
const goTo = ({ h, run }, x) => run(h.x < x ? 'right' : 'left', 400, () => Math.abs(h.x - x) < 3)
/** Agrees until so many boxes stand. */
function agree(world, count) {
  const { h, run, thing } = world
  goTo(world, at(162, 0).x)
  run('right+jump', 40)
  run('right', 40, () => h.ground)
  for (let n = 0; n < count - 1; n++) {
    goTo(world, thing('box-' + n).x + 30)
    run('', 20)
    assert.equal(h.ground?.name, 'box-' + n)
    run('use', 1)
    run('', 50)
  }
}

test('2: agreeing eight times builds a stair, takes her up, and from the last box the step is one leap away', () => {
  const world = start(161, 56)
  const { w, h, run, land } = world
  agree(world, 8)
  assert.deepEqual(standing(land), [0, 1, 2, 3, 4, 5, 6, 7])
  assert.equal(h.ground.name, 'box-7')
  assert.equal(rowOf(h.y), 40)
  goTo(world, at(185, 0).x)
  run('left+jump', 40)
  run('left', 60, () => h.ground)
  assert.equal(rowOf(h.y), 36, where(h))
  run('', 10)
  assert.ok(w.found.has('overflow/box-0'), 'it is done')
  // The next time seven stand there from the beginning.
  const next = open('overflow', { ...at(161, 56), found: [...w.found] })
  assert.deepEqual(standing(next.land), [0, 1, 2, 3, 4, 5, 6])
})

test('2: agreeing to the last one shuts them all under her, and then it begins anew', () => {
  const world = start(161, 56)
  const { h, run, land } = world
  agree(world, 8)
  goTo(world, h.x + 25)
  run('use', 1)
  assert.ok(
    run('', 400, () => h.ground?.kind === 'ground' && rowOf(h.y) > 54),
    where(h),
  )
  assert.ok(run('', 400, () => standing(land).length === 1))
  assert.ok(!h.rewound)
})

test('2: no closes a box and those above it, the first one stays, and to the last one it is an answer', () => {
  const world = start(161, 56)
  const { w, h, run, land, thing } = world
  agree(world, 4)
  goTo(world, thing('box-1').x - 40)
  run('', 60)
  goTo(world, thing('box-1').x - 40)
  assert.equal(h.ground?.name, 'box-1', where(h))
  assert.equal(w.target(h)?.label, 'Cancel')
  run('use', 1)
  run('', 260)
  assert.deepEqual(standing(land), [0])
  goTo(world, thing('box-0').x - 40)
  run('use', 1)
  run('', 200)
  assert.deepEqual(standing(land), [0])

  const other = start(161, 56)
  agree(other, 8)
  goTo(other, other.thing('box-7').x - 45)
  other.run('', 10)
  other.run('use', 1)
  other.run('', 300)
  assert.equal(standing(other.land).length, 8)
  assert.ok(other.w.found.has('overflow/box-0'))
})

test('2: from the floor and from the side the boxes hold nobody up, and two words can be read on them', () => {
  const world = start(161, 56)
  const { w, h, run, thing, land } = world
  assert.ok(
    run('right', 400, () => colOf(h.x) >= 180),
    'she walks past the first one',
  )
  goTo(world, at(161, 0).x)
  agree(world, 4)
  const third = thing('box-3')
  const spot = [-60, -50, -40, -30, -20, -10, 0].find((u) => {
    goTo(world, third.x + u)
    run('', 5)
    return w.target(h)?.label === 'Read'
  })
  assert.ok(spot !== undefined)
  run('use', 1)
  assert.equal(land.kept.word, 'is')
  assert.equal(standing(land).length, 4)
  assert.notEqual(w.target(h)?.label, 'Read')
})

test('2: behind her back, from the third box, somebody says thank you', () => {
  const world = start(161, 56)
  const { w, h, run } = world
  agree(world, 3)
  goTo(world, at(171, 0).x)
  run('left+jump', 45)
  run('left', 60, () => h.ground)
  assert.equal(rowOf(h.y), 46, where(h))
  goTo(world, at(164, 0).x)
  run('use', 1)
  assert.ok(w.found.has('overflow/z'))
})
