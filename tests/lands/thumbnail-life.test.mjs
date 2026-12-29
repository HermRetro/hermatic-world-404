import assert from 'node:assert/strict'
import test from 'node:test'
import { join } from '../../src/lands/kit/parts/squares/followers.js'
import { square } from '../../src/lands/kit/parts/squares/square.js'
import { load } from '../../tools/lands/read.mjs'
import { faults } from '../../tools/lands/whole.mjs'
import { open } from '../helpers/land.mjs'

// Who lives in the Thumbnail and what there is to find in it, played with keys.

const [left, top] = [-9680, -1916]
// Columns and rows of the land. A row here is that of a floor.
const at = (col, row) => ({ x: left + 16 * col + 8, y: top + 16 * row })
const colOf = (x) => Math.floor((x - left) / 16)
const rowOf = (y) => Math.round((y - top) / 16)
const where = (it) => colOf(it.x) + ',' + rowOf(it.y)

function stand(col, row, more) {
  const world = open('thumbnail', { ...at(col, row), ...more })
  const { h, w, land, run } = world
  run('', 40)
  const to = (goal, keys = '', seconds = 9) => {
    const { x } = at(goal, 0)
    const way = x < h.x ? 'left' : 'right'
    const there = run([way, keys].filter(Boolean).join('+'), seconds * 120, () => Math.abs(h.x - x) < 4)
    run(keys, 10)
    return there
  }
  const press = (keys = 'use', wait = 20) => {
    run(keys)
    run('', wait)
  }
  const sharp = (c, r) => w.plane.pageAt(at(c, r).x, at(c, r).y - 8) === 'now'
  const rock = (c, r) => w.plane.filled(at(c, r).x, at(c, r).y - 9, at(c, r).y - 8)
  /** The game is saved and loaded, and she stands somewhere again. */
  const reload = (c, r, extra) =>
    stand(c, r, { found: [...w.found], kept: JSON.parse(JSON.stringify(land.kept)), ...extra })
  /** Everything somebody has said until now, once it is gone. */
  const quiet = () => {
    for (let n = 0; n < 12 && (w.line || w.paper); n++) press('use', 40)
  }
  return { ...world, to, press, sharp, rock, reload, quiet }
}
/** A square that has come along with her from somewhere. */
function brings({ w, h, land, run }, art) {
  const own = land.things.find((it) => it.art === art && it.kind.square)
  const it = own ?? w.add(land, square({ art, x: h.x, y: h.y }))
  join(it, w)
  run('', 30)
}
const spoken = (w) => w.line?.text ?? ''

// ---- what there is to find

test('Everything promised is there', async () => {
  const said = faults([await load('thumbnail')]).filter((line) => !/lantern:thumbnail/.test(line))
  assert.deepEqual(said, [])
})

test('The square on the lawn comes to whoever sits down, goes home into the pier, and the bridge is thick', () => {
  const one = stand(46, 54)
  one.run('down', 1500, () => one.w.found.has('square:thumbnail-1'))
  assert.ok(one.w.found.has('square:thumbnail-1'), 'it came')
  // Over the bridge, in light, and it leaps into its hole.
  const two = one.reload(109, 56)
  assert.equal(two.rock(116, 57), false, 'in the dark there is no bridge')
  brings(two, 'thumbnail-1')
  two.run('', 240)
  assert.ok(two.w.found.has('home:thumbnail-1'), 'it is home')
  assert.equal(two.rock(116, 57), true)
  assert.equal(two.rock(116, 58), true)
  assert.ok(two.to(123), 'she walks over in the dark, to ' + where(two.h))
  assert.equal(two.sharp(116, 56), false)
  const three = two.reload(118, 56)
  three.run('', 60)
  assert.equal(where(three.h), '118,56')
})

test('With the square from the marsh in the cliff the board is there without a lamp', () => {
  const kept = { lamps: 'acf', moths: 'lamp-a', luzOut: false, stamps: '' }
  const one = stand(188, 32, { kept })
  assert.equal(one.rock(193, 33), false)
  const two = stand(188, 32, { kept })
  brings(two, 'marsh-3')
  two.run('', 300)
  assert.ok(two.w.found.has('home:marsh-3'), 'it is home')
  assert.equal(two.rock(193, 33), true)
  assert.ok(two.to(196))
  assert.equal(where(two.h), '196,32')
  two.press()
  assert.ok(two.w.found.has('page:visitors-9'))
  const three = two.reload(195, 32)
  assert.equal(where(three.h), '195,32')
})

