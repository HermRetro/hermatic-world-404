import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import bench from '../benches/creatures.js'
import * as life from '../../../src/lands/kit/parts/creatures/index.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { jar } from '../../../src/lands/kit/parts/loads/jar.js'
import { lantern } from '../../../src/lands/kit/parts/loads/lantern.js'
import { loaf } from '../../../src/lands/kit/parts/loads/loaf.js'
import { stone } from '../../../src/lands/kit/parts/loads/stone.js'
import { plate } from '../../../src/lands/kit/parts/switches/plate.js'
import { cracked } from '../../../src/lands/kit/parts/gates/cracked.js'
import { look } from '../../helpers/look.js'

const [left, top] = [64000, 6404]
const at = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const open40 = '#......................................#'
const full = '#'.repeat(40)

/** A room of forty by twenty that ends in the given rows; what is above them is open. */
function den(rows, things, more = {}, options = {}) {
  const map = [full, ...Array(19 - rows.length).fill(open40), ...rows].join('\n')
  const land = { id: 'den', at: [left, top], look, rooms: [{ at: [0, 0], map, things, ...more }] }
  return open(land, { ...at(3, 17), ...options })
}
const flat = (row) => [row, '='.repeat(40), full]
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

test('A frightened mouse runs home through a gap and holds down a light plate', () => {
  const rows = [
    '#...................======.............#',
    '#...................======.............#',
    '#..............m............p..........#',
    '='.repeat(40),
    full,
  ]
  const things = {
    m: life.mouse({ nest: 13 * 16 + 8, stays: 30 }),
    p: plate({ sets: 'open', weight: 0.2 }),
  }
  const { w, h, land, run, thing } = den(rows, things, {}, at(3, 17))
  const mouse = thing('0,0/m')
  run('', 60)
  assert.equal(!!w.on(land, 'open'), false)
  run('right', 400, () => h.x > at(18, 0).x)
  run('', 240)
  assert.ok(mouse.x > at(25, 0).x, String((mouse.x - left) / 16))
  assert.ok(w.on(land, 'open'))
})

test('A mouse carries off what is small enough and she can take it back', () => {
  const { run, thing, w } = den(flat('#.........m...b...........c............#'), {
    m: life.mouse({ id: 'mouse', nest: -60 }),
    b: loaf({ id: 'loaf' }),
    c: crate({ id: 'crate' }),
  })
  const from = thing('crate').x
  run('', 700)
  assert.ok(Math.abs(thing('loaf').x - thing('mouse').homeX + 60) < 20)
  assert.equal(thing('crate').x, from)
  assert.ok(!w.carried)
})

test('What is left on one molehill comes up at the next, through the wall', () => {
  const rows = ['#.................===..................#', '#..........o......===.....h............#']
  const { run, thing, w } = den([...rows, '='.repeat(40), full], {
    o: [life.mole({ id: 'mole', holes: [[15 * 16, 0]] }), crate({ id: 'crate' })],
    h: [],
  })
  run('', 900)
  assert.ok(gap(thing('crate'), at(26, 17)) < 30, String((thing('crate').x - left) / 16))
  assert.equal(thing('crate').gone, false)
  assert.ok(!thing('mole').has)
  w.call('thud', thing('mole').x, thing('mole').y, null)
  run('', 400)
  assert.ok(thing('mole').x < at(18, 0).x, 'noise sends it to the hill farthest from it')
})

test('A magpie takes the lantern from her head and trades it for a jar', () => {
  const { w, run, thing } = den(
    flat('#..l......................m...j........#'),
    {
      l: lantern({ id: 'lantern' }),
      m: life.magpie({ id: 'magpie', nest: [0, 0] }),
      j: jar({ id: 'jar', shiny: false }),
    },
    {},
    at(3, 17),
  )
  run('use', 2)
  assert.equal(w.carried?.what, 'lantern')
  run('right', 200, () => thing('magpie').mood === 'eye')
  run('', 500)
  assert.equal(w.carried, null)
  assert.ok(thing('magpie').has === thing('lantern'))
  assert.ok(gap(thing('magpie'), at(26, 18)) < 12)
  thing('jar').shiny = true
  run('', 600)
  assert.ok(thing('magpie').has === thing('jar'))
  assert.ok(gap(thing('lantern'), at(30, 18)) < 24, 'the first one lies where the second was')
})

