import assert from 'node:assert/strict'
import test from 'node:test'
import {
  left,
  top,
  size,
  colOf,
  rowOf,
  hill,
  again,
  go,
  use,
  seconds,
  goInside,
} from '../helpers/samehill.mjs'
import { movedTo } from '../../src/lands/samehill/parts/hollow.js'

// Who lives on Same Hill, and what there is to find besides the hills themselves: every secret and every find is
// got here with keys, and is still there in a loaded game and on another day.

const kept = { on: ['on:samehill/kept'], hand: ['gear:handheld'] }
const road = (col, row, more = {}) =>
  hill(0, col, row, { ...more, found: [...kept.on, ...(more.found ?? [])] })
const has = ({ w }, name) => w.found.has(name)
const on = ({ w, land }, name) => w.on(land, name)
/** With the handheld up; `keys` are held besides. */
const look = ({ run }, ticks, keys = '') => run('use' + (keys && '+' + keys), ticks)

// ---- at Last Post

test('The visitors’ book is read at the ticket window, stays there and is in her own book', () => {
  const world = hill(1, 206, 24)
  assert.match(use(world), /visitors-6: Read/)
  assert.ok(has(world, 'page:visitors-6'))
  assert.ok(world.w.paper)
  world.run('jump', 2)
  world.run('', 20)
  assert.match(use(world), /visitors-6: Read/, 'it can be read again')
  const later = again(world, 206, 24)
  assert.ok(has(later, 'page:visitors-6'))
  assert.match(use(later), /visitors-6: Read/)
})

test('A knock on the sill is answered from the fog, and only once', () => {
  const world = hill(1, 210, 24)
  assert.match(use(world), /sill: Knock/)
  const sill = world.thing('sill')
  assert.ok(sill.owed)
  world.run('', seconds(2))
  assert.equal(sill.owed, null)
})

test('Shaking the pole sends the swallows up, and they come back', () => {
  const world = hill(1, 214, 24)
  const { run, thing } = world
  assert.equal(thing('swallows').up, null)
  assert.match(use(world), /pole: Shake/)
  assert.ok(thing('swallows').up !== null)
  run('', seconds(16))
  assert.equal(thing('swallows').up, null)
})

// ---- the crow and the flower

test('The crow says what it has to say, and then looks behind her', () => {
  const world = hill(4, 148, 20)
  const { w, h, run, land } = world
  const crow = world.thing('crow')
  assert.equal(crow.perch, 'lamp')
  assert.match(use(world), /crow: Talk/)
  assert.equal(w.line?.it === crow, true)
  run('', seconds(2))
  const { dir } = h
  assert.match(use(world), /crow: Talk/)
  assert.equal(h.dir, -dir)
  assert.equal(land.kept.answered, false, 'in any hill but the first that is no answer')
})

test('After three rounds for nothing the crow sits where the way goes on', () => {
  const world = hill(3, 110, 28)
  const { land, run } = world
  land.state.rounds = 3
  run('', 10)
  assert.equal(world.thing('crow').perch, 'bough')
})

const flowerCol = 131.6
/** The first of the five cartridges of the old road is the tune of the evergreen. */
const withTune = (world) => {
  world.w.carts.add(0)
  return world
}
function warmAndPlay(world) {
  const { run, thing } = world
  assert.match(use(world), /horn-flower: Touch/)
  const flower = thing('horn-flower')
  // It has hummed two notes and leaves E to her handheld.
  assert.equal(world.w.target(world.h)?.it === flower, false)
  run('', 30)
  run('use', 3)
  run('', seconds(9))
  return flower
}

test('Evergreen: the bud does not open to the tune before the evening is warm', () => {
  const world = withTune(hill(1, flowerCol - 0.5, 20, { gear: ['handheld'] }))
  const { run } = world
  assert.match(use(world), /horn-flower: Touch/)
  world.h.x -= 40
  run('', 60)
  run('use', 3)
  run('', seconds(8))
  assert.equal(on(world, 'evergreen'), false)
})

test('Evergreen: on a warm evening the tune makes the tree tall in every hill, also in a loaded game', () => {
  const found = ['on:samehill/warm']
  const world = withTune(hill(1, flowerCol - 0.5, 20, { gear: ['handheld'], found }))
  const { land } = world
  assert.equal(land.state.tree, 'now')
  const flower = warmAndPlay(world)
  assert.equal(flower.open, 1)
  assert.ok(on(world, 'evergreen'))
  assert.equal(land.state.tree, 'tall')
  const later = again(world, 125, 25)
  assert.equal(later.land.state.tree, 'tall')
  assert.equal(later.thing('horn-flower').open, 1)
})

test('The flower stands on the other side while the hill is the wrong way round', () => {
  const world = hill(5, 140, 20)
  assert.equal(Math.floor(colOf(world.thing('horn-flower'))), 149)
})

test('The leaf in the crown sends the birds up, and the tree drops always the same one', () => {
  const world = hill(4, 137, 8)
  assert.match(use(world), /clump: Shake/)
  assert.ok(world.thing('crown-birds').up !== null)
  const below = hill(4, 134, 20)
  assert.match(use(below), /trunk: Knock/)
})