test('The page at the end of the board is only there with the board', () => {
  const one = stand(189, 32)
  assert.equal(one.w.meets(one.thing('page:visitors-9')), false)
  one.press()
  one.run('', 60)
  assert.equal(one.thing('board-lamp').lit, true)
  assert.equal(one.w.meets(one.thing('page:visitors-9')), true)
})

test('The third rack slides, and behind it hangs a page', () => {
  const one = stand(137, 74)
  assert.equal(one.w.meets(one.thing('page:crayon-4')), false)
  one.press()
  one.run('', 60)
  assert.ok(one.thing('rack-3').x > one.thing('rack-3').homeX + 20)
  assert.ok(one.to(137))
  one.press('use', 60)
  assert.ok(one.w.found.has('page:crayon-4'))
  const two = one.reload(131, 74)
  assert.ok(two.thing('rack-3').x > two.thing('rack-3').homeX + 20)
})

test('The page in the porch', () => {
  const one = stand(163, 52)
  one.press()
  assert.ok(one.w.found.has('page:crayon-5'))
})

test('The glasses of the weathercock want a step: not from the ground, but from the stone', () => {
  const low = stand(188, 32)
  for (const col of [185, 187, 188, 186]) {
    low.to(col)
    low.run('jump', 60)
    low.run('', 60)
  }
  assert.equal(low.w.found.has('odd:thumbnail'), false)
  const high = stand(179, 32)
  high.run('right+jump', 45)
  high.run('', 40)
  assert.equal(where(high.h), '184,30', 'on the stone')
  high.run('right+jump', 60)
  assert.ok(high.w.found.has('odd:thumbnail'))
})

test('When the stone has given in the weathercock has gone down with it, and a jump is enough', () => {
  const one = stand(188, 32, { found: ['on:thumbnail/stamps'] })
  one.to(187)
  one.run('jump', 60)
  one.run('', 60)
  assert.ok(one.w.found.has('odd:thumbnail'))
})

test('Through the handheld somebody sits on a bench, and waves', () => {
  const one = stand(174, 32, { gear: ['handheld'] })
  one.run('use', 420)
  assert.ok(one.w.found.has('girl:thumbnail'))
  one.run('', 60)
  assert.equal(where(one.h), '174,32')
})

test('In the handheld a ramp leads from the jetty up to the terrace', () => {
  const one = stand(208, 50, { gear: ['handheld'] })
  assert.equal(one.w.plane.filled(at(198, 0).x, top + 41 * 16, top + 42 * 16), false)
  one.run('use', 40)
  one.run('use+left', 1500, () => one.h.x < at(188, 0).x)
  assert.equal(where(one.h), '188,32')
  one.run('', 60)
  assert.equal(where(one.h), '188,32')
})

// ---- secrets

test('Five racks knocked from low to high, and the whole cellar hums', () => {
  const one = stand(140, 74)
  const luzSays = []
  const { say } = one.w
  one.w.say = (text, ...rest) => {
    luzSays.push(text)
    return say(text, ...rest)
  }
  const knock = (n) => {
    const rack = one.thing('rack-' + n)
    one.h.x = rack.x
    one.h.y = rack.y
    one.run('', 20)
    one.press()
  }
  for (const n of [1, 2, 3, 4, 5]) knock(n)
  assert.ok(!one.w.on(one.land, 'bottles'), 'not in this order')
  // Which is low and which is high stands on their posts.
  const order = [1, 2, 3, 4, 5].sort(
    (a, b) => one.thing('rack-' + a).height - one.thing('rack-' + b).height,
  )
  for (const n of order) knock(n)
  assert.ok(one.w.on(one.land, 'bottles'))
  assert.ok(luzSays.includes('Yes, yes.'), luzSays.join(' / '))
  assert.ok(one.thing('snail').listens > one.w.time)
  assert.ok(one.reload(131, 74).w.on(one.land, 'bottles'))
})

test('The light of the third ring goes over to the far hills', () => {
  const one = stand(194, 51, { found: ['thumbnail/lent', 'on:thumbnail/lent', 'item:lens'] })
  one.run('', 60)
  assert.ok(!one.w.on(one.land, 'farbench'))
  assert.equal(one.w.target(one.h)?.it.name, 'ring-3')
  one.press('use', 160)
  assert.ok(one.w.on(one.land, 'farbench'))
})

