import assert from 'node:assert/strict'
import test from 'node:test'
import { at, begin, colOf, ticks } from '../helpers/mines.mjs'

// The places of the Echo Mines nobody is sent to, found with keys: what shows that they are there, the way in and
// what they give. And what is different when she comes back on another day.
const has = ({ w }, name) => w.found.has(name)
const rowOf = (y) => Math.round((y - at(0, 0).y) / 16)
const until = (game, holds, seconds = 20, keys = '') => game.run(keys, ticks(seconds), holds)
/** Presses E and lets go of it. */
const press = ({ run }, after = 6) => {
  run('use', 1)
  run('', after)
}
/** She has been here so often before. */
const visit = (game, times) => game.w.recount({ mines: times })
/** Every call that is made from now on. */
function listen({ w }) {
  const calls = []
  const { call } = w
  w.call = (name, x, y, by, ...more) => {
    calls.push({ name, x, y, by, at: w.time })
    return call(name, x, y, by, ...more)
  }
  return calls
}
test('Three rings are for people: the cage stops at the shelf, she steps off, and it goes on without her', () => {
  const game = begin(16, 14)
  const { h, run, thing } = game
  h.x = thing('cage').ends[1].x
  run('', 20)
  run('use', 1)
  if (!until(game, () => h.ride, 10)) run('use', 1)
  run('', 60)
  for (let n = 0; n < 3; n++) press(game, 40)
  assert.ok(
    until(game, () => !h.ride, 15),
    `she is at ${colOf(h.x)}, ${rowOf(h.y)}`,
  )
  game.wait(0.3)
  assert.equal(rowOf(h.y), 5)
  assert.ok(
    until(game, () => thing('cage').y < h.y - 60, 15),
    'it goes on',
  )

  // What Toma has left there: the third time she looks there is something in the lid.
  const tin = thing('lunch-tin')
  game.go(colOf(tin.x))
  for (let n = 0; n < 2; n++) press(game, 80)
  assert.ok(!game.w.paper)
  press(game, 80)
  assert.equal(game.w.paper?.title, 'Inside the lid')
})

test('One and two rings do not stop the cage', () => {
  const game = begin(16, 14)
  const { h, run, thing } = game
  h.x = thing('cage').ends[1].x
  run('', 20)
  run('use', 1)
  if (!until(game, () => h.ride, 10)) run('use', 1)
  run('', 20)
  for (let n = 0; n < 2; n++) press(game, 20)
  until(game, () => !h.ride, 20)
  assert.ok(rowOf(h.y) < 0, `she is at row ${rowOf(h.y)}`)
})

test('Behind the boarded door somebody knocks at it from outside, for whoever sits on the warm bench', () => {
  const game = begin(8, 29)
  const calls = listen(game)
  game.run('down', ticks(6))
  const knocks = calls.filter((call) => call.name === 'knock-back')
  assert.equal(knocks.length, 4)
  const [first, second, third] = [1, 2, 3].map((n) => knocks[n].at - knocks[n - 1].at)
  assert.ok(first > 1.5 * second && third > 1.5 * second, 'long, short, long')
  assert.ok(knocks.every((call) => colOf(call.x) > 12))
})

test('The board counts her visits and goes back to nothing when she comes down hard', () => {
  const game = begin(56, 14)
  visit(game, 6)
  const { land, h, run } = game
  // A small hop is no bump.
  run('jump', 3)
  game.wait(1)
  assert.ok(!game.on('bumped'))
  run('jump', 60)
  game.wait(1)
  assert.ok(h.ground)
  assert.ok(game.on('bumped'))
  assert.equal(land.kept.bumped, 6)
  const later = begin(56, 14, { kept: { ...land.kept } })
  assert.equal(later.land.kept.bumped, 6)
  assert.ok(!later.on('bumped'), 'nobody holds it against her another day')
})

test('After eleven days without a bump there is something to eat, which is as hard as it looks', () => {
  for (const [days, there] of [
    [10, null],
    [11, 'Strike'],
  ]) {
    const game = begin(53.6, 14)
    visit(game, days)
    game.run('', 2)
    const it = game.thing('eleven')
    assert.equal(it.kind.prompt(it, game.w), there)
  }
})

test('The lens ring of the cabin throws its light out into the dark for good', () => {
  const game = begin(153, 14, { found: ['item:lens'] })
  for (let n = 0; n < 6 && !game.on('beam'); n++) press(game, 60)
  assert.ok(game.on('beam'))
  assert.ok(has(game, 'on:mines/beam'))
})

