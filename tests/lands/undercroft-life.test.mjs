import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/undercroft/index.js'
import { forecasts } from '../../src/lands/undercroft/texts.js'

// Who lives in the Undercroft and what there is to find, played with keys. Columns and rows of the land; a row is
// that of a floor.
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
  return Object.assign(more(keys), {
    more,
    on: (name) => !!world.w.on(world.land, name),
    kept: (name) => !!world.w.kept(world.thing(name)),
    label: () => world.w.target(world.h)?.label ?? null,
  })
}
/** The same place in a game that was saved and loaded again. */
const again = (world, col, row, { found = [], ...options } = {}) =>
  play(col, row, '', {
    found: [...world.w.found, ...found],
    kept: JSON.parse(JSON.stringify(world.w.memories().kept.undercroft)),
    ...options,
  })
const old = { gear: ['handheld'] }
/** What was said while she did these things. */
function said(world, keys) {
  const all = []
  const { say } = world.w
  world.w.say = (...words) => (all.push(words[0]), say(...words))
  world.more(keys)
  world.w.say = say
  return all
}

// ---- secrets

test('Moon, cloud, moon: two steps up to the loft, and they still hang there another day', () => {
  const world = play(140, 33, 'use:1 :200')
  assert.ok(!world.on('scenery'))
  const cloud = again(world, 155, 33)
  cloud.more('use:1 :200')
  assert.ok(!cloud.on('scenery'), 'the cloud alone stays up')
  const all = play(140, 33, 'use:1 :100')
  Object.assign(all.h, at(155, 33))
  all.more(':10 use:1 :100')
  Object.assign(all.h, at(140, 33))
  all.more(':10 use:1 :200')
  assert.ok(all.on('scenery'))
  const next = again(all, 153, 33)
  next.more('jump:40 :40')
  assert.equal(rowOf(next.h.y), 30, where(next.h))
  next.more('jump:40 :40')
  assert.equal(rowOf(next.h.y), 27, where(next.h))
  next.more('right+jump:50 right:10 :60')
  assert.equal(rowOf(next.h.y), 25, where(next.h))
  // It is shy, and comes to whoever sits down.
  next.more('down:1200')
  assert.ok(next.w.found.has('square:undercroft-3'), where(next.h))
})

test('Only the warm door answers three knocks, and it stays open', () => {
  const cold = play(136, 96, 'use:1 :25 use:1 :25 use:1 :400')
  assert.ok(!cold.on('warm-door'))
  const two = play(142, 96, 'use:1 :25 use:1 :300')
  assert.ok(!two.on('warm-door'))
  const three = play(142, 96, 'use:1 :25 use:1 :25 use:1 :600')
  assert.ok(three.on('warm-door'))
  assert.notEqual(again(three, 142, 96).label(), 'Knock')
})

test('In the ear of the stone head she hears her own music, if she sits down for it', () => {
  const world = play(61, 89, 'down:900')
  assert.ok(world.kept('ear'), where(world.h) + ' ' + world.h.sit)
  assert.ok(!play(61, 89, ':900').kept('ear'))
})

test('A sparrow relieves whoever sits on the chair of the guard long enough', () => {
  const world = play(17, 36, 'down:900')
  assert.ok(!world.kept('guard'))
  assert.ok(world.more('down:3000').kept('guard'))
})

test('The rubber duck follows her to the shore, and another day there is a real one', () => {
  const world = play(16, 48, ':30 left:400 :30 left+jump:50 left:60')
  world.more('down:300')
  assert.ok(world.on('duck-ashore'), where(world.h) + ' duck ' + colOf(world.thing('rubber-duck').x))
  assert.ok(again(world, 6, 47).on('duck-ashore'))
})

test('Whoever pokes the nailed hole three times is looked at', () => {
  const world = play(92, 36, 'right:4')
  assert.equal(world.label(), 'Take', 'standing there E is for the post')
  const poke = 'down:40 use+down:20 :20 '
  world.more(poke + poke)
  assert.ok(!world.kept('nailed-hole'))
  assert.ok(world.more(poke).kept('nailed-hole'))
})

