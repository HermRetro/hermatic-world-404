import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import ways from './ways/undercroft.js'
import def from '../../src/lands/undercroft/index.js'

// Puzzles 8 to 14, played with keys. Columns and rows of the land; a row is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y) + (h.old ? ' then' : '')

/** She stands at a square and does these things: `right:20` holds a key for twenty steps, `:60` waits. */
function play(col, row, keys = '', { on = [], ...options } = {}) {
  const world = open('undercroft', { ...at(col, row), ...options })
  for (const name of on) world.w.set(world.land, name, true, true)
  world.run('', 20)
  const more = (text) => {
    for (const part of text.split(' ').filter(Boolean)) {
      const [held, steps] = part.split(':')
      world.run(held, Number(steps))
    }
    return world
  }
  return Object.assign(more(keys), { more, on: (name) => !!world.w.on(world.land, name) })
}
/** The same place in a game that was saved and loaded again. */
const again = (world, col, row, options = {}) =>
  play(col, row, '', {
    found: [...world.w.found],
    kept: JSON.parse(JSON.stringify(world.w.memories().kept.undercroft)),
    ...options,
  })

// ---- 13. Number 4

// Where she stands to knock, in the order of the postman.
const round = [
  ['3', 90, 16],
  ['5', 86, 22],
  ['7', 149, 17],
  ['9', 95, 56],
  ['11', 30, 11],
  ['12', 124, 76],
  ['10', 121, 56],
  ['8', 111, 56],
  ['6', 60, 73],
]
const knockAt = (number, world, options) => {
  const [, col, row] = round.find(([name]) => name === number)
  const next = world ? again(world, col, row, options) : play(col, row)
  assert.equal(next.w.target(next.h)?.label, 'Knock', number)
  return next.more('use:1 :160')
}
const lamps = (world) =>
  world.land.things.filter((it) => it.number && it.lit(it, world.w)).map((it) => it.number)

test('13: One knock at every house in the order of the round, two at 4 and a wait, and she can go in', () => {
  let world
  for (const [n, [number]] of round.entries()) {
    world = knockAt(number, world)
    assert.equal(lamps(world).length, n + 1, number)
  }
  const four = again(world, 116, 10)
  four.more('right:8 use:1 :30 use:1 :110')
  assert.ok(!four.on('four'), 'not before she has waited')
  four.more('down:400')
  assert.ok(four.on('four'))
  // The slab is a step now: down into the house, onto the shelf, and out again the same way.
  four.more(':240')
  assert.ok(rowOf(four.h.y) === 16 || rowOf(four.h.y) === 19, where(four.h))
  const inside = again(four, 118, 19)
  for (const row of [16, 13, 10]) {
    inside.run(row === 10 ? 'jump+left' : 'jump', 40)
    inside.run('', 200, () => inside.h.ground)
    assert.equal(rowOf(inside.h.y), row, where(inside.h))
  }
})

test('13: A knock out of turn puts out the last lamp only, and not where one burns already', () => {
  let world
  for (const number of ['3', '5', '7']) world = knockAt(number, world)
  assert.deepEqual(knockAt('5', world) && lamps(world).sort(), ['3', '5', '7'])
  const wrong = knockAt('12', world)
  assert.deepEqual(lamps(wrong).sort(), ['3', '5'])
  // It goes on from there.
  assert.deepEqual(lamps(knockAt('7', wrong)).sort(), ['3', '5', '7'])
  // With nothing lit there is nothing to lose.
  assert.deepEqual(lamps(knockAt('8')), [])
})

test('13: Knocking on and on at one door counts once', () => {
  const world = knockAt('3')
  world.more('use:1 :30 use:1 :30 use:1 :300 use:1 :200')
  assert.deepEqual(lamps(world), ['3'])
})