test('Since the mill has its shaft, an umbrella carries her from the hall up to the summit', () => {
  const found = ['on:road/home-thumbnail', 'thumbnail/big']
  const one = stand(99, 74, { gear: ['umbrella'], found })
  one.run('jump', 2400, () => one.h.y < top + 21 * 16)
  assert.ok(one.h.y < top + 21 * 16, 'got to ' + where(one.h))
  one.run('right+jump', 120)
  one.run('right', 200, () => one.h.ground)
  assert.equal(rowOf(one.h.y), 22, where(one.h))
})

test('The gnome is one stretch further each time she comes, once the kettle is home', () => {
  const one = stand(170, 32, { found: ['on:thumbnail/kettle'] })
  one.run('', 10)
  const first = one.land.kept.gnomeAt
  assert.equal(first, one.w.visits('thumbnail'))
  assert.equal(one.thing('wanderer').stage, 0)
  assert.ok(!one.thing('grazer-gnome').away)
  const spots = [1, 2, 3, 9].map((later) => {
    const next = one.reload(170, 32)
    next.land.kept.gnomeAt = Math.max(1, first)
    const { visits } = next.w
    next.w.visits = (id) => (id === 'thumbnail' ? first + later : visits(id))
    const it = next.thing('wanderer')
    next.w.begin(it)
    next.run('', 10)
    assert.ok(next.thing('grazer-gnome').away, 'and no longer with the others')
    return where(it)
  })
  assert.deepEqual(spots, ['156,42', '118,26', '95,22', '95,22'])
})

test('Whoever brought the letter may look through the upper pair of spectacles', () => {
  const one = stand(140, 56, { found: ['letter:luz'] })
  one.run('', 30)
  const luz = one.thing('luz')
  one.to(colOf(luz.x))
  one.press()
  one.run('', 900, () => one.w.found.has('sent:luz'))
  assert.ok(one.w.found.has('sent:luz'))
  one.quiet()
  const two = one.reload(143, 56)
  const pair = two.thing('spectacles')
  two.h.x = pair.x
  two.h.y = pair.y
  two.run('', 10)
  assert.equal(two.w.target(two.h)?.it, pair)
  two.run('use', 240)
  assert.notEqual(pair.worn, null, 'as long as E is held')
  two.run('', 10)
  assert.equal(pair.worn, null)
})

test('In the smallest room hangs the world, and it can be held closer', () => {
  // Until the block over it has given in nobody sees that there is anything.
  const before = stand(178, 40)
  assert.equal(before.sharp(178, 40), false)
  const hidden = before.thing('world-strip')
  assert.equal(before.w.here(hidden, true), true, 'still on the old page in the handheld')
  assert.notEqual(before.w.target(before.h)?.it, hidden)
  before.press()
  assert.equal(hidden.near, 0)
  const one = stand(178, 40, { found: ['on:thumbnail/stamps'] })
  assert.ok(one.sharp(178, 40))
  const strip = one.thing('world-strip')
  one.press()
  assert.equal(strip.near, 1)
  one.run('right', 40)
  assert.equal(strip.near, 0)
  // At the far end of the frame it used to close as soon as she took it down.
  const end = stand(183, 40, { found: ['on:thumbnail/stamps'] })
  assert.equal(end.w.target(end.h)?.label, 'Look')
  end.press()
  assert.equal(end.w.target(end.h)?.label, 'Close')
  end.press()
  assert.equal(end.thing('world-strip').near, 0)
})

test('A window in the cliff answers the light of the canopy, once', () => {
  const one = stand(196, 51)
  assert.equal(one.thing('cliff-window').since, null)
  const two = stand(196, 51, { found: ['on:canopy/beam'] })
  two.run('', 30)
  assert.notEqual(two.thing('cliff-window').since, null)
})

test('In the dark she walks from the slope down into the gallery on her feet', () => {
  const one = stand(84, 35, { kept: { lamps: '' } })
  assert.ok(one.to(93, '', 12), where(one.h))
  assert.ok(!one.h.low)
})

test('In the dark the bats hang under the rock and not in it', () => {
  const one = stand(66, 62)
  for (const { x, y } of one.thing('bats').roosts[0].spots) {
    assert.ok(!one.w.plane.filled(x, y + 2, y + 6), x + ',' + y)
    assert.ok(one.w.plane.filled(x, y - 4, y), x + ',' + y)
  }
})