test('The key makes the orchestrion play, and it runs down', () => {
  const world = play(144, 37, '', { found: ['item:key'] })
  assert.equal(world.label(), 'Wind')
  world.more('use:120 :900')
  assert.ok(world.kept('orchestrion'))
  world.more(':7200')
  assert.ok(!world.on('orchestrion-runs'))
})

test('The matchbox holds the postman tape for whoever has none, and only then', () => {
  const world = play(77, 7)
  assert.equal(world.label(), 'Open')
  world.more('use:1 :20')
  assert.ok(world.w.found.has('tape:errand'))
  assert.notEqual(play(77, 7, '', { found: ['tape:errand'] }).label(), 'Open')
})

test('The hummed bell jar sets a dry leaf free', () => {
  const world = play(108, 96)
  world.w.set(world.land, 'glass', true, true)
  world.more(':30')
  assert.ok(world.kept('dry-leaf'))
})

test('The horse of stamps rocks in the attic', () => {
  const world = play(106, 22, 'use:1 :20')
  assert.ok(world.kept('horse'), where(world.h))
})

// ---- people

test('The postman tells her about the shelf, and nobody else is as glad of a letter', () => {
  const world = play(90, 36, 'right:4')
  const words = said(world, 'use:1 :300 use:1 :300 use:1 :300 use:1 :300')
  assert.ok(words.length && world.w.found.has('undercroft/pim/met'))
  world.w.found.add('letter:pim')
  for (let n = 0; n < 9 && world.label() !== 'Give'; n++) world.more('use:1 :300')
  assert.equal(world.label(), 'Give')
  world.more('use:1 :900')
  assert.ok(world.w.found.has('sent:pim'))
})

test('Another day the postman has a spare lamp for her cap', () => {
  const talks = 'use:1 :300 '.repeat(4)
  const his = play(90, 36, talks, { found: ['sent:pim'], kept: { letter: 1 } })
  assert.ok(!his.on('cap-lamp'))
  const later = play(90, 36, '', { found: ['sent:pim'], kept: { letter: 1 } })
  later.w.visits = () => 2
  assert.ok(said(later, talks.repeat(2)).length)
  assert.ok(later.on('cap-lamp'))
  assert.ok(again(later, 90, 36).on('cap-lamp'))
})

test('Number 9 has nothing to give before there is glass in the wall, then a bowl, and takes a loaf', () => {
  const bare = play(97, 56)
  assert.equal(bare.label(), 'Knock')
  bare.more('use:1 :400')
  assert.equal(bare.label(), 'Knock')
  const pane = play(97, 56, 'use:1 :400', { found: ['home:undercroft-1'] })
  assert.equal(pane.label(), 'Take')
  pane.more('use:1 :10')
  assert.ok(pane.on('soup'))
  assert.equal(again(pane, 97, 56).land.kept.soups, 1)
})

test('Whoever sat on the little stool is seen at supper', () => {
  const world = play(133, 76, 'down:200 :60', { ...old, on: ['supper'] })
  // The hat beside her answers first.
  world.more('use:300')
  assert.ok(world.h.old, where(world.h) + world.label())
  assert.ok(world.on('toasted') && world.kept('stool'))
  const market = play(133, 76, 'down:200 :60 use:300', old)
  assert.ok(!market.on('toasted'))
})

test('The paper hat stays on until she leaves', () => {
  const world = play(134, 76)
  assert.equal(world.label(), 'Take')
  assert.ok(world.more('use:1 :10').on('hat'))
})

// ---- finds

test('A loose pane follows her under Number 9 and leaps into its hole', () => {
  const world = play(94, 56, 'right:20 :300', { found: ['square:undercroft-1'] })
  assert.ok(world.w.found.has('home:undercroft-1'))
  assert.ok(again(world, 94, 56).w.found.has('home:undercroft-1'))
})

