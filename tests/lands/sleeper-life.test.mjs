import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { aboard } from '../../src/lands/sleeper/parts/counting.js'
import { people, prints } from '../../src/lands/sleeper/texts.js'
import { hookOf, lineOf, standing, wide } from '../../src/lands/sleeper/line.js'
import { secrets } from '../../src/lands/sleeper/finds/secrets.js'
import { furniture } from '../../src/lands/sleeper/furniture/index.js'
import { small } from '../../src/lands/sleeper/small/index.js'

const { bear } = people

// Who lives on the Sleeper and what there is to find: every secret with real keys, what of it is kept through a
// save, and what is so when she comes back another day.
const [left, top] = [6960, -2236]
const place = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const colOf = ({ x }) => (x - left) / 16

/** She stands in a column on the floor of a row. `at` hangs the piece `of` with its left edge at a column. */
function stand(col, row, { of = 'h', at, still = false, ...more } = {}) {
  const world = open('sleeper', { ...place(col, row), ...more })
  if (at !== undefined) {
    const { land, h, run } = world
    const line = lineOf(land)
    const hang = () => (line.phi = wide * hookOf(land, of) + 6400 - at * 16)
    hang()
    if (still) Object.assign(line, { speed: 0, rest: line.phi })
    run('', 4)
    if (!still) hang()
    for (let n = 0; n < 2; n++) {
      Object.assign(h, place(col, row), { vx: 0, vy: 0, ground: null })
      run('', 1)
    }
  }
  return world
}

function walk({ h, run }, col, most = 900) {
  const x = left + col * 16 + 8
  assert.ok(
    run(x > h.x ? 'right' : 'left', most, () => Math.abs(h.x - x) < 3),
    `walks to column ${col}, is at ${colOf(h)}`,
  )
  run('', 8)
}
const tap = (world, keys = 'use') => {
  world.run(keys, 2)
  world.run('', 10)
}
/** What E would do now, and then does it. */
function press(world, label) {
  assert.equal(world.w.target(world.h)?.label, label)
  tap(world)
}
/** What a save of this moment remembers. */
const saved = ({ w, land }) => ({ found: [...w.found], kept: structuredClone(land.kept) })
const sq = (world, art) => world.w.awake.find((one) => one.art === art && one.kind.square)

test('Secret 1: under the third hat sits a square, and it belongs into the bench below', () => {
  const world = stand(62, 28)
  const { w, h, land, run } = world
  run('', 60)
  // However still she sits, it does not come out by itself.
  run('down', 400)
  assert.ok(!w.found.has('square:sleeper-1'))
  walk(world, 60)
  press(world, 'Lift')
  assert.ok(w.on(land, 'hat-rack'))
  assert.ok(run('', 900, () => sq(world, 'sleeper-1').trusts))
  // Down through the gap between the racks, and it comes along.
  assert.ok(run('left', 400, () => h.y > top + 30 * 16))
  run('left', 900, () => colOf(h) < 53.4)
  assert.ok(run('', 1200, () => w.found.has('home:sleeper-1')))
  // The bench throws her through the gap onto the upper rack.
  let highest = h.y
  Object.assign(h, { ...place(53, 31), vx: 0, vy: 0, ground: null })
  run('', 200, () => ((highest = Math.min(highest, h.y)), false))
  assert.ok(highest < top + 26 * 16, String((highest - top) / 16))
  // Another day it still does.
  const again = stand(50, 34, saved(world))
  assert.ok(again.w.on(again.land, 'hat-rack') && again.w.found.has('home:sleeper-1'))
})

test('Secret 2: the piano plays what she plays once it has its key back', () => {
  const world = stand(222, 27, { found: ['square:sleeper-2', 'home:sleeper-2'] })
  world.run('', 30)
  assert.ok(world.w.target(world.h), 'the piano answers')
})

test('Secret 3: whoever sits still beside the smoking boot gets a square of fog', () => {
  const world = stand(249, 34)
  const { w, h, run } = world
  run('', 200)
  assert.ok(!sq(world, 'sleeper-3').trusts)
  walk(world, 252)
  assert.ok(run('down', 2400, () => sq(world, 'sleeper-3').trusts))
  assert.ok(w.found.has('square:sleeper-3') && h)
})