test('13: Number 4 stays shut to one knock, three, no patience, or a round that is not done', () => {
  const kept = { round: 9 }
  for (const [name, keys, options] of [
    ['one', 'use:1 :110 down:400', { kept }],
    ['three', 'use:1 :30 use:1 :30 use:1 :110 down:400', { kept }],
    ['gone', 'use:1 :30 use:1 :110 :60 left:60 down:400', { kept }],
    ['too early', 'use:1 :30 use:1 :110 down:400', { kept: { round: 8 } }],
  ]) {
    const world = play(116, 10, 'right:8 ' + keys, options)
    assert.ok(!world.on('four'), name)
    // And it is not spoilt by that.
    if (options.kept.round < 9) continue
    const right = again(world, 116, 10).more('right:8 use:1 :30 use:1 :110 down:300')
    assert.ok(right.on('four'), name)
  }
  // Standing still is waiting too.
  assert.ok(play(116, 10, 'right:8 use:1 :30 use:1 :600', { kept }).on('four'))
})

test('13: The errand makes every slot clap as often as its place in the round', () => {
  const world = play(95, 56)
  const claps = new Map()
  for (const it of world.land.things.filter((one) => one.number)) claps.set(it.number, 0)
  const { call } = world.w
  world.w.call = (name, x, y, by, ...rest) => {
    if (name === 'flap') claps.set(by.number, claps.get(by.number) + 1)
    return call(name, x, y, by, ...rest)
  }
  call('tune:errand', world.h.x, world.h.y, null, 9000)
  world.run('', 1200)
  for (const [n, [number]] of round.entries())
    if (['9', '10', '8'].includes(number)) assert.equal(claps.get(number), n + 1, number)
})

test('13: In Number 4 she lies down as well as at a fire, and finds the letter', () => {
  const world = play(116, 19, 'use:1 :30', { on: ['four'] })
  assert.ok(world.w.found.has('letter:pim'))
  const bed = play(120, 19, 'down:300', { on: ['four'] })
  assert.equal(bed.w.rest?.land, 'undercroft')
  assert.ok(bed.w.sky.restful(bed.h))
})

// ---- 12. Somebody with a lantern

const wired = { gear: ['handheld', 'cable'], on: ['sundial'] }
// Plugs in beside her, steps aside, falls through the floor of the Round Room onto the sleeve, and walks along it.
const toTheGlove = (world) => {
  world.more('use:1 :20 left:16 :10 use:180')
  assert.ok(world.h.old && rowOf(world.h.y) === 21, where(world.h))
  world.run('use+left', 200, () => world.h.x <= at(56, 0).x + 2)
  return world
}

test('12: With one end in the dial and the other in the sleeve the lantern burns, for good', () => {
  const world = toTheGlove(play(60, 17, '', wired))
  assert.equal(world.w.target(world.h)?.label, 'Join')
  world.more('use+jump:2 use:60')
  assert.ok(world.on('statue'), where(world.h))
  // Letting go is refused in the rock; off the end of the sleeve she comes down on the street.
  world.more(':60')
  assert.ok(world.h.old)
  world.run('left', 300, () => !world.h.old)
  assert.ok(!world.h.old, where(world.h))
  assert.ok(world.run('', 400, () => world.h.ground))
  // The dust has settled some seconds later.
  world.run('', 1000)
  assert.ok(world.thing('outline').age >= 5.5)
  const later = again(world, 63, 56)
  assert.ok(later.on('statue') && later.thing('outline').age > 5.5)
  assert.equal(later.thing('dead-lantern').warm, 1)
})

test('12: Without current, without a cable or from below nothing comes of it', () => {
  const early = play(60, 17, '', { ...wired, on: [] })
  toTheGlove(early).more('use+jump:2 use:60')
  assert.ok(!early.on('statue'))
  // It is lit as soon as the dial runs.
  early.w.set(early.land, 'sundial', true, true)
  early.more('use:20')
  assert.ok(early.on('statue'))
  const none = play(60, 17, 'use:180', { gear: ['handheld'], on: ['sundial'] })
  none.run('use+left', 200, () => none.h.x <= at(56, 0).x + 2)
  none.more('use+jump:2 use:60')
  assert.ok(!none.on('statue'))
  // Today it cannot be reached through the rock.
  const today = play(56, 17, '', wired)
  assert.notEqual(today.w.target(today.h)?.label, 'Join')
})