test('The jar on the balcony hears her fork, the chain runs down, and over it she comes to the bell', () => {
  const none = begin(118, 36)
  const chain = none.thing('balcony-chain')
  none.wait(3)
  assert.ok(chain.long < 20)
  const game = begin(118, 36, { found: ['item:fork'] })
  assert.ok(!game.on('jar'))
  press(game, 200)
  assert.ok(game.on('jar'))
  const { h, run, thing } = game
  game.wait(2)
  assert.equal(thing('balcony-chain').long, 80)
  assert.ok(h.ground)
  run('left', ticks(4), () => h.x < at(114, 0).x)
  run('left+jump', 90, () => h.hold)
  assert.ok(h.hold, `she is at ${colOf(h.x)}, ${rowOf(h.y)}`)
  const bell = thing('bell')
  for (let n = 0; n < 8 && !has(game, 'mines/bell'); n++) {
    if (h.hold) {
      until(game, () => h.x > at(111.4, 0).x, 4, 'right')
      until(game, () => h.x < bell.x + 40, 4, 'left')
      run('left+jump', 1)
    }
    until(game, () => has(game, 'mines/bell') || h.ground, 3, 'left')
  }
  assert.ok(has(game, 'mines/bell'), `she is at ${colOf(h.x)}, ${rowOf(h.y)}`)
})

test('Through the telescope somebody sits on the other balcony, once, and never on the first day', () => {
  const first = begin(116, 36)
  press(first)
  assert.equal(first.thing('telescope').sat, false)
  const game = begin(116, 36)
  visit(game, 2)
  press(game)
  assert.equal(game.thing('telescope').sat, true)
  game.wait(4)
  press(game)
  assert.equal(game.thing('telescope').sat, false)
  const third = begin(116, 36, { found: [...game.w.found] })
  visit(third, 3)
  press(third)
  assert.equal(third.thing('telescope').sat, false)
})

test('Behind the rock that is none hangs a mirror that is two seconds late', () => {
  const game = begin(112.5, 56)
  const { h, run } = game
  assert.ok(
    until(game, () => h.x > at(117, 0).x, 6, 'right'),
    `the rock holds her at ${colOf(h.x)}`,
  )
  assert.equal(game.thing('late-mirror').late, 2)
  run('', 10)
  const target = game.w.target(h)
  assert.ok(target, 'something here answers')
})

test('Whoever sits still over the Old One has a chin beside her, and it hums when it is scratched', () => {
  const game = begin(47.6, 68, { found: ['on:mines/hatch'] })
  const calls = listen(game)
  // Something rang here, and it comes to see who that is.
  game.w.call('chime', game.h.x, game.h.y - 10, null, 480, { voice: 'low', note: 0 })
  const came = until(game, () => game.thing('chin').up === 1, 40, 'down')
  assert.ok(came)
  press(game, 2)
  assert.ok(calls.some((call) => call.name === 'hum'))
  // The one tone that is in no crystal: played to them, they lean over to her, and none of them rings.
  const stones = begin(85.5, 44)
  stones.w.call('hum', stones.h.x, stones.h.y - 24, stones.h, 256)
  stones.wait(0.8)
  const near = stones.land.things.filter((it) => it.leans)
  assert.ok(near.length > 1)
  assert.ok(near.every((it) => it.leans.way === Math.sign(stones.h.x - it.x) && !(it.rang > 0)))
})

test('In the seat in the heart she hears where something is left, and nothing when all is found', () => {
  const game = begin(103, 44, { found: ['on:mines/heart'] })
  const stool = game.thing('stool')
  game.run('down', ticks(4))
  assert.ok(stool.shows)
  const all = begin(103, 44, { found: ['on:mines/heart', ...stool.hears.map((one) => one.name)] })
  all.run('down', ticks(4))
  assert.equal(all.thing('stool').shows, null)
})

test('To whoever sings in the warm chair a third voice answers, once in a visit', () => {
  const game = begin(18, 56, { found: ['on:mines/canon'] })
  const calls = listen(game)
  game.run('down', ticks(1.2))
  const low = game.land.things.find((it) => it.voice === 'low' && Math.abs(colOf(it.x) - 18) < 12)
  const sing = () => game.w.call('chime', low.x, low.y - 10, low, 480, { voice: 'low', note: 0 })
  sing()
  game.run('down', ticks(6))
  assert.equal(calls.filter((call) => call.name === 'aunt').length, 2)
  sing()
  game.run('down', ticks(6))
  assert.equal(calls.filter((call) => call.name === 'aunt').length, 2)
})

