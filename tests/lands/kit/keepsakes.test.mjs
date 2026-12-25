import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import bench, { at, far } from '../benches/keepsakes.js'
import { odds } from '../../../src/lands/odds.js'
import { curious } from '../../../src/lands/kit/parts/finds/curios.js'
import { oddCount } from '../../../src/lands/kit/parts/finds/plinth.js'
import { skies } from '../../../src/lands/kit/parts/finds/weathers.js'
import { setting } from '../../../src/lands/kit/parts/finds/cup.js'
import { gift } from '../../../src/lands/kit/parts/finds/gift.js'
import { girlThen } from '../../../src/lands/kit/parts/finds/girl.js'
import { weatherDoor } from '../../../src/lands/kit/parts/gates/weatherdoor.js'
import { heightMarks } from '../../../src/lands/kit/parts/notes/heights.js'
import { note } from '../../../src/lands/kit/parts/notes/note.js'
import { sign } from '../../../src/lands/kit/parts/notes/sign.js'
import { hand } from '../../../src/lands/kit/parts/loads/load.js'
import { register } from '../../../src/lands/kit/text/pages.js'

const has = (game, name) => game.w.found.has(name)
/** Lets her stand in a square of the bench, with the world awake around her. */
function start(col, row, more) {
  const game = open(bench, { ...at(col, row), ...more })
  game.w.weather = () => game.sky ?? 'clear'
  game.w.visits = () => game.visit ?? 1
  game.run('', 5)
  return game
}
const heard = (w) => {
  const names = []
  const { call } = w
  w.call = (name, ...rest) => {
    names.push(name)
    call(name, ...rest)
  }
  return names
}
const count = (names, name) => names.filter((one) => one === name).length
/** The same world, left and loaded again. */
const reload = (game) => {
  const { x, y } = game.h
  game.w.restore([...game.w.found])
  Object.assign(game.h, { x, y })
  game.run('', 5)
}
const knock = (game, times, keys = 'use') => {
  for (let i = 0; i < times; i++) {
    game.run(keys, 3)
    game.run(keys === 'use' ? '' : 'down', 27)
  }
}

// ---- Odd things

test('Every odd thing is drawn, small enough, and has two lines of its own', () => {
  const all = Object.values(odds)
  assert.equal(all.length, 19)
  assert.deepEqual(all.map((one) => one.art).sort(), [...curious].sort())
  assert.equal(new Set(all.flatMap((one) => [one.wrong, one.right.text])).size, 38)
  const { thing } = start(3)
  for (const { id } of all) assert.ok(thing(id).w <= 24 && thing(id).h <= 20, id)
})

test('An odd thing waits under its light, is hers by a touch, once, and stays hers', () => {
  const game = start(20)
  const { thing, run, events } = game
  assert.ok(thing('odd:mines').seen !== null, 'she sees it from here')
  assert.ok(thing('odd:road').seen === null, 'and not that one')
  assert.ok(!has(game, 'odd:clockwork'))
  run('right', 60, () => has(game, 'odd:clockwork'))
  assert.ok(has(game, 'odd:clockwork'), 'under its own name, without a land')
  run('left', 40)
  run('right', 40)
  assert.equal(count(events, 'found'), 1)
  reload(game)
  assert.ok(thing('odd:clockwork').taken !== null)
})

test('An odd thing can be taken with something on her head', () => {
  const game = start(8)
  const { w, run } = game
  const box = game.thing('box')
  hand(w, box, game.h.x + 10, game.h.y)
  run('', 10)
  w.gear.tools.carry.lift(box)
  run('right', 40)
  assert.ok(w.carried === box)
  assert.ok(has(game, 'odd:undercroft'))
})

test('A plinth stays empty until its thing was found, then shows it and later says more', () => {
  const game = start(125, 15, { found: ['odd:undercroft'] })
  const { w, run, land } = game
  const [first, second] = ['waterworks', 'undercroft'].map((name) =>
    land.things.find((it) => it.shows?.id === 'odd:' + name),
  )
  run('', 60)
  assert.ok(first.since === null, 'nothing to show')
  run('right', 200, () => Math.abs(game.h.x - second.x) < 4)
  run('', 60)
  assert.equal(second.since, 1)
  assert.ok(has(game, 'shown:odd:undercroft#1'))
  assert.equal(second.open, 1)
  assert.equal(w.beside.text, odds.undercroft.wrong)
  // She goes and comes back another day.
  game.visit = 2
  run('left', 90)
  run('right', 200, () => Math.abs(game.h.x - second.x) < 4)
  assert.ok(w.beside.text.includes(odds.undercroft.right.text))
  reload(game)
  assert.equal(second.since, 1, 'it remembers since when')
  assert.equal(oddCount(w), 1)
})