test('A small frog leaps to a tune, a big one throws her up high', () => {
  const { w, h, run, thing } = den(flat('#...f.................t................#'), {
    f: life.frog({ id: 'frog', tune: 'tide', range: 200 }),
    t: life.frog({ id: 'toad', size: 2, range: 0 }),
  })
  const from = thing('frog').x
  w.call('tune:ember', from + 100, h.y, null)
  run('', 2)
  assert.equal(thing('frog').mood === 'jump', false)
  w.call('tune:tide', from + 100, h.y, null)
  run('', 120)
  assert.ok(thing('frog').x > from + 24)
  Object.assign(h, { x: thing('toad').x, y: h.y - 40, ground: null })
  let best = h.y
  run('', 200, () => ((best = Math.min(best, h.y)), false))
  assert.ok(at(0, 18).y - best > 120, String(at(0, 18).y - best))
})

test('A noise sends the bats across the room and their wind blows out the candles', () => {
  const rows = [...Array(12).fill(open40), ...flat('#......c.........c.......c.............#')]
  rows[0] = '#.....b................................#'
  const { w, land, run, thing } = den(rows, {
    b: life.bats({ id: 'bats', over: [18 * 16, 0], dip: 120 }),
    c: life.taper({ sets: 'light' }),
  })
  run('', 120)
  const candles = land.things.filter((it) => it.name.includes('/c'))
  assert.ok(candles.every((it) => it.lit))
  w.call('thud', thing('bats').x, thing('bats').y, null)
  run('', 400)
  assert.ok(candles.some((it) => !it.lit))
  assert.equal(thing('bats').side, 1)
  assert.equal(thing('bats').mood, 'sleep')
  const out = candles.find((it) => !it.lit)
  assert.ok(out.kind.kindle(out, w, out.x, out.y), 'and a flame lights them again')
})

test('Moths follow the lantern she carries and tell when they are where they should be', () => {
  const { w, land, run, thing } = den(flat('#..l.......m...........................#'), {
    l: lantern({ id: 'lantern' }),
    m: life.moths({ id: 'moths', dy: -40, sets: 'moths', at: [13 * 16, 10] }),
  })
  run('use', 2)
  run('', 200)
  assert.ok(thing('moths').x < at(8, 0).x)
  run('right', 1500, () => w.hero.x > at(24, 0).x)
  run('', 400)
  assert.ok(Math.abs(thing('moths').x - w.hero.x) < 20)
  assert.ok(w.on(land, 'moths'))
})

test('Fireflies come along with whoever has sat beside them, and go home again', () => {
  const { w, h, run, thing } = den(flat('#.....f................................#'), {
    f: life.fireflies({ id: 'flies', stays: 3 }),
  })
  run('down', 260)
  assert.equal(thing('flies').mood, 'follow')
  run('right', 240)
  assert.ok(Math.abs(thing('flies').x - h.x) < 60)
  assert.ok(w.lit(thing('flies').x, thing('flies').y) > 0.5)
  run('', 1900)
  assert.ok(Math.abs(thing('flies').x - thing('flies').homeX) < 12)
})

test('A snail carries her along the floor and up the wall', () => {
  const { h, run, thing } = den(flat('#..................................s...#'), {
    s: life.snail({ id: 'snail', way: 1, speed: 60 }),
  })
  const snail = thing('snail')
  run('', 60)
  Object.assign(h, { x: snail.x, y: snail.y - 16, ground: null })
  run('', 60)
  assert.ok(h.ground === snail)
  const start = h.y
  run('', 800, () => h.y < start - 48)
  assert.ok(h.y < start - 40, String(start - h.y))
  assert.ok(h.ground === snail)
})