test('Secret 6: the case flees from behind and sits down for whoever meets it from the front', () => {
  const world = stand(50, 34)
  const { w, land, run, thing } = world
  const it = thing('suitcase')
  const from = it.x
  run('right', 200)
  assert.ok(it.x > from + 40, 'it trots off')
  assert.ok(!w.on(land, 'case-open'))
  // Whoever comes back over the roofs has it before her, and it only knows about people who follow.
  const front = stand(150, 34)
  front.run('', 30)
  Object.assign(front.h, place(250, 34))
  front.run('', 10)
  Object.assign(front.h, place(236, 34))
  assert.ok(front.run('left', 900, () => front.thing('suitcase').state === 'sits'))
  front.run('left', 200, () => front.w.target(front.h)?.label === 'Open')
  press(front, 'Open')
  assert.ok(front.w.on(front.land, 'case-open'))
})

test('Secret 7: from the rails up into the counter, where a dog has lived', () => {
  const world = stand(133, 34)
  const { w, run } = world
  run('', 40)
  const heard = []
  const noise = w.noise
  w.noise = (name, ...more) => (heard.push(name), noise(name, ...more))
  press(world, 'Press')
  run('', 240)
  assert.ok(heard.includes('mouse') && heard.includes('dog'), heard.join())
})

test('Secret 8: through the sideboard into the pantry, and the bear smells it', () => {
  const world = stand(222, 27)
  const { w, land } = world
  world.run('', 20)
  assert.ok(!w.on(land, 'pantry'))
  walk(world, 232)
  assert.ok(w.on(land, 'pantry'))
  press(world, 'Lift')
  const again = stand(210, 34, saved(world))
  again.run('', 30)
  assert.ok(again.w.on(again.land, 'pantry'))
})

test('Secrets 9 and 10: a picnic and a room in a tree go by, with a page each', () => {
  const hill = stand(200, 5, { of: 't', at: 180, still: true })
  hill.run('', 20)
  press(hill, 'Read')
  assert.ok(hill.w.found.has('page:cal-3'))
  tap(hill)
  tap(hill)
  walk(hill, 200)
  hill.run('', 120)
  press(hill, 'Take')
  const tree = stand(198, 9, { of: 'w', at: 180, still: true })
  tree.run('', 20)
  press(tree, 'Light')
  assert.ok(tree.w.on(tree.land, 'tree-candle'))
  const again = stand(198, 9, { of: 'w', at: 180, still: true, ...saved(tree) })
  again.run('', 20)
  assert.ok(again.w.on(again.land, 'tree-candle'), 'it burns another day')
  const nest = stand(201, 6, { of: 'w', at: 180, still: true })
  nest.run('', 20)
  for (const col of [200.5, 202.4]) {
    const x = left + col * 16
    nest.run(x > nest.h.x ? 'right' : 'left', 60, () => Math.abs(nest.h.x - x) < 5)
    nest.run('', 6)
    // The spoon is woven in and has to be pulled more than once.
    for (let n = 0; n < 6; n++) tap(nest)
  }
  assert.ok(nest.w.found.has('page:nell-9'))
  assert.ok(nest.w.found.has('sleeper/teaspoon'))
})

test('Secret 11: seven jumps over the rail, and she is asleep and right', () => {
  const world = stand(41, 34)
  const { w, h, land, run } = world
  run('', 30)
  // Going past in front of it does not count.
  walk(world, 45)
  assert.equal(land.kept.jumps, 0)
  for (let n = 1; n <= 7; n++) {
    const way = n % 2 ? 'left' : 'right'
    run(way + '+jump', 70, () => n === 0)
    run('', 40)
    const goal = left + (n % 2 ? 41 : 45) * 16 + 8
    run(goal > h.x ? 'right' : 'left', 200, () => Math.abs(h.x - goal) < 4)
    run('', 12)
    if (n === 3) assert.equal(land.kept.jumps, 3)
  }
  assert.ok(w.on(land, 'counted'), String(land.kept.jumps))
  assert.equal(aboard(w, land), 1, 'one more than she has met')
  const again = stand(47, 34, saved(world))
  // Whatever wakes her, she says only that, and one more for whoever she has met by now.
  const said = []
  for (let n = 0; n < 24; n++) {
    if (n % 6 === 0) again.run('use', 2)
    again.run('', 120)
    if (again.w.line) said.push(again.w.line.text)
  }
  assert.ok(said.length)
  assert.ok(
    said.every((text) => /^\d+ aboard\.$/.test(text)),
    said.join(' | '),
  )
})