// ---- Doors

test('Three knocks are answered by the first door of a land, once, and never before the warm door', () => {
  const cold = start(47, 35)
  const quiet = heard(cold.w)
  cold.run('down', 60)
  knock(cold, 3, 'down+use')
  cold.run('', 400)
  assert.equal(count(quiet, 'knock'), 3)
  assert.equal(count(quiet, 'knock-back'), 0)
  assert.ok(cold.thing('late').shut, 'knocking does not open it')

  const game = start(47, 35, { found: ['on:undercroft/warm-door'] })
  const names = heard(game.w)
  game.run('down', 60)
  knock(game, 2, 'down+use')
  game.run('down', 300)
  assert.equal(count(names, 'knock-back'), 0, 'two are not polite')
  knock(game, 4, 'down+use')
  game.run('down', 300)
  assert.equal(count(names, 'knock-back'), 0, 'four are too many')
  knock(game, 3, 'down+use')
  game.run('down', 400)
  assert.equal(count(names, 'knock-back'), 3)
  assert.ok(has(game, 'knocked:keepsakes'))
  reload(game)
  game.run('down', 60)
  knock(game, 3, 'down+use')
  game.run('down', 400)
  assert.equal(count(names, 'knock-back'), 3, 'only once')
  game.run('', 30)
  game.run('use', 2)
  assert.ok(!game.thing('late').shut, 'and it still opens by hand')
})

test('A locked door is knocked at by trying it', () => {
  const game = start(23, 35, { found: ['on:undercroft/warm-door'] })
  const names = heard(game.w)
  knock(game, 3)
  game.run('', 400)
  assert.equal(count(names, 'knock-back'), 3)
  assert.ok(game.thing('locked').shut)
})

test('The warm door answers, opens and stays open, from either side', () => {
  for (const col of [35, 37]) {
    const game = start(col, 35)
    const warm = game.thing('warm')
    knock(game, 1)
    game.run('', 300)
    assert.ok(warm.shut)
    knock(game, 3)
    game.run('', 150)
    assert.ok(warm.shut, 'it answers first')
    game.run('', 400)
    assert.ok(!warm.shut)
    assert.ok(game.w.on(game.land, 'undercroft/warm-door'))
    reload(game)
    assert.ok(!warm.shut)
  }
})

test('A wardrobe that wants two knocks', () => {
  const game = start(60, 35)
  knock(game, 3)
  game.run('', 300)
  assert.ok(!game.w.on(game.land, 'wardrobe'))
  knock(game, 2)
  game.run('', 200)
  assert.ok(game.w.on(game.land, 'wardrobe'))
})

test('A door opens with something on her head, and Down and E still lays it down', () => {
  const game = start(9, 35)
  const { w, run, thing } = game
  hand(w, thing('box'), game.h.x, game.h.y)
  w.gear.tools.carry.lift(thing('box'))
  run('right', 200)
  assert.ok(thing('plain').shut)
  run('use', 2)
  assert.ok(!thing('plain').shut)
  assert.ok(w.carried === thing('box'))
  run('left', 20)
  run('right', 200, () => Math.abs(game.h.x - thing('plain').x) < 20)
  run('down', 40)
  run('down+use', 2)
  assert.ok(w.carried === null)
})

// ---- Weather

const doorCol = (sky) => 80 + 6 + 12 * skies.indexOf(sky)
test('Each weather opens its own door after a second, and behind it lies a square of it', () => {
  for (const sky of skies) {
    const game = start(doorCol(sky) - 4, 35)
    const { run, thing, h } = game
    const door = thing('door-' + sky)
    game.sky = skies.find((other) => other !== sky)
    run('right', 150)
    assert.ok(!door.open && h.x < door.x - 20, sky + ' is shut in any other weather')
    game.sky = sky
    run('', 60)
    assert.ok(!door.open, 'not at once')
    run('', 70)
    assert.ok(door.open)
    assert.ok(game.w.on(game.land, 'was-' + sky))
    run('right', 200, () => Math.abs(h.x - thing('sky:' + sky).x) < 8)
    run('', 10)
    run('use', 2)
    assert.ok(has(game, 'sky:' + sky))
    assert.ok(!has(game, 'on:keepsakes/sky:' + sky))
  }
})