test('12: Walking off the sleeve with the cable in her hand spoils nothing', () => {
  const world = toTheGlove(play(60, 17, '', wired))
  world.run('use+left', 200, () => rowOf(world.h.y) > 22)
  // It holds her, and she lets go.
  world.more(':60 jump:10 :400')
  assert.ok(!world.on('statue') && !world.h.old && world.h.ground, where(world.h))
  const back = again(world, 60, 17, wired)
  toTheGlove(back).more('use+jump:2 use:60')
  assert.ok(back.on('statue'))
})

// ---- 10. Left is down

test('10: The five floors of the page hold, and behind the last wall is the den', () => {
  const world = play(114, 78, 'jump+up:30')
  const { h, run } = world
  // Out of the shaft into the lowest on the right, then left, up, up, left.
  run('up', 400, () => h.y < at(0, 74).y)
  run('jump+left', 30)
  run('left', 120, () => h.x < at(110, 0).x)
  world.more(':120')
  assert.equal(where(h), '110,74')
  run('left', 120, () => h.x < at(107, 0).x)
  world.more(':120')
  assert.equal(rowOf(h.y), 74)
  for (const row of [70, 66]) {
    run('left', 60, () => h.x < at(106, 0).x + 4)
    run('up', 200, () => h.y < at(0, row).y - 6)
    run('left+jump', 30)
    world.more(':120')
    assert.equal(rowOf(h.y), row, where(h))
  }
  run('left', 200, () => h.x < at(103, 0).x)
  world.more(':150')
  assert.equal(rowOf(h.y), 66, where(h))
  // The wall is only painted.
  run('left', 200, () => colOf(h.x) <= 96)
  assert.equal(where(h), '96,66')
  run('left', 200)
  assert.equal(rowOf(h.y), 66)
  assert.ok(world.on('den'))
  // And out by the wardrobe.
  world.more('right:8 left:10 use:1 :60 left:200')
  assert.ok(colOf(h.x) < 91, where(h))
})

test('10: Every other floor lets go of whoever stands, never catches her, and comes back', () => {
  for (const [col, row] of [
    [98, 70],
    [102, 70],
    [110, 70],
    [110, 66],
    [102, 62],
    [106, 62],
    [110, 62],
    [98, 74],
    [102, 74],
  ]) {
    const world = play(col, row)
    Object.assign(world.h, at(col, row))
    const floor = world.land.things.find((it) => it.swings && Math.abs(it.x - at(col, 0).x) < 9 && Math.abs(it.y - at(0, row).y) < 4) // prettier-ignore
    assert.ok(
      world.run('', 90, () => floor.state === 'open'),
      col + ',' + row,
    )
    // Whatever she falls through on her way, she comes down somewhere, and the doors shut behind her.
    world.more(':1400')
    assert.ok(world.h.ground && rowOf(world.h.y) > row, col + ',' + row + ' ' + where(world.h))
    assert.equal(floor.state, 'shut')
  }
})

// ---- 8. A Girl Arrives

/** She walks to the middle of a column and stops there, looking the way she came. */
function goTo(world, col) {
  const { h, run } = world
  const goal = at(col, 0).x
  if (Math.abs(h.x - goal) > 4) {
    const right = h.x < goal
    const ends = () => (right ? h.x > goal - 4 : h.x < goal + 4)
    assert.ok(run(right ? 'right' : 'left', 900, ends), 'on the way to ' + col + ' at ' + where(h))
  }
  return world.more(':12')
}
const moments = {
  rests: (world) => goTo(world, 145).more('down:110 :10'),
  leaps: (world) => goTo(world, 151).more('jump:20 :80'),
  looksBack: (world) => goTo(world, 142).more('left:1 :150'),
  knocks: (world) => goTo(world, 148).more('use:1 :10'),
  looksAtUs: (world) => goTo(world, 139).more('left:1 use:220'),
}
const act = (world, names) => {
  for (const name of names) moments[name](world)
  return world
}
const told = (world) => world.thing('comedy').n
const four = ['rests', 'leaps', 'looksBack', 'knocks']
const screen = { gear: ['handheld'] }