test('A hedgehog rolls up when she comes and can be rolled onto a plate', () => {
  const { w, land, h, run, thing } = den(flat('#.........h.........p..................#'), {
    h: life.hedgehog({ id: 'hog', range: 0 }),
    p: plate({ sets: 'open', weight: 0.5 }),
  })
  run('right', 200, () => thing('hog').mood === 'ball')
  assert.equal(thing('hog').mood, 'ball')
  let pressed = false
  run('right', 400, () => (pressed ||= thing('hog').under?.sets === 'open' && w.on(land, 'open')))
  assert.ok(pressed)
  run('left', 500)
  assert.equal(thing('hog').mood, 'snuffle')
  assert.ok(h.x < at(4, 0).x)
})

test('A boar charges a noise, takes a crate along and breaks the cracked wall behind it', () => {
  const rows = [
    '#.......................===============#',
    '#.......................===============#',
    '#.............................=========#',
    '#.........................#...=========#'.replace('#...=', 'c...='),
    '#.............................=========#',
    '#.......b.....k...............=========#',
    '='.repeat(40),
    full,
  ]
  const { w, run, thing } = den(
    rows,
    {
      b: life.boar({ id: 'boar', range: 0 }),
      k: crate({ id: 'crate' }),
      c: cracked({ id: 'wall', by: 2, h: 3, dy: 32 }),
    },
    {},
    at(2, 17),
  )
  const boar = thing('boar')
  run('', 30)
  w.call('bell', boar.x + 230, boar.y - 10, null, 400)
  assert.equal(boar.mood, 'turn', 'it paws the ground first')
  run('', 100)
  assert.equal(boar.mood, 'charge')
  run('', 200)
  assert.ok(thing('crate').x > at(20, 0).x, String((thing('crate').x - left) / 16))
  w.remove(thing('crate'))
  boar.mood = 'root'
  boar.fear = 0
  w.call('thud', at(29, 0).x, boar.y - 10, null, 700)
  run('', 260)
  assert.ok(thing('wall').broken)
  run('', 2600)
  assert.ok(Math.abs(boar.x - boar.homeX) < 8, 'and it goes home')
})

test('A boar backs away from an open flame', () => {
  const { w, run, thing } = den(flat('#..............b.......................#'), {
    b: life.boar({ id: 'boar', range: 0, face: 1 }),
  })
  const boar = thing('boar')
  run('', 30)
  const flame = { ...life.taper(), x: boar.x + 34, y: boar.y }
  w.add(boar.land, flame)
  run('', 200)
  assert.ok(boar.x < boar.homeX - 8, String(boar.x - boar.homeX))
  assert.equal(boar.mood, 'root')
})

test('A lullaby sends a boar to sleep, and then she can stand on it', () => {
  const { w, h, run, thing } = den(flat('#...........b..........................#'), {
    b: life.boar({ id: 'boar', range: 0 }),
  })
  const boar = thing('boar')
  run('', 5)
  w.call('tune:tide', boar.x, boar.y, null)
  assert.equal(boar.mood, 'root')
  w.call('tune:lullaby', boar.x, boar.y, null)
  assert.equal(boar.mood, 'sleep')
  w.call('bell', boar.x, boar.y, null)
  assert.equal(boar.mood, 'sleep')
  Object.assign(h, { x: boar.x, y: boar.y - 50, ground: null })
  run('', 60)
  assert.ok(h.ground === boar)
  run('', 200)
  assert.ok(h.ground === boar)
  w.call('crack', boar.x + 60, boar.y, null)
  assert.equal(boar.mood, 'turn')
})

test('A charging boar throws her over its back and hurts nobody', () => {
  const { w, h, run, thing, events } = den(flat('#...........b..........................#'), {
    b: life.boar({ id: 'boar', range: 0 }),
  })
  const boar = thing('boar')
  run('', 5)
  w.call('bell', h.x, h.y - 10, null, 400)
  let best = h.y
  run('', 260, () => ((best = Math.min(best, h.y)), false))
  assert.ok(best < at(0, 18).y - 40)
  assert.ok(boar.x < at(12, 0).x)
  assert.equal(events.includes('rewind'), false)
  run('', 200)
  assert.ok(h.ground)
})