test('A weather door shuts behind her, never on her, and lets her out in any weather', () => {
  const game = start(doorCol('snow') - 3, 35)
  const { run, thing, h } = game
  const door = thing('door-snow')
  game.sky = 'snow'
  run('', 130)
  run('right', 200, () => h.x > door.x - 4)
  game.sky = 'clear'
  run('', 240)
  assert.ok(door.open, 'she stands in it')
  run('right', 160, () => h.x > door.x + 82)
  run('', 60)
  assert.ok(!door.open)
  run('left', 300, () => h.x < door.x - 30)
  assert.ok(h.x < door.x - 20, 'it opened for her from inside')
  run('left', 40)
  run('', 60)
  assert.ok(!door.open)
})

test('Whoever loads the game in the still room gets out, and a second signal opens too', () => {
  const inside = start(doorCol('storm') + 3, 35)
  reload(inside)
  inside.run('left', 200)
  assert.ok(inside.h.x < inside.thing('door-storm').x)
  const game = start(doorCol('fog') - 3, 35)
  game.w.set(game.land, 'let-fog', true)
  game.run('', 10)
  assert.ok(game.thing('door-fog').open)
})

test('A door in the floor holds her until it rains', () => {
  const game = start(157, 35)
  const { run, h, thing } = game
  run('left', 60, () => h.x < at(155, 35).x + 4)
  run('', 60)
  assert.ok(Math.abs(h.x - at(155, 35).x) < 16)
  assert.equal(h.y, at(155, 35).y)
  game.sky = 'rain'
  run('', 200)
  assert.ok(thing('drain').open)
  assert.ok(h.y > at(155, 35).y + 20, 'she has gone through')
})

test('Mistakes of a land are said at once', () => {
  assert.throws(() => weatherDoor({ sky: 'hail' }), /only rain/)
  assert.throws(() => weatherDoor({ sky: 'rain', sets: 'sky:rain' }), /skySquare/)
  assert.throws(() => setting({ look: 'feast' }), /only second/)
  assert.throws(() => girlThen({ id: 'girl:x', does: 'sing' }), /only look/)
  assert.throws(() => heightMarks({ from: 5, to: 1 }), /smaller/)
})

// ---- Rooms somebody has been in

test('The last mark is at her height, and one stroke is added when she stands against it', () => {
  const game = start(14, 55)
  const { run, w, thing } = game
  const post = thing('last')
  run('right', 200)
  assert.ok(post.drawn === null, 'not while she walks past')
  run('left', 200, () => Math.abs(game.h.x - post.x) < 4)
  run('', 60)
  assert.ok(post.drawn === null)
  run('', 120)
  assert.ok(post.drawn !== null)
  assert.ok(w.beside.text.length > 10 && post.says.includes('as tall as you'))
  reload(game)
  assert.ok(post.drawn !== null)
  assert.ok(thing('cubby').drawn === null)
})

test('A laid table can be stood on, and says who it is for', () => {
  const game = start(30, 55)
  const { run, w, h } = game
  run('', 10)
  assert.match(w.beside.text, /YOU/)
  run('jump', 40)
  run('', 80)
  assert.equal(h.y, at(30, 55).y - 21)
})

test('What a sign of the old page says is told only in the handheld', () => {
  const { w, h, land, run } = start(30, 55)
  run('right', 60)
  const old = w.add(land, sign({ text: 'NO SWIMMING', era: 'then' }))
  Object.assign(old, { x: h.x, y: h.y })
  run('', 10)
  assert.notEqual(w.beside?.text, 'NO SWIMMING')
  h.old = true
  old.kind.step(old, w, 1 / 120)
  assert.equal(w.beside.text, 'NO SWIMMING')
})

test('What is done is done once: one ring, and the animals near it look up', () => {
  const game = start(74, 55)
  const { run, w, thing, land } = game
  const names = []
  const { noise } = w
  w.noise = (name, ...rest) => {
    names.push(name)
    noise(name, ...rest)
  }
  run('right', 100, () => Math.abs(game.h.x - thing('bell').x) < 8)
  run('', 10)
  const looking = []
  const { regard } = thing('cat').kind
  thing('cat').kind.regard = (it, ...rest) => {
    looking.push(it.name)
    regard(it, ...rest)
  }
  try {
    run('use', 2)
    run('', 60)
    run('use', 2)
  } finally {
    thing('cat').kind.regard = regard
  }
  assert.equal(count(names, 'done-mend'), 1)
  assert.equal(count(looking, 'cat'), 1)
  assert.ok(w.on(land, 'rung') && w.kept(thing('bell')))
  run('', 200)
  assert.ok(!land.things.some((it) => it.fresh && !it.gone), 'no ring is left behind')
})