// ---- under the hill

test('Under the hill lie the drawing under the cloth and the slip beside the hooks', () => {
  const world = hill(1, 124, 25, { found: ['on:samehill/door'] })
  goInside(world)
  assert.ok(go(world, 142))
  assert.match(use(world), /cups: Read/)
  world.run('jump', 2)
  world.run('', 20)
  assert.ok(has(world, 'page:cups'))
  assert.ok(go(world, 148.6))
  assert.match(use(world), /crayon-7: Read/)
  assert.ok(has(world, 'page:crayon-7'))
  world.run('jump', 2)
  world.run('', 20)
  const later = again(world, 148, 28)
  assert.ok(has(later, 'page:crayon-7'))
  assert.equal(later.w.target(later.h)?.it.name === 'page:crayon-7', false, 'it is not there twice')
})

test('The radio hums, and says its two lines only while the mast sends', () => {
  const quiet = hill(1, 146, 28, { found: ['on:samehill/door'] })
  quiet.run('', seconds(20))
  assert.equal(quiet.w.line, null)
  const world = hill(1, 146, 28, { found: ['on:samehill/door', 'on:deadair/carrier'] })
  const said = new Set()
  world.run('', seconds(50), () => {
    if (world.w.line) said.add(world.w.line.text)
  })
  assert.equal(said.size, 2)
})

// ---- the soft way

/** She jumps against the roof `times`, about a second between them. */
function knock({ h, run }, times, pause) {
  for (let n = 0; n < times; n++) {
    run('jump', 60, () => h.vy >= 0 && !h.ground)
    run('', 200, () => h.ground)
    run('', pause)
  }
}

test('Hello: three knocks on the roof of the soft way are answered by three slower ones, and kept', () => {
  const world = hill(4, 78, 36)
  const { run, land } = world
  const it = world.thing('hello')
  knock(world, 3, 70)
  assert.equal(it.owed.length, 3)
  assert.equal(on(world, 'hello'), false)
  run('', seconds(5))
  assert.ok(on(world, 'hello'))
  assert.ok(land.state.nod)
  assert.ok(on(again(world, 78, 36), 'hello'))
})

test('Hello: two knocks, or three with too long between them, are only noise', () => {
  const world = hill(4, 78, 36)
  knock(world, 2, 70)
  assert.equal(world.thing('hello').owed.length, 0)
  world.run('', seconds(4))
  knock(world, 3, seconds(3))
  assert.equal(world.thing('hello').owed.length, 0)
  assert.equal(on(world, 'hello'), false)
})

test('The chair in the niche lets her sit and get up again', () => {
  const world = hill(4, 89, 36)
  const { h, run } = world
  assert.match(use(world), /niche-chair: Sit/)
  run('', seconds(2))
  assert.equal(h.ride?.on === world.thing('niche-chair'), true)
  run('right', 30)
  run('', 60)
  assert.equal(h.ride, null)
  assert.ok(h.ground)
})

// ---- the far side

test('What shines on the canvas is a square: it goes out when she lands beside it, and comes when she sits', () => {
  const world = road(37, 32)
  const { h, run, thing } = world
  const lamp = thing('samehill-2')
  assert.equal(rowOf(h), 32)
  run('', 20)
  assert.ok(lamp.lit < 0.5, 'dark while she stands there')
  run('down', seconds(8), () => lamp.trusts)
  assert.ok(has(world, 'square:samehill-2'))
  const far = road(31, 36)
  far.run('', 60)
  assert.ok(far.thing('samehill-2').lit > 0.8, 'and a lamp again for whoever is far off')
  assert.ok(Math.abs(colOf(far.thing('samehill-2')) - 38.5) < 0.6)
})

test('The square with the tea ring mends the post, and then there is a real lamp', () => {
  const world = road(37, 36, { found: ['square:overflow-5'] })
  const lantern = world.land.things.find((it) => it.look === 'lantern' || it.when === 'home:overflow-5')
  assert.equal(world.w.meets(lantern), false)
  const mended = road(37, 36, { found: ['square:overflow-5', 'home:overflow-5'] })
  assert.equal(mended.w.meets(mended.land.things.find((it) => it.when === 'home:overflow-5')), true)
  assert.equal(mended.thing('hole-overflow-5').filled === false, false)
})

test('The odd ticket: into the office with the handheld up, down, take it, and out the same way', () => {
  const world = road(17, 33, { gear: ['handheld'] })
  const { h, run } = world
  run('left', 2)
  look(world, seconds(5), 'left')
  assert.ok(colOf(h) < 13, 'she walks through the wall of today: ' + colOf(h))
  run('', 60)
  assert.equal(h.old, false)
  go(world, 9.5)
  assert.ok(has(world, 'odd:samehill'))
  run('right', 2)
  look(world, seconds(6), 'right')
  run('', 60)
  assert.ok(colOf(h) > 15)
  assert.ok(has(again(world, 20, 33), 'odd:samehill'))
})

test('Without the handheld nobody gets into the office', () => {
  const world = road(17, 33)
  world.run('left', seconds(3))
  assert.ok(colOf(world.h) > 14)
})