test('A leap straight up beside a spider leaves it hanging, and a run at it sends it away', () => {
  const rows = [...Array(10).fill(open40), ...flat(open40)]
  rows[0] = '#..............s.......................#'
  const { h, run, thing } = den(rows, { s: life.spider({ id: 'spider', drop: 130 }) })
  const spider = thing('spider')
  run('', 900)
  const low = spider.y
  Object.assign(h, { x: spider.x + 30, vx: 0 })
  run('', 20)
  for (let n = 0; n < 3; n++) run('jump', 60)
  assert.ok(spider.gap < spider.shy && spider.y === low, 'it went up by ' + (low - spider.y))
  h.x = spider.x + 120
  run('left', 100)
  assert.ok(spider.y < low - 20)
})

test('A spider lifts her in the dark and stays away from a lantern', () => {
  const rows = [...Array(10).fill(open40), ...flat('#..l......................m............#')]
  rows[0] = '#..............s.......................#'
  const { h, run, thing } = den(rows, {
    s: life.spider({ id: 'spider', drop: 130 }),
    l: lantern({ id: 'lantern' }),
    m: [],
  })
  const spider = thing('spider')
  run('', 900)
  const low = spider.y
  assert.ok(low > spider.homeY + 110)
  Object.assign(h, { x: spider.x, y: low - 40, ground: null })
  run('', 60)
  assert.ok(h.ground === spider)
  run('', 400)
  assert.ok(h.ground === spider)
  assert.ok(spider.y < low - 80)
  run('left', 200)
  thing('lantern').x = spider.x
  run('', 300)
  let deep = 0
  run('', 900, () => ((deep = Math.max(deep, spider.y)), false))
  assert.ok(deep < low - 16, 'it does not come down into the light: ' + (low - deep))
})

test('A web throws her up, and fire takes it for good', () => {
  const rows = ['#......w...............................#', open40, open40, '='.repeat(40), full]
  const { w, h, land, run, thing } = den(rows, { w: life.web({ id: 'web', free: true, sets: 'burnt' }) })
  const web = thing('web')
  Object.assign(h, { x: web.x, y: web.y - 60, ground: null })
  run('', 300, () => h.vy < -300)
  assert.ok(h.vy < -300)
  assert.ok(web.kind.kindle(web, w, web.x, web.y))
  run('', 200)
  assert.ok(w.on(land, 'burnt'))
  assert.equal(web.burnt, 1)
  assert.ok(!web.kind.kindle(web, w, web.x, web.y))
})

const pond = [
  '#....==~~~~~~~~~~~~~~~~~~~~~~~~~~=======',
  '#....==~~~~~~~~~~~~~~~~~~~~~~~~~~=======',
  '#....==~~~~~~~~~~~~~~~~~~~~~~~~~~=======',
  '#....==~~~~~~~~~~e~~~~~~~~~~~~~~~=======',
  '#....==~~~~~~~~~~~~~~~~~~~~~~~~~~=======',
  '#######~~~~~~~~~~~~~~~~~~~~~~~~~~=======',
  full,
]

test('An eel gives power where a tune leads it and swims away from lamps', () => {
  const { w, land, run, thing } = den(
    pond,
    { e: life.eel({ id: 'eel', range: 120, sets: 'power', at: [130, 0] }) },
    {},
    at(35, 13),
  )
  const eel = thing('eel')
  const wet = () => w.levelAt(Math.round(eel.x), Math.round(eel.y)) !== null
  run('', 5)
  w.call('tune:tide', eel.homeX + 130, eel.homeY - 20, null)
  let dry = 0
  run('', 500, () => ((dry += wet() ? 0 : 1), w.on(land, 'power')))
  assert.ok(w.on(land, 'power'))
  w.add(land, { ...lantern(), x: eel.x + 20, y: at(0, 13).y - 1 }).kind.light = () => ({
    x: eel.homeX + 130,
    y: eel.homeY,
    radius: 140,
  })
  run('', 500, () => ((dry += wet() ? 0 : 1), false))
  assert.ok(eel.x < eel.homeX)
  assert.equal(w.on(land, 'power'), false)
  assert.equal(dry, 0)
})