test('8: Five moments in the order of the poster, the last through the screen, and the trap opens for good', () => {
  const world = play(137, 36, 'right:10 jump+right:40 right:20', screen)
  assert.equal(rowOf(world.h.y), 33, where(world.h))
  for (const [n, name] of four.entries()) assert.equal(told(act(world, [name])), n + 1, name)
  assert.ok(!world.on('stage') && !world.on('supper'))
  act(world, ['looksAtUs'])
  assert.ok(world.on('stage'))
  // The bag comes down only when she looks up from the screen again.
  assert.equal(world.thing('page:crayon-3')?.gone ?? false, false)
  world.more(':400')
  // Down through the trap to the paper, and up the rope of the bag.
  world.run('right', 400, () => rowOf(world.h.y) === 37)
  world.more(':60')
  assert.equal(rowOf(world.h.y), 37, where(world.h))
  const [col, row] = ways.find((way) => way.gives.includes('page:crayon-3')).at
  goTo(world, col)
  assert.equal(where(world.h), col + ',' + (row + 1))
  world.more('use:1 :60')
  assert.ok(world.w.found.has('page:crayon-3'), where(world.h))
  const later = again(world, 146, 37)
  goTo(later, 151).more('up:200 jump+left:60 :60')
  assert.equal(rowOf(later.h.y), 33, where(later.h))
  assert.equal(told(later), 5)
})

test('8: A wrong moment gets a cough, and it begins again', () => {
  const world = play(146, 33, '', screen)
  for (const [before, wrong] of [
    [[], 'leaps'],
    [['rests'], 'knocks'],
    [['rests', 'leaps'], 'knocks'],
  ]) {
    act(world, before)
    assert.equal(told(world), before.length)
    act(world, [wrong])
    assert.equal(told(world), 0, wrong)
  }
  // What has been right already may be done again.
  act(world, ['rests', 'leaps', 'leaps', 'rests'])
  assert.equal(told(world), 2)
  act(world, ['knocks'])
  // Only looking about costs nothing, and neither does the fifth without the four.
  act(world, ['rests', 'looksBack', 'looksAtUs'])
  assert.equal(told(world), 1)
  act(world, ['leaps', 'looksBack', 'knocks', 'looksAtUs'])
  assert.ok(world.on('stage'))
})

test('8: The light at the cross she took too early comes on and goes out again', () => {
  const world = goTo(play(146, 33), 148)
  const lit = () =>
    (world.thing('comedy').kind.light(world.thing('comedy'), world.w) ?? []).map(({ x }) => colOf(x))
  assert.deepEqual(lit(), [])
  world.more('use:1 :10')
  assert.deepEqual(lit(), [148])
  world.more(':120')
  assert.deepEqual(lit(), [])
})

test('8: Without the small screen the fifth is missing, and looking the other way is not looking at us', () => {
  const bare = act(play(146, 33), four)
  goTo(bare, 139).more('left:1 :300')
  assert.ok(!bare.on('stage') && told(bare) === 4)
  const turned = act(play(146, 33, '', screen), four)
  goTo(turned, 139).more('right:1 use:220')
  assert.ok(!turned.on('stage'))
  // She turns round without putting it away.
  turned.more('use+left:4 use:200')
  assert.ok(turned.on('stage'), where(turned.h))
})

// ---- 9. The last shelf

const carries = (world) => world.w.carried?.name
/** Takes up what lies at a column of this floor and brings it to the lift. */
function bring(world, col, name) {
  world.run(
    world.h.x < at(col, 0).x ? 'right' : 'left',
    600,
    () => Math.abs(world.h.x - at(col, 0).x) < 6,
  )
  world.more(':10 use:2 :30')
  assert.equal(carries(world), name)
  world.run('left', 600, () => world.h.x < at(92, 0).x + 10)
  assert.equal(world.w.target(world.h)?.label, 'Put in')
  return world.more('use:2 :10')
}