test('A paper from the books is hers under the name of its book', () => {
  const game = start(58, 55)
  const { run, w } = game
  run('', 10)
  const names = []
  const { noise } = w
  w.noise = (name, ...rest) => {
    names.push(name)
    noise(name, ...rest)
  }
  run('use', 2)
  assert.ok(has(game, 'page:nell-1'))
  assert.equal(w.paper.title, "Nell's Mending Ledger")
  assert.ok(game.events.includes('found') && names.includes('paper'), 'a moment like that of every find')
  assert.ok(!w.wanted.has('books'), 'its words are here already')
})

test('A paper whose words are still on their way opens once they have come', () => {
  const game = start(54, 55)
  const { run, w, land, h } = game
  w.add(land, { ...note({ id: 'late' }), x: h.x, y: h.y })
  run('', 5)
  assert.ok(w.wanted.has('books'))
  run('use', 2)
  run('', 60)
  assert.ok(!w.paper && !has(game, 'page:late'))
  register({ id: 'late', leaves: ['Here at last.'] })
  run('', 2)
  assert.ok(w.paper && has(game, 'page:late'))
})

// ---- Far away, and long ago

test('Somebody far away lifts a lamp after three quiet seconds in the right place, and never comes nearer', () => {
  const game = start(136, 55)
  const { run, land, h } = game
  const him = land.state.behind.far.find((it) => it.name === 'lantern:keepsakes')
  const home = him.homeX
  run('down', 300)
  assert.ok(!has(game, him.name), 'not yet')
  run('', 20)
  run('down', 300)
  assert.ok(!has(game, him.name), 'getting up begins it again')
  run('down', 90)
  assert.ok(has(game, him.name))
  run('down', 120)
  assert.equal(him.dir, Math.sign(far.hint.x - far.from.x))
  assert.equal(him.raised, 1)
  run('', 600)
  run('right', 200)
  assert.ok(Math.abs(him.x - home) < 40)
  assert.equal(him.raised, 0)
  assert.ok(h.x > far.from.x + 100)
  run('down', 500)
  assert.equal(him.raised, 0, 'it is only for that one seat')
})

test('Without motion the lamp is simply up', () => {
  const game = start(136, 55)
  game.g.world.reduced = true
  game.run('down', 420)
  const him = game.land.state.behind.far.find((it) => it.name === 'lantern:keepsakes')
  assert.ok(has(game, him.name) && him.raised === 1 && him.v === 0)
})

test('The other girl waves once, only on the old page, and only if she is given the time', () => {
  const game = start(100, 55, { gear: ['handheld'] })
  const { run, thing, events, w } = game
  const girl = thing('girl:three')
  run('', 300)
  assert.ok(!girl.met, 'nobody is there today')
  run('use', 70)
  run('', 60)
  assert.ok(!has(game, 'girl:three'), 'put away too soon')
  run('use', 400)
  assert.ok(has(game, 'girl:three') && w.on(game.land, 'drawn'))
  assert.equal(count(events, 'found'), 1)
  run('use', 400)
  run('', 60)
  run('use', 300)
  assert.equal(count(events, 'found'), 1)
  assert.ok(!girl.waving, 'the second time she only looks up')
})

test('While she sits still a paper glints, also from beyond the picture, and stops once she has it', () => {
  const glints = ({ w }) => w.rings.filter((ring) => ring.name === 'glint').map((ring) => ring.x)
  const game = start(20, 55)
  const { run, thing } = game
  run('', 200)
  assert.equal(glints(game).length, 0, 'not while she stands')
  run('down', 200)
  assert.ok(glints(game).includes(thing('page:nell-1').x))
  run('', 20)
  game.w.found.add('page:nell-1')
  game.w.restore([...game.w.found])
  Object.assign(game.h, at(20, 55))
  run('down', 600)
  assert.ok(!glints(game).includes(thing('page:nell-1').x))
})

test('A tool may lie on what a land has drawn for it, and is taken from there like from anywhere', () => {
  const game = start(4, 14)
  const drawn = []
  const from = { h: 12, up: 5, paint: (b, x, y, open) => drawn.push(open) }
  const it = game.w.add(game.land, { ...gift({ gear: 'cable', from }), x: game.h.x + 10, y: game.h.y })
  assert.equal(it.h, 12)
  game.run('', 2)
  assert.equal(game.w.target(game.h)?.it === it, true)
  game.run('use')
  assert.ok(game.w.gear.has('cable'))
  game.run('', 120)
  it.kind.paint(it, { ctx: {} }, game.w)
  assert.deepEqual(drawn, [1])
})