test('Fish gather round a quiet swimmer and point at what is hidden', () => {
  const { h, w, run, thing } = den(
    pond,
    { e: life.fish({ id: 'fish', points: [-160, 0] }) },
    {},
    at(35, 13),
  )
  const fish = thing('fish')
  Object.assign(h, { x: fish.x + 40, y: fish.y - 20, ground: null })
  run('', 700)
  assert.equal(fish.mood, 'show')
  // The tip of the arrow is on the side it points to.
  assert.ok(fish.each[0] < fish.x - 12)
  assert.ok([...fish.facing].every((dir) => dir === -1))
  for (let n = 0; n < fish.count; n++)
    assert.ok(w.levelAt(Math.round(fish.each[2 * n]), Math.round(fish.each[2 * n + 1])) !== null)
})

test('A heron only walks behind her back, and is a post she can stand on while she looks', () => {
  const { h, run, thing } = den(
    flat('#......h...............................#'),
    { h: life.heron({ id: 'heron', range: 400 }) },
    {},
    at(12, 17),
  )
  const heron = thing('heron')
  h.dir = -1
  run('left', 2)
  const { x } = heron
  run('', 240)
  assert.equal(heron.x, x)
  run('right', 200)
  run('', 700)
  assert.ok(heron.x > x + 200)
  assert.ok(Math.abs(h.x - heron.x - 40) < 8, String(h.x - heron.x))
  run('left', 1)
  run('', 30)
  assert.equal(heron.mood, 'post')
  run('left+jump', 60, () => h.x < heron.x + 4)
  run('jump', 60)
  assert.ok(h.ground === heron)
})

test('A crab moves into a larger house and leaves the old one lying', () => {
  const { w, land, run, thing } = den(flat('#.......c.....C........k...............#'), {
    c: life.crab({ id: 'small', wears: jar() }),
    C: life.crab({ id: 'large', wears: lantern(), keen: 0 }),
    k: crate({ id: 'crate' }),
  })
  run('', 10)
  const small = thing('small')
  const jarOf = small.has
  assert.equal(jarOf.what, 'jar')
  assert.equal(jarOf.kind.prompt(jarOf, w), null, 'it holds its own house tight')
  thing('crate').homeX = thing('crate').x = small.x + 90
  run('', 700)
  assert.ok(small.has === thing('crate'))
  assert.equal(jarOf.kind.prompt(jarOf, w), 'Lift')
  assert.ok(small.weight > 1.3)
  // Its lamp shines from the back of the other one.
  const lamp = w.lights.find((light) => light.radius > 60)
  assert.ok(Math.abs(lamp.x - thing('large').x) < 4)
  assert.equal(land.things.filter((it) => it.what === 'jar').length, 1)
})

test('Whoever keeps still on a crab is taken along', () => {
  const { h, run, thing } = den(flat('#.........c............................#'), {
    c: life.crab({ id: 'crab', wears: crate(), range: 90, keen: 0 }),
  })
  const crab = thing('crab')
  Object.assign(h, { x: crab.x, y: crab.y - 44, ground: null })
  run('', 60)
  assert.ok(h.ground === crab)
  const from = h.x
  let far = 0
  run('', 2400, () => ((far = Math.max(far, Math.abs(h.x - from))), false))
  assert.ok(far > 20, String(far))
  assert.ok(h.ground === crab)
})

test('An owl stares at what she has missed until it is done', () => {
  const { w, land, h, run, thing } = den(
    flat('#...................o..................#'),
    { o: life.owl({ id: 'owl', knows: [{ x: 200, y: -60, until: 'done' }] }) },
    {},
    at(10, 17),
  )
  run('down', 400)
  assert.ok(thing('owl').look > 1)
  w.set(land, 'done', true)
  run('down', 300)
  assert.ok(thing('owl').look < -1)
  assert.ok(h.x < thing('owl').x)
})

test('A goat fills the doorway until there is something to eat elsewhere', () => {
  const rows = [
    ...Array(3).fill('#.................===..................#'),
    '#......................................#',
    '#......................................#',
    '#..................g...................#',
    '='.repeat(40),
    full,
  ]
  const { w, h, run, thing } = den(rows, { g: life.goat({ id: 'goat' }) }, {}, at(14, 17))
  const goat = thing('goat')
  run('right', 400)
  assert.ok(h.x < goat.x, 'it does not let her through')
  assert.equal(Math.round(goat.x), goat.homeX)
  const meal = w.add(goat.land, { ...loaf({ id: 'bread' }), x: goat.x + 150, y: goat.y })
  run('', 600)
  assert.ok(goat.x > goat.homeX + 100)
  assert.equal(goat.mood, 'full')
  assert.ok(meal.broken)
  run('right', 200)
  assert.ok(h.x > at(20, 0).x)
})