test('Secret 12: she plays for the bell-board, lies down, and sees what the train is dreaming', () => {
  const world = stand(273, 28)
  const { w, h, land, run, thing } = world
  run('', 20)
  press(world, 'Lie down')
  run('', 200)
  assert.equal(land.state.dreams, undefined, 'the bells keep everybody awake')
  run('right', 4)
  run('', 20)
  w.set(land, 'quiet', true, true)
  Object.assign(h, place(273, 28))
  run('', 20)
  press(world, 'Lie down')
  run('', 240)
  assert.ok(w.time - land.state.dreams > 0.5)
  assert.ok(thing('amble').sleeps)
  run('', 120 * 50)
  assert.ok(!thing('amble').sleeps, 'and then they wake up again')
})

test('Secret 13: the cow gets a hat and comes round in it', () => {
  // Her head goes by the gap beside wagon 6.
  const world = stand(159, 34, { of: 'c', at: 142, still: true })
  const { w, h, land, run, thing } = world
  const hat = thing('bowler')
  Object.assign(hat, { rides: false, x: h.x, y: h.y })
  w.gear.tools.carry.lift(hat)
  run('', 10)
  assert.equal(w.target(h)?.label, 'Give', colOf(thing('cow')) + '')
  tap(world)
  assert.ok(w.on(land, 'cow-hat') && !w.carried)
  assert.ok(!w.on(land, 'clue-1'))
  // Once round, and Miss Marten has something to draw.
  Object.assign(h, place(176, 34), { vx: 0, vy: 0, ground: null })
  const line = lineOf(land)
  Object.assign(line, { rest: null })
  land.state.stop = null
  assert.ok(run('', 120 * 80, () => w.on(land, 'clue-1')))
  const again = stand(150, 34, saved(world))
  assert.ok(again.w.on(again.land, 'cow-hat'))
  assert.ok(again.land.state.hatted, 'she still wears it')
})

test('Secret 15: with the great key the country goes round the toy train', () => {
  const world = stand(299, 34, { found: ['item:key'] })
  const { w, land, run } = world
  run('', 20)
  press(world, 'Wind')
  run('', 300)
  assert.ok(w.on(land, 'toy-train'))
  const went = world.thing('toytrain').went
  run('', 240)
  assert.ok(world.thing('toytrain').went > went + 10)
})

test('Secret 16: under the sample of earth lies a card', () => {
  const world = stand(317, 34)
  const { w, land, run } = world
  run('', 20)
  press(world, 'Lift')
  run('right', 60)
  assert.ok(w.on(land, 'sample'))
  run('', 10)
  tap(world, 'use+down')
  walk(world, 317)
  tap(world)
  assert.ok(w.found.has('page:delve-card'), w.target(world.h)?.label)
})

test('Secret 17: seven leathers from the front to the tail within a minute', () => {
  const world = stand(300, 20)
  const { w, land, run } = world
  run('', 10)
  const bounce = (note) => {
    land.state.wheeze = { note, x: world.h.x, y: world.h.y }
    run('', 60)
  }
  for (const note of [5, 4, 3]) bounce(note)
  for (const note of [5, 4, 6, 3, 2, 1]) bounce(note)
  assert.ok(!w.on(land, 'scale'))
  bounce(0)
  assert.ok(w.on(land, 'scale'))
})

test('Secret 18: a turnip goes down the chute, the country stops, and somebody says thank you', () => {
  const world = stand(350, 34)
  const { w, h, land, run, thing } = world
  run('', 30)
  press(world, 'Lift')
  assert.equal(w.carried?.what, 'turnip')
  walk(world, 352)
  press(world, 'Throw')
  assert.ok(!w.carried)
  assert.ok(run('', 600, () => standing(land)))
  // Nobody has pulled a cord, so nobody comes.
  assert.ok(!land.state.stop)
  assert.notEqual(thing('inspector').task, 'cord')
  run('', 120 * 9)
  assert.ok(w.on(land, 'thanks') && h)
  assert.ok(
    run('', 120 * 16, () => lineOf(land).speed > 60),
    'it goes on by itself',
  )
  // And there is another one in the bin.
  walk(world, 350)
  assert.equal(w.target(h)?.label, 'Lift')
})

