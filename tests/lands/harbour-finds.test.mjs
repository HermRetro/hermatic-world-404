import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/harbour/index.js'
import { open } from '../helpers/land.mjs'

// Everything that can be found in the harbour, with real keys, and what of it a saved game remembers.
const x = (col) => def.at[0] + 16 * col + 8
const y = (row) => def.at[1] + 16 * row
const floor = (h) => Math.round((h.y - def.at[1]) / 16)

/** The harbour with her on a square, a row being that of a floor. */
function harbour([col, row], { on = [], found = [], ...more } = {}) {
  const game = open('harbour', {
    x: x(col),
    y: y(row),
    found: [...found, ...on.map((name) => 'on:harbour/' + name)],
    ...more,
  })
  const { w, h, land, run } = game
  /** The same game, loaded again, with her somewhere. */
  game.again = (where = [col, row]) =>
    harbour(where, { found: [...w.found], kept: structuredClone(land.kept), gear: more.gear })
  /** Walks until her feet are over this column. */
  game.walk = (goal, ticks = 500) => {
    const way = x(goal) > h.x ? 'right' : 'left'
    run(way, ticks, () => (way === 'right' ? h.x >= x(goal) - 2 : h.x <= x(goal) + 2))
    run('', 14)
    return Math.abs(h.x - x(goal)) < 14
  }
  /** A held jump, to one side from its first step on or only when she is as high as she gets. */
  game.leap = (way, late = false) => {
    run('jump' + (late ? '' : '+' + way), 1)
    run('jump' + (late ? '' : '+' + way), 38)
    run(way, 90, () => h.ground)
    run('', 12)
    return floor(h)
  }
  /** What E would answer to. */
  game.at = () => w.target(h)?.it.name ?? w.target(h)?.it.id
  return game
}

/** Sits until a loose square trusts her. */
function sits(game, art) {
  const { w, run } = game
  assert.ok(
    run('down', 1200, () => w.found.has('square:' + art)),
    'it comes to whoever sits still',
  )
  run('', 30)
}

for (const [art, spot] of Object.entries({
  'harbour-1': [57, 37],
  'harbour-2': [264, 22],
  'harbour-3': [229, 34],
  'harbour-4': [92, 73],
}))
  test(`The square ${art} comes when she sits down, and is with her after loading`, () => {
    const game = harbour(spot)
    game.run('', 60)
    sits(game, art)
    assert.ok(game.again().w.found.has('square:' + art))
  })

test('The step of the bunks goes home from the Row, and then they can be climbed up to the little bed', () => {
  const game = harbour([49, 37])
  const { w, run } = game
  sits(game, 'harbour-1')
  // Without the step the lowest bunk is one square too high.
  assert.ok(game.walk(46))
  assert.ok(run('', 600, () => w.found.has('home:harbour-1')))
  const later = game.again([47, 37])
  later.run('', 30)
  later.run('jump', 6)
  later.run('jump+left', 6)
  later.run('left', 30, () => later.h.ground)
  later.run('', 30)
  assert.equal(floor(later.h), 36, 'on the step')
  assert.equal(later.leap('right'), 33)
  later.walk(50)
  assert.equal(later.leap('right'), 30)
  assert.ok(later.walk(52))
  assert.equal(later.leap('left'), 27)
  later.walk(48)
  assert.equal(later.at(), 'cot')
})

test('With the square of a noon in its engine the crane goes between Quay and Field', () => {
  const game = harbour([212, 52], { found: ['square:harbour-2', 'with:harbour-2'] })
  const { w, h, run, thing } = game
  assert.ok(run('', 900, () => w.found.has('home:harbour-2')))
  const crane = thing('crane')
  assert.ok(run('', 3000, () => crane.y - 16 > y(52) - 0.5))
  game.walk(213)
  run('jump', 20)
  run('right', 26)
  assert.ok(run('', 4000, () => floor(h) <= 36 && h.ground))
})

test('Marmalade shivers under her, and with the orange silk she takes her up to Lamp Rock', () => {
  const before = harbour([254, 33], { found: ['harbour/customs'] })
  before.run('', 600)
  assert.equal(floor(before.h), 33)
  const game = harbour([254, 33], {
    found: ['harbour/customs', 'square:undercroft-3', 'with:undercroft-3'],
  })
  const { w, h, run } = game
  assert.ok(run('', 900, () => w.found.has('home:undercroft-3')))
  assert.ok(run('', 2400, () => floor(h) === 22 && h.ground))
  run('', 60)
  run('right', 14)
  assert.equal(game.leap('right'), 22)
  assert.ok(h.x > x(261), 'she stands on Lamp Rock')
  // She comes back down by herself for whoever is below.
  const later = game.again([248, 33])
  assert.equal(floor(later.thing('marmalade')), 34)
  assert.ok(later.w.found.has('home:undercroft-3'))
})

test('The wireless in the house takes its square and then shows a weather and how long until then', () => {
  const game = harbour([131, 42], { found: ['square:deadair-2', 'with:deadair-2'] })
  const { w, run, thing } = game
  assert.ok(run('', 900, () => w.found.has('home:deadair-2')))
  const { says } = thing('wireless')
  assert.ok(typeof says.sky === 'string' && says.bars >= 0 && says.bars <= 4)
  w.sky.setWeather('fog', 60)
  run('', 240)
  assert.equal(thing('wireless').says.sky, 'fog')
})