test('A goat on its way also walks to a place that lies level with the one before', () => {
  const { run, thing } = den(
    flat('#....................................g.#'),
    { g: life.goat({ id: 'goat', path: [[-160, 0]], stays: 0.5 }) },
    {},
    at(4, 17),
  )
  const goat = thing('goat')
  assert.ok(
    run('', 1500, () => goat.spot === 1),
    'it has left, and not turned round after the first step',
  )
  assert.ok(Math.abs(goat.x - goat.homeX + 160) < 7)
})

test('A goat fills its place as well while nobody is there, as for whoever looks over a land', () => {
  const { w, thing } = den(flat('#....g.................................#'), {
    g: life.goat({ id: 'goat' }),
  })
  const goat = thing('goat')
  w.hero = null
  assert.equal(goat.kind.box(goat, w).right - goat.kind.box(goat, w).left, 20)
})

test('The cat is always on the other side, and never seen going there', () => {
  const { h, run, thing } = den(
    flat('#....c.................................#'),
    { c: life.cat({ id: 'cat', spots: [[20 * 16, 0]] }) },
    {},
    at(12, 17),
  )
  const cat = thing('cat')
  h.dir = -1
  run('left', 2)
  run('', 200)
  assert.equal(cat.x, cat.homeX, 'it stays while she looks')
  run('right', 2)
  run('', 10)
  run('left', 60)
  assert.equal(cat.x, cat.homeX)
  h.x = at(8, 0).x
  run('right', 2)
  // Both places are in one room, so it waits until it could arrive unseen.
  run('', 200)
  assert.equal(cat.x, cat.homeX)
  thing('cat').places[1].x = at(1, 0).x
  h.x = at(9, 0).x
  run('', 200)
  assert.equal(cat.x, at(1, 0).x)
})

test('The cat comes to her lap when she sits, and to the warmest lamp otherwise', () => {
  const { h, run, thing } = den(flat('#...............c..........l...........#'), {
    c: life.cat({ id: 'cat', keen: 220 }),
    l: lantern({ id: 'lantern' }),
  })
  run('', 700)
  assert.equal(thing('cat').mood, 'doze')
  assert.ok(gap(thing('cat'), thing('lantern')) < 24)
  h.x = thing('cat').x - 90
  run('down', 700)
  assert.equal(thing('cat').mood, 'lap')
  assert.ok(gap(thing('cat'), h) < 24)
})

test('Beetles finish their picture once their road is clear', () => {
  const { w, land, run, thing } = den(
    flat('#..............b....k..................#'),
    {
      b: life.beetles({ id: 'beetles', to: [120], sets: 'heart', speed: 90 }),
      k: crate({ id: 'crate' }),
    },
    {},
    at(3, 17),
  )
  run('', 1500)
  assert.equal(thing('beetles').done, 0, 'the crate is in the way')
  w.remove(thing('crate'))
  run('', 4000, () => w.on(land, 'heart'))
  assert.ok(w.on(land, 'heart'))
  assert.equal(thing('beetles').done, thing('beetles').cells.length)
})

test('The bird without a frame takes whoever sits with it through the wall', () => {
  const rows = [
    ...Array(12).fill('#............====......................#'),
    ...Array(4).fill('#............====......................#'),
    '#......s..c..====......................#',
    '='.repeat(40),
    full,
  ].slice(-18)
  const { h, run, thing } = den(
    rows,
    { s: life.skip({ id: 'skip', over: [13 * 16, 0], every: 4 }), c: crate({ id: 'crate' }) },
    {},
    at(4, 17),
  )
  const skip = thing('skip')
  // Creeping up to it does not scare it.
  run('down+right', 400, () => h.x > skip.x - 14)
  run('', 700, () => skip.side === 1)
  assert.equal(skip.side, 1)
  assert.ok(h.x > at(17, 0).x, String((h.x - left) / 16))
  assert.ok(h.ground)
  assert.ok(thing('crate').x < at(12, 0).x, 'what stood outside the corners stayed')
  run('', 20)
  run('right', 60)
  assert.equal(skip.mood, 'fly', 'running feet only make it fly up')
})