test('At the fifth place of the table a fifth lamp burns, and Una counts it another day', () => {
  const wrong = begin(140, 79)
  wrong.run('down', ticks(3))
  assert.ok(!wrong.on('fifth'))
  const game = begin(145, 79)
  game.run('down', ticks(3))
  assert.ok(game.on('fifth'))
  assert.ok(has(game, 'on:mines/fifth'))
})

test('The mouse goes through the Shy Door as if it were open, and sits down when somebody runs', () => {
  const game = begin(30, 36)
  const mouse = game.thing('errand')
  const start = mouse.x
  assert.ok(until(game, () => mouse.x > start + 120, 30))
  game.h.x = mouse.x - 30
  game.run('right', 40)
  assert.ok(mouse.scared > 0)
})

test('Whoever leans against the shut lips of the Shy Door does not make them flutter', () => {
  const game = begin(30, 36)
  const heard = []
  const { noise } = game.w
  game.w.noise = (name, ...more) => {
    heard.push(name)
    return noise(name, ...more)
  }
  game.run('right', 300)
  assert.ok(heard.filter((name) => name === 'shut').length <= 1)
  assert.ok(heard.filter((name) => name === 'heave').length <= 1)
})

test('The mole looks out at a low stone and points down', () => {
  const game = begin(27, 56)
  const mole = game.thing('mole')
  game.w.call('chime', mole.x + 40, mole.y - 10, null, 300, { voice: 'low', note: 0 })
  game.wait(0.6)
  assert.ok(game.w.time - mole.at < 1)
})

test('Una reads her letter, and from then on a lamp hangs there', () => {
  const game = begin(57, 14, { found: ['letter:una'] })
  assert.ok(!has(game, 'sent:una'))
  press(game)
  assert.ok(until(game, () => has(game, 'sent:una'), 12))
  const hook = game.thing('hook-42')
  assert.ok(hook.kind.light(hook, game.w))
})

test('E held on after something has answered opens the handheld, and a short press does not', () => {
  for (const [held, looks] of [
    [0.1, false],
    [1, true],
  ]) {
    const game = begin(85.5, 44, { gear: ['handheld'] })
    const calls = listen(game)
    game.run('use', ticks(held))
    assert.ok(calls.some((call) => call.name === 'chime'))
    assert.equal(!!game.h.looking, looks)
    game.wait(1)
    assert.ok(!game.h.hold && !game.h.looking)
    game.go(88)
  }
})

test('Una has something to say about whatever has been put right, and something small on every other day', () => {
  const known = ['item:fork', 'mines/una/met', 'mines/una/gave/item:fork']
  for (const [found, times, line] of [
    [['on:mines/heart'], 1, 'I stopped counting.'],
    [['on:mines/fifth'], 1, "Forty-two. Don't tell me. I like it."],
    [['home:mines-2'], 1, "I do the Miner's Sun on my fingers. Takes two goes."],
    [['on:mines/sat'], 1, 'Toma? He was here. It was lunch.'],
    [['sent:una'], 1, "It was 'come'."],
    [['on:mines/canon'], 12, 'Baked this at ten. Let it cool for one.'],
    [['on:mines/canon'], 5, 'Moths go on a different sheet.'],
  ]) {
    const game = begin(57, 14, { found: [...known, ...found] })
    visit(game, times)
    const told = new Set()
    for (let n = 0; n < 26; n++) {
      press(game, 50)
      told.add(game.w.line?.text)
    }
    assert.ok(told.has(line), `${line} is not among ${[...told].join(' | ')}`)
  }
})

test('In every room at least three things answer to E without being any use', () => {
  const { land } = begin(8, 16)
  const rooms = new Map()
  for (const it of land.things) {
    if (!it.kind.prompt || it.era === 'then') continue
    const room = Math.floor(colOf(it.x) / 40) + ',' + Math.floor((it.y - land.top - 1) / 320)
    rooms.set(room, [...(rooms.get(room) ?? []), it.name])
  }
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 4; x++) {
      const small = (rooms.get(x + ',' + y) ?? []).filter((name) => !/leaf|horn|\/\d/.test(name))
      assert.ok(small.length >= 3, `${x},${y}: ${small.join(' ')}`)
    }
})

test('Whatever lives in the mine is somewhere, in every room', () => {
  const upper = '8,13 60,13 100,13 148,13 14,35 48,36 103,43 130,35'
  const lower = '20,55 60,55 101,55 130,45 25,65 60,67 97,73 138,73'
  for (const start of `${upper} ${lower}`.split(' ')) {
    const { w, wait } = begin(...start.split(',').map(Number))
    wait(3)
    const lost = w.awake.filter((it) => !Number.isFinite(it.x + it.y)).map((it) => it.name)
    assert.deepEqual(lost, [], 'from ' + start)
  }
})