// ---- Luz

test('Luz waits while somebody stands in her wall', () => {
  const one = stand(128, 56, { kept: { lamps: 'af' } })
  const errand = one.thing('errand')
  errand.now = 'ledge'
  one.run('', 500)
  assert.ok(one.thing('luz').x > at(129, 0).x, 'she is at ' + where(one.thing('luz')))
  one.to(124)
  one.run('', 900, () => one.thing('luz').x < at(128, 0).x)
  assert.ok(one.thing('luz').x < at(128, 0).x)
})

test('Luz spends part of her time at the kiln', () => {
  const one = stand(150, 56, { found: ['on:thumbnail/lent'] })
  const seen = new Set()
  for (let n = 0; n < 70; n++) {
    one.run('', 120)
    seen.add(colOf(one.thing('luz').x))
  }
  assert.ok(seen.has(139) && seen.has(148), [...seen].join(' '))
})

// ---- the others

test('Six squares fly round the hill, through every room of air, and come over when somebody plays', () => {
  const one = stand(110, 22)
  const six = one.thing('six')
  const rooms = new Set()
  for (let n = 0; n < 160; n++) {
    one.run('', 120)
    rooms.add(Math.floor(colOf(six.x) / 40) + ',' + Math.floor(rowOf(six.y) / 20))
  }
  for (const room of ['0,0', '1,0', '3,0', '4,0', '5,0', '0,1', '5,1']) assert.ok(rooms.has(room), room)
  one.w.call('tune:lullaby', one.h.x, one.h.y - 20, one.h, 260)
  one.run('', 60)
  assert.ok(six.near > 0 || Math.hypot(six.x - one.h.x, six.y - one.h.y) > 900)
})

test('The cloud over the jetty wakes when a lantern is under it, and goes along', () => {
  const one = stand(224, 52)
  const cloud = one.thing('cloud')
  const lamp = one.thing('lantern-1')
  cloud.x = one.h.x
  one.run('', 200)
  assert.ok(cloud.eyes < 0.5, 'asleep')
  one.w.carried = lamp
  one.h.carry = true
  lamp.land = one.land
  one.run('', 400)
  assert.ok(cloud.eyes > 0.5, 'awake')
  const was = cloud.x
  one.to(229)
  one.run('', 300)
  assert.ok(cloud.x > was + 30, 'comes along')
})

test('The house on the path walks to and fro, and sits down when somebody knocks', () => {
  const one = stand(146, 32)
  const house = one.thing('house')
  const seen = []
  for (let n = 0; n < 24; n++) {
    one.run('', 120)
    seen.push(Math.round(house.x))
  }
  assert.ok(Math.max(...seen) - Math.min(...seen) > 200, seen.join(' '))
  one.h.x = house.x
  one.h.y = house.y - 4
  one.run('', 20)
  one.press('use', 100)
  const { x } = house
  one.run('', 60)
  assert.equal(house.x, x)
})

test('What lives in the rock comes to whoever stands still, and never leaves the rock', () => {
  const one = stand(48, 54)
  const it = one.thing('tenant-west')
  for (let n = 0; n < 60; n++) {
    one.run('', 60)
    assert.ok(one.w.plane.filled(Math.round(it.x), it.y - 17, it.y - 15), where(it))
  }
  assert.ok(Math.abs(it.x - one.h.x) < 48, where(it))
})

test('Quiet rooms have a pair of discoveries and the meadow leaves its controls clear', () => {
  const one = stand(222, 52)
  const rooms = new Map()
  for (const it of one.land.things) {
    if (!it.kind.prompt || it.era === 'then') continue
    const room = Math.floor(colOf(it.x) / 40) + ',' + Math.floor((rowOf(it.y) - 1) / 20)
    rooms.set(room, [...(rooms.get(room) ?? []), it.name])
  }
  const meadow = one.land.things.filter(
    (it) =>
      it.kind.passing &&
      it.look &&
      colOf(it.x) >= 168 &&
      colOf(it.x) <= 190 &&
      rowOf(it.y) <= 34 &&
      rowOf(it.y) >= 30,
  )
  assert.deepEqual(
    meadow.map((it) => it.name),
    [],
  )
  const few = [...rooms].filter(([room, names]) => names.length < 2)
  assert.deepEqual(
    few.map(([room, names]) => room + ' ' + names.join(',')),
    [],
  )
})