test('The snake of squares is a bridge that moves, grows and falls asleep', () => {
  const rows = [
    '#...................................===#',
    '#..s.....b..........................===#',
    '='.repeat(40),
    full,
  ]
  const { w, h, run, thing } = den(
    rows,
    { s: life.snake({ id: 'snake', path: [[20, 0]], length: 4, period: 0.4 }), b: [] },
    {},
    at(30, 17),
  )
  const snake = thing('snake')
  assert.equal(snake.head, 3)
  run('', 98)
  assert.equal(snake.head, 5)
  Object.assign(h, { x: at(6, 0).x, y: at(0, 17).y - 6, ground: null })
  run('', 18)
  assert.ok(h.ground === snake)
  w.add(snake.land, { ...loaf(), x: at(11, 0).x, y: at(0, 18).y })
  run('', 200)
  assert.equal(snake.long, 5)
  run('', 400)
  assert.equal(h.y, at(0, 18).y, 'the tail was taken from under her')
  w.call('tune:lullaby', snake.x, snake.y, null)
  const { head } = snake
  run('', 300)
  assert.equal(snake.head, head)
  w.call('thud', snake.x, snake.y, null)
  run('', 100)
  assert.notEqual(snake.head, head)
})

test('An animal that waits for a signal is not there before it, and lets go when it leaves', () => {
  const { w, land, run, thing } = den(flat('#.........m...b........................#'), {
    m: life.mouse({ id: 'mouse', nest: -90, when: 'night' }),
    b: loaf({ id: 'loaf' }),
  })
  run('', 200)
  assert.ok(thing('mouse').away)
  w.set(land, 'night', true)
  run('', 400, () => thing('mouse').has)
  assert.ok(thing('mouse').has)
  w.set(land, 'night', false)
  run('', 60)
  assert.ok(!thing('mouse').has)
  assert.equal(thing('loaf').y, at(0, 18).y)
})

const snapshot = (land) =>
  land.things.map((it) => [it.name, Math.round(it.x), Math.round(it.y), it.mood ?? ''].join()).join(' ')

test('Everybody goes home when she has been away for a while', () => {
  const { h, w, land, run } = open(bench, { x: bench.at[0] + 320, y: bench.at[1] + 280 })
  for (let room = 0; room < 5; room++) {
    h.x = bench.at[0] + room * 640 + 320
    h.y = bench.at[1] + (room === 2 ? 190 : 250)
    run('right', 200)
    w.call('thud', h.x, h.y, null, 500)
    run('left', 200)
  }
  h.x = bench.at[0] + 40
  h.y = bench.at[1] + 280
  h.ride = { step() {}, land: 'creatures' }
  const far = land.things.filter(
    (it) => it.kind.name && it.homeX > h.x + 1400 && it.kind.name !== 'snake',
  )
  assert.ok(far.length > 12)
  run('', 400)
  h.x = bench.at[0] + 5 * 640 - 40
  run('', 3)
  for (const it of far)
    if (w.awake.includes(it)) assert.ok(gap(it, { x: it.homeX, y: it.homeY }) < 22, it.name + ' ' + it.x)
})

test('The same steps always lead to the same animals, and forty of them cost little', () => {
  const life = () => {
    const { h, w, land, run } = open(bench, { x: bench.at[0] + 700, y: bench.at[1] + 280 })
    // The time of the processor: how busy the machine is with other things says nothing here.
    const start = process.cpuUsage()
    run('right', 300)
    w.call('tune:tide', h.x, h.y, null, 500)
    run('', 300)
    run('left+jump', 300)
    return [snapshot(land), process.cpuUsage(start).user / 1000 / 900, h.x]
  }
  const [a, , x] = life()
  const [b, cost, y] = life()
  assert.ok(a === b)
  assert.equal(x, y)
  assert.ok(cost < 1.5, cost + ' ms a step')
})