test('A loaf from the tower is put on the sill, and next time a note lies there', () => {
  const world = play(31, 73)
  assert.equal(world.label(), 'Lift')
  world.more('use:1 :40')
  assert.equal(world.w.carried, world.thing('tower-loaf'))
  Object.assign(world.h, at(97, 56))
  world.more(':10')
  assert.equal(world.label(), 'Give')
  world.more('use:1 :20')
  assert.ok(!world.w.carried && world.land.kept.loaf)
  const later = again(world, 101, 56, { on: ['loaf-eaten'] })
  assert.equal(later.label(), 'Read')
})

test('What is written under the table is read by whoever crouches', () => {
  const world = play(93, 36, 'right:4')
  assert.equal(world.label(), 'Take')
  world.more('down:30')
  world.run('down+use', 20)
  assert.ok(world.w.paper && world.on('wobble'))
})

test('The girl on the old page waves to whoever looks up', () => {
  const world = play(57, 36, 'use:60 use+right:220 use:360', old)
  assert.ok(world.w.found.has('girl:undercroft') || world.kept('girl:undercroft'), where(world.h))
})

test('The boy at the inn looks up at the third bell', () => {
  const world = play(142, 76, 'use:90', old)
  assert.ok(world.h.old)
  for (let n = 0; n < 3; n++) {
    world.w.call('bell', world.h.x, world.h.y, world.h, 260)
    world.run('use', 60)
    assert.equal(world.kept('inn-boy'), n === 2)
  }
})

test('Everything that answers a touch does it wherever she stands before it, and nothing goes wrong', () => {
  const { land } = play(20, 36)
  const small = land.things.filter((it) => it.kind.passing && it.era !== 'then')
  assert.ok(small.length > 60)
  const world = play(20, 36, '', old)
  for (const one of small) {
    const it = world.land.things.find(({ name }) => name === one.name)
    if (it.when && !world.w.meets(it)) continue
    world.h.x = it.x
    world.h.y = it.y
    world.run('', 1)
    world.w.operate(it)
    world.run('', 30)
  }
})

test('Whoever sits down before the case hears every hole once', () => {
  const heard = []
  const world = play(96, 36)
  const { noise } = world.w
  world.w.noise = (name, x, y, more) => (
    more?.volume === 0.3 && heard.push(name),
    noise(name, x, y, more)
  )
  world.more('down:3200')
  assert.equal(heard.length, 20)
  assert.equal(new Set(heard).size, 20)
})

test('From the shelves she gets over the stone head, and into its ear all the same', () => {
  const over = play(74, 96, 'left+jump:30 :20 '.repeat(14))
  assert.ok(colOf(over.h.x) < 56, where(over.h))
  const ear = play(67, 86, 'left:150')
  assert.equal(where(ear.h), '60,89')
})

test('What looks like a ladder in the tower is one: from its floor she climbs up into the hall', () => {
  const world = play(57, 73, 'up:930')
  assert.ok(rowOf(world.h.y) <= 57, where(world.h))
})

test('Up alone takes the pipe at the post office, and from its top she gets onto the boards under the upper houses', () => {
  const world = play(89, 36, 'up:1500 left+jump:45 :40 jump:50 :40')
  assert.ok(rowOf(world.h.y) <= 19, where(world.h))
})

test('Once Dead Air sends, the kiosk reads the weather that is, and every third snow falls upwards', () => {
  // The first report comes while she arrives, the next ones every 45 seconds.
  const report = (weather, seconds = 47, on = ['tin', 'deadair/carrier']) => {
    const world = play(93, 56, '', { on })
    world.w.weather = () => weather
    return said(world, ':' + 120 * seconds)
  }
  assert.ok(!report('fog', 47, ['tin']).includes(forecasts.fog), 'the mast is silent yet')
  assert.ok(report('storm').includes(forecasts.rain))
  assert.ok(report('stars').includes(forecasts.clear))
  const snow = report('snow', 93).filter((line) => /snow/.test(line))
  assert.deepEqual(snow, [forecasts.snow, forecasts.snowUp])
})