test('Seven paper lanterns do nothing for another tune, and make a stair for starlight', () => {
  const gear = ['handheld']
  const game = harbour([55, 56], { gear })
  const { w, h, land, run } = game
  run('', 30)
  w.call('tune:tide', h.x, h.y, h, 400)
  run('', 300)
  assert.ok(!w.on(land, 'lantern-stair'))
  w.call('tune:starlight', h.x, h.y, h, 400)
  assert.ok(run('', 900, () => w.on(land, 'lantern-stair')))
  run('', 600)
  const later = game.again([57, 56])
  later.run('', 30)
  later.run('jump', 40)
  later.run('', 60)
  assert.equal(floor(later.h), 53)
  assert.equal(later.leap('left'), 50)
  assert.equal(later.leap('left'), 47)
  later.walk(47)
  later.run('use', 2)
  assert.ok(later.run('', 60, () => later.w.found.has('page:cal-4')) || later.w.found.has('page:cal-4'))
})

test('Her pages lie where they were left, and are hers after loading', () => {
  for (const [page, spot] of Object.entries({
    'nell-5': [85, 37],
    'kit-3': [160, 31],
    'cal-4': [47, 47],
  })) {
    const game = harbour(spot)
    game.run('', 30)
    game.run('use', 2)
    game.run('', 60)
    assert.ok(game.w.found.has('page:' + page), page)
    assert.ok(game.again().w.found.has('page:' + page))
  }
})

test('The lifebelt is hers as soon as she touches it', () => {
  const game = harbour([95, 73])
  game.walk(90)
  assert.ok(game.w.found.has('odd:harbour'))
})

test('Whoever sits on the ledge of the Lee sees the lamp behind the gulf', () => {
  const game = harbour([105, 56])
  assert.ok(game.run('down', 900, () => game.w.found.has('lantern:harbour')))
})

test('On the old page somebody waves from the last boat but one', () => {
  const game = harbour([113, 62], { gear: ['handheld'] })
  const girl = game.thing('girl:harbour')
  assert.equal(girl.era, 'then')
  assert.ok(Math.abs(girl.x - x(116)) < 9)
})

test('The mole on the terrace shows whoever sits beside him the way down', () => {
  const { run, thing } = harbour([101, 18])
  run('', 200)
  assert.equal(thing('pot-mole').point, 0)
  run('down', 500)
  assert.equal(thing('pot-mole').point, 1)
})

test('After the bell of the marsh the fog bell is heard through the wall of the Pocket', () => {
  for (const [found, rings] of [
    [[], 0],
    [['on:marsh/bell'], 2],
  ]) {
    const { w, land, run, thing } = harbour([92, 73], { found })
    run('', 30)
    const bell = thing('fog-bell')
    w.call('bell', bell.x, bell.y, bell, 1200)
    run('', 6)
    assert.equal(thing('gloves').due?.length ?? 0, rings, String(land.id))
  }
})

test('What only wants to be touched answers in every room, says nothing and is the same afterwards', () => {
  // The rooms she lives and walks in. The house on the line hangs into 3,2, and Bell Rock itself is left quiet.
  const rooms = '0,1 1,1 0,2 1,2 2,0 2,1 2,2 2,3 3,2 3,3 4,0 4,1 4,2 5,0 5,1 5,2 6,1 6,2 6,3'.split(' ')
  const { w, h, land, run } = harbour([57, 37])
  const seen = Object.fromEntries(rooms.map((room) => [room, 0]))
  for (const it of land.things) {
    if (it.busy === undefined || !it.kind.prompt || !it.does || !it.lasts) continue
    const kept = w.found.size
    it.kind.use(it, w, h)
    run('', 12)
    assert.equal(w.found.size, kept, it.id + ' keeps nothing')
    const room = [(it.x - def.at[0]) / 640, (it.y - 2 - def.at[1]) / 320].map(Math.floor).join()
    if (room in seen) seen[room]++
  }
  // In the towers the glass is the toy. At the Crown the windmill
  // needs to stand clear of the six frames. Arrivals has the pair of trunks.
  assert.deepEqual(rooms.map((room) => seen[room]), [
    3, 2, 3, 4, 1, 2, 1, 2, 2, 2, 1, 3, 3, 1, 1, 3, 3, 3, 3,
  ])
})

test('Whoever blows into the tube under Lamp Rock is answered, also at its other end', () => {
  const { w, run, thing } = harbour([262, 33])
  run('', 20)
  assert.equal(w.target(w.hero).it.name ?? w.target(w.hero).it.id, 'tube-rock')
  run('use', 2)
  assert.ok(thing('tube-rock').answers)
  run('', 300)
  assert.ok(!thing('tube-rock').answers)
})

test('The piano plays starlight a note at a time, and after the third somebody asks for quiet', () => {
  const { w, h, run, thing } = harbour([176, 39])
  run('', 30)
  const piano = thing('piano')
  for (let n = 0; n < 3; n++) {
    piano.kind.use(piano, w, h)
    run('', 40)
  }
  assert.ok(run('', 120, () => piano.rise === 1))
  assert.ok(
    run('', 600, () => piano.rise === 0),
    'and only for a moment',
  )
})

test('A minute after a sentence of hers a crew says something of its own', () => {
  const { w, run, thing } = harbour([66, 37])
  const joke = thing('joke')
  run('', 60)
  const crew = joke.crews.find((one) => one.mast === 'row')
  assert.ok(crew)
  crew.at = w.time - 58
  run('', 400)
  assert.equal(joke.rise, 0, 'nothing was said yet')
  crew.known.add('she')
  crew.at = w.time - 58
  run('', 200)
  assert.equal(joke.rise, 0)
  assert.ok(run('', 200, () => joke.rise === 1))
  assert.ok(run('', 1200, () => joke.rise === 0))
})