test('9: A dry book is too light and slides out again, a wet one holds the lift down for good', () => {
  const world = play(97, 96)
  bring(world, 97, 'dry-1')
  assert.ok(!world.on('lift'))
  world.more(':300')
  const dry = world.thing('dry-1')
  assert.ok(!world.on('lift') && !carries(world) && !dry.gone && rowOf(dry.y) === 96)
  assert.ok(Math.abs(dry.x - at(96, 0).x) < 64, 'it lies beside the lift')
  bring(world, 103, 'wet-1')
  world.more(':300')
  assert.ok(world.on('lift'))
  assert.equal(world.w.target(world.h)?.label, 'Get in')
  world.more('use:2 :200')
  assert.ok(world.h.y > at(0, 97).y, where(world.h))
  const later = again(world, 92, 96)
  assert.ok(later.on('lift') && later.thing('book-gap').up === 1)
  assert.equal(later.w.target(later.h)?.label, 'Get in')
})

test('9: Two dry ones do no more than one, and saving in the middle loses nothing', () => {
  const world = play(97, 96)
  bring(world, 97, 'dry-1')
  const later = again(world, 100, 93)
  later.more('use:2 :30')
  assert.equal(carries(later), 'dry-2')
  later.run('left', 600, () => later.h.x < at(92, 0).x + 10)
  later.more('use:2 :300')
  assert.ok(!later.on('lift'))
  for (const id of ['dry-1', 'dry-2', 'wet-1', 'wet-2']) assert.ok(!later.thing(id).gone, id)
  // The wet one still does it.
  bring(later, 103, 'wet-1')
  assert.ok(later.more(':300').on('lift'))
})

// ---- 11. The back stairs

test('11: E while she rises puts her on the balcony, eight times in ten, also with reduced motion', () => {
  for (const reduced of [false, true]) {
    let hits = 0
    for (let late = 1; late <= 23; late += 2.4) {
      const world = play(98, 56, '', screen)
      world.w.reduced = reduced
      world.more('jump:' + Math.round(late) + ' use+jump:120')
      if (world.h.old && rowOf(world.h.y) === 53) hits++
    }
    assert.ok(hits >= 8, hits + ' of 10')
  }
})

test('11: Up the old stair into the kitchen, down by the back door, and up again by the cloth', () => {
  const world = play(98, 56, 'jump:4 use+jump:100', screen)
  assert.equal(where(world.h), '98,53 then')
  // Letting go there costs a fall of three squares, no more.
  world.more(':90')
  assert.equal(where(world.h), '98,56')
  world.more('jump:4 use+jump:100 use+right:220 :60')
  assert.equal(rowOf(world.h.y), 50, where(world.h))
  assert.ok(!world.h.old && world.on('kitchen'))
  goTo(world, 109).more('use:1 :160')
  assert.ok(world.on('back-door'))
  assert.equal(rowOf(world.h.y), 56, where(world.h))
  const later = again(world, 110, 56)
  later.more('jump+up:30 up:160 jump+right:40 :60')
  assert.equal(rowOf(later.h.y), 50, where(later.h))
})

// ---- 14. The tin man

const key = { found: ['item:key'] }
const tin = (world) => world.thing('tin-man')
const burning = (world) => [1, 2, 3, 4].filter((n) => world.thing('lane-' + n).burns).length
/** She stands behind him and winds him up. */
const windHim = (world) => {
  assert.equal(where(world.h).slice(-3), ',56', where(world.h))
  assert.equal(world.w.target(world.h)?.label, 'Wind', where(world.h))
  return world.more('use:1 :110')
}
/** With a run-up over the hole in the lane, eastwards or, with `dir` -1, westwards. */
function leaps(world, dir = 1) {
  const [from, edge] = dir > 0 ? [109, 112] : [119, 116]
  const way = dir > 0 ? 'right' : 'left'
  goTo(world, from)
  world.run(way, 200, () => (world.h.x - at(edge, 0).x) * dir > 2)
  world.more(way + '+jump:50 ' + way + ':20 :20')
  assert.equal(rowOf(world.h.y), 56, where(world.h))
  return world
}
/** She comes down with the mail lift and walks east, over the hole, into the lamp shop. */
function comesDown() {
  const world = play(98, 36, '', key)
  Object.assign(world.h, { x: at(101, 0).x, y: at(0, 36).y, vy: 0 })
  world.more(':900')
  assert.equal(where(world.h), '101,55')
  world.more('right:60')
  return goTo(leaps(world), 125)
}