test('Secret 18: one that falls between two carriages is caught as well', () => {
  const world = stand(160, 34)
  const { w, land, run, thing } = world
  const one = thing('turnip')
  Object.assign(one, { x: left + 160 * 16, y: top + 36 * 16 })
  run('', 300)
  assert.ok(land.state.sent || standing(land))
  run('', 120 * 12)
  assert.ok(w.on(land, 'thanks'))
})

test('Secret 19: two cards nobody has sent lie in the attic', () => {
  const world = stand(179, 28)
  const { w, run } = world
  run('', 20)
  for (let n = 0; n < 6; n++) {
    tap(world)
    run('', 30)
  }
  assert.ok(w.found.has('page:card-attic'), 'the first')
  assert.ok(w.found.has('page:card-again'), 'and the one below it')
})

test('Miss Marten hangs up five findings and gives away her return ticket', () => {
  const clues = [1, 2, 3, 4, 5].map((n) => 'clue-' + n)
  const world = stand(219, 34)
  const { w, land, run } = world
  run('', 20)
  // A cord in the Dining Car, a plumber, and somebody's back.
  land.state.stop = { carriage: 5, col: 205, id: 'pull-5', at: w.time }
  land.kept.dry = true
  run('', 10)
  assert.ok(w.on(land, 'clue-2') && w.on(land, 'clue-3'))
  land.state.stop = null
  const line = lineOf(land)
  line.phi = wide * hookOf(land, 'x') + 6400 - 200 * 16
  run('', 240)
  assert.ok(w.on(land, 'clue-5'))
  for (const name of clues) w.set(land, name, true, true)
  for (let n = 0; n < 60 && !w.found.has('page:return-ticket'); n++) {
    run('use', 2)
    run('', 60)
  }
  assert.ok(w.found.has('page:return-ticket'))
})

test('A small discovery in every room, and no toy trapped behind another prompt', () => {
  const world = open('sleeper', place(100, 34))
  const { w, land, h, run } = world
  Object.assign(lineOf(land), { speed: 0, rest: lineOf(land).phi })
  w.set(land, 'given-scarf', true)
  w.set(null, 'deadair/carrier', true)
  const answered = {}
  const silent = []
  const [mine, rest] = [small, [furniture, secrets]].map((all) =>
    all.flat(Infinity).filter((one) => one.id && one.kind.use),
  )
  for (const one of [...mine, ...rest]) {
    const it = world.thing(one.id)
    // The carrot lies under Hodge as long as he sits.
    if (!it || !w.meets(it) || it.owner) continue
    const row = Math.floor((it.y - (one.dy ?? 0) - top) / 16)
    // A cord close by goes before it, so that she may have to stand a step to the side.
    const answers = [0, -16, 16, -26, 26].some((aside) => {
      Object.assign(h, { x: it.x + aside, y: top + row * 16, vx: 0, vy: 0, ground: null })
      run('', 20)
      return w.target(h)?.it === it
    })
    if (answers) {
      tap(world)
      const room = Math.floor(colOf(h) / 40) + ',' + (h.y - top > 24 * 16 ? 1 : 0)
      answered[room] = (answered[room] ?? 0) + 1
    } else if (mine.includes(one))
      silent.push(`${it.name}: ${w.target(h)?.it?.name}, she is at ${colOf(h)}, ${(h.y - top) / 16}`)
  }
  assert.equal(silent.join('\n'), '')
  for (let n = 0; n < 10; n++)
    for (const row of [0, 1])
      assert.ok(answered[n + ',' + row] >= 1, `room ${n},${row}: ${answered[n + ',' + row]}`)
})

test('Who rings at the counter is asked by the bear, and the bells of the beds say whose they are', () => {
  const world = stand(234, 34)
  const { w, h, run } = world
  const bell = world.thing('counter-bell')
  h.x = bell.x
  run('', 10)
  press(world, 'Ring')
  assert.ok(run('', 300, () => w.line?.text === bear.counterBell))
  const board = world.thing('bell-board')
  Object.assign(h, { x: board.x - 26, y: top + 34 * 16 })
  run('', 60)
  press(world, 'Ring')
  assert.equal(w.beside.text, prints.bellCards[0])
})