test('The nest: the warm air over the fire carries an umbrella up to it, and the telescope looks back', () => {
  // Over cold ashes nothing rises.
  const cold = road(29, 36, { gear: ['umbrella'] })
  cold.run('jump', seconds(6), () => rowOf(cold.h) < 30)
  assert.ok(rowOf(cold.h) > 30)
  const world = road(29, 36, { gear: ['umbrella'], found: ['fire:samehill-2'] })
  const { h, run } = world
  run('jump', seconds(6), () => rowOf(h) < 15)
  assert.ok(rowOf(h) < 15.5, 'as high as ' + rowOf(h))
  run('jump+left', seconds(4), () => colOf(h) < 25.5)
  run('', seconds(3), () => h.ground)
  assert.equal(rowOf(h), 17, 'in the nest')
  assert.ok(go(world, 22.5))
  assert.match(use(world), /telescope: Look/)
  assert.equal(on(world, 'nest'), false)
  run('', seconds(10))
  assert.ok(on(world, 'nest'))
  assert.equal(h.ride, null)
  assert.ok(on(again(world, 22, 17), 'nest'))
})

test('The bell in the nest is answered from behind the wall', () => {
  const world = road(20, 17)
  assert.match(use(world), /door-bell: Ring/)
  assert.ok(world.thing('door-bell').owed)
  world.run('', seconds(2))
  assert.equal(world.thing('door-bell').owed, null)
})

test('Before the hill is solved the great square brings her round and is ashamed, and that is kept', () => {
  const world = hill(4, 34, 28)
  const { h, run, land } = world
  land.kept.hill = 4
  const great = land.things.find((it) => it.art === 'samehill' && it.w === 80)
  assert.match(use(world), /big: /)
  run('', seconds(60), () => !great.trip)
  assert.ok(on(world, 'round'))
  assert.ok(Math.abs(colOf(h) - 33.5) < 6)
})

// ---- with the handheld

test('With the handheld up there is no fold: she walks out of the hill to the far side', () => {
  const world = hill(1, 103, 28, { gear: ['handheld'] })
  const { h, run } = world
  run('left', 2)
  look(world, seconds(6), 'left')
  assert.ok(colOf(h) < 99, colOf(h) + '')
  assert.ok(on(world, 'unfolded'))
  assert.ok(on(again(world, 60, 21), 'unfolded'))
})

test('Without it the same steps lead round the hill', () => {
  const world = hill(1, 103, 28)
  assert.ok(world.run('left', seconds(3), () => colOf(world.h) > 160))
  assert.equal(on(world, 'unfolded'), false)
})

test('The girl on the long bench: whoever stands on the free place is made room for, and greeted', () => {
  const world = hill(1, 143, 20, { gear: ['handheld'] })
  look(world, seconds(1))
  assert.ok(world.h.old)
  look(world, seconds(3))
  assert.ok(world.thing('bag').moved)
  assert.ok(has(world, 'girl:samehill'))
  assert.ok(has(again(world, 143, 20), 'girl:samehill'))
})

test('Whoever goes by behind the smoke is found from the bench of the crest', () => {
  const world = hill(3, 144, 20)
  world.run('down', seconds(5))
  assert.ok(has(world, 'lantern:samehill'))
})

// ---- the grass

test('A grasshopper falls silent, jumps, and goes round with the hill', () => {
  const world = hill(4, 107, 28)
  const { h, run, thing } = world
  const it = thing('hopper-1')
  assert.ok(Math.abs(it.x - h.x) < 40)
  run('left', 40, () => it.hop)
  assert.ok(it.hop)
  run('', 80)
  assert.equal(it.hop, null)
  h.x = left + 100.2 * size
  h.y = top + 28 * size
  it.x = h.x + 60
  run('', 3)
  run('left', 40, () => colOf(h) > 150)
  assert.ok(Math.abs(it.x - h.x) < 120, 'it is still beside her')
})

test('Every day somebody has moved the other cup', () => {
  const world = road(38, 36)
  assert.match(use(world), /hollow-table: Tap/)
  for (const day of [1, 2, 3, 4, 5, 6]) assert.notEqual(movedTo(day), movedTo(day + 1), 'day ' + day)
})

test('What only stands about answers too: the grooved stone, the woodpile, the boots and the picture', () => {
  const stone = hill(1, 70, 22)
  assert.match(use(stone), /grooved: Touch/)
  stone.run('', seconds(3))
  assert.ok(stone.thing('grooved').rung)
  assert.match(use(stone), /grooved: Touch/, 'and again')
  assert.match(use(hill(1, 219, 25)), /woodpile: Tap/)
  const room = hill(1, 125, 25, { found: ['on:samehill/door'] })
  goInside(room)
  assert.ok(go(room, 133.4, { near: 0.2 }))
  assert.match(use(room), /picture: Knock/)
  // The step between them is so low that she goes on her knees.
  go(room, 132.6)
  room.run('left+down', seconds(6), () => colOf(room.h) < 129)
  room.run('', 60)
  assert.match(use(room), /boots: Knock/)
})