test('14: On a free way he lights all four, a kiosk opens, and he does his round by himself ever after', () => {
  const world = windHim(play(125, 56, '', key))
  world.run('', 120 * 18)
  assert.equal(burning(world), 3)
  assert.ok(!world.on('tin'))
  world.run('', 120 * 4)
  assert.ok(world.on('tin') && burning(world) === 4)
  world.run('', 120 * 14)
  assert.ok(Math.abs(tin(world).x - tin(world).homeX) < 1, 'he is home again')
  assert.equal(burning(world), 4)
  const later = again(world, 110, 56)
  assert.equal(burning(later), 4)
  later.run('', 120 * 5)
  assert.ok(tin(later).x < tin(later).homeX - 40, 'by himself')
  // The same key fits the booth.
  const booth = again(world, 92, 56)
  assert.equal(booth.w.target(booth.h)?.label, 'Wind')
  booth.more('use:1 :110')
  assert.ok(booth.on('waltz'))
})

test('14: The lift she came with sends him home and his lamps go out; sent up empty, it lets him pass', () => {
  const world = windHim(comesDown())
  world.run('', 120 * 25)
  assert.ok(!world.on('tin') && burning(world) === 0, 'all out again: ' + burning(world))
  // West again: onto the lift, and off it as it starts.
  leaps(world, -1)
  goTo(world, 104).more('left:60')
  world.run('left+jump', 60, () => world.h.x < at(102, 0).x)
  world.run('', 120, () => world.h.ground)
  assert.equal(where(world.h).slice(-2), '55', where(world.h))
  world.more(':50 right:60')
  assert.equal(rowOf(world.h.y), 56, where(world.h))
  goTo(leaps(world), 125)
  windHim(world).run('', 120 * 25)
  assert.ok(world.on('tin'), 'x ' + colOf(tin(world).x) + ' burning ' + burning(world))
})

test('14: Without the key he only clicks, and saving on his way loses the round and nothing else', () => {
  const bare = play(125, 56)
  assert.equal(bare.w.target(bare.h)?.label, 'Try')
  bare.more('use:1 :600')
  assert.ok(tin(bare).x === tin(bare).homeX)
  const world = windHim(play(125, 56, '', key))
  world.run('', 120 * 12)
  assert.ok(burning(world) > 0)
  const later = again(world, 125, 56)
  assert.equal(burning(later), 0)
  assert.equal(tin(later).x, tin(later).homeX)
  windHim(later).run('', 120 * 25)
  assert.ok(later.on('tin'))
})

test('14: Whoever stands in his way is waited for and then turned back from, and his ladder carries her', () => {
  const world = windHim(play(125, 56, '', key))
  goTo(world, 118)
  goTo(world, 117)
  world.run('', 120 * 8)
  assert.ok(tin(world).x > world.h.x, 'he has not gone past her')
  world.run('', 120 * 4)
  goTo(world, 125)
  windHim(world)
  const beside = windHim(play(125, 56, '', key))
  beside.run('', 120 * 10, () => tin(beside).mood === 'cross')
  const laid = tin(beside).ladder
  assert.ok(laid.right - laid.left > 44)
  Object.assign(beside.h, { x: (laid.left + laid.right) / 2, y: at(0, 56).y - 6, vy: 0 })
  beside.run('', 60)
  assert.equal(where(beside.h), '114,56')
  beside.run('', 240)
  assert.ok(tin(beside).ladder, 'not taken away under her feet')
  beside.run('right', 60)
  beside.run('', 120)
  assert.ok(!tin(beside).ladder)
})

test('13: Number 4 is rock to whoever looks from outside, until the slab goes down', () => {
  const shut = play(114, 10, ':30')
  const inside = shut.land.things.filter((it) => [111, 114, 117].some((col) => Math.abs(it.x - def.at[0] - 16 * col - 8) < 16) && rowOf(it.y) >= 16 && rowOf(it.y) < 20) // prettier-ignore
  assert.ok(inside.length > 3)
  for (const it of inside) assert.ok(shut.w.covered(it), it.id)
  shut.w.set(shut.land, 'four', true, true)
  shut.run('', 120)
  for (const it of inside) assert.ok(!shut.w.covered(it), it.id)
})
