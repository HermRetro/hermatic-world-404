import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/canopy/index.js'
import { rooms } from '../../src/lands/canopy/rooms/index.js'
import { honeyJar } from '../../src/lands/canopy/parts/honeyjar.js'

// Who lives in the Canopy and what there is to find besides the puzzles, played with keys. Columns and rows of the
// land; a row is a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const second = 120

/** She stands somewhere in the land as somebody left it, at an hour of the day. */
function stand(col, row, { kept = {}, hour = 15, weather = 'clear', visits = null, ...more } = {}) {
  const world = open('canopy', { ...at(col, row), kept, ...more })
  const { h, w, land, run, thing } = world
  w.hour = () => hour
  w.weather = () => weather
  if (visits !== null) w.visits = () => visits
  Object.assign(h, { ...at(col, row), ground: null, vx: 0, vy: 0 })
  run('', 40)
  /** Puts her elsewhere without walking there. */
  const put = (c, r) => {
    Object.assign(h, { ...at(c, r), vx: 0, vy: 0, ground: null, lastFloor: at(c, r).y })
    run('', 40)
  }
  /** Beside a thing, on its own height. */
  const beside = (name, dx = 0) => {
    const it = thing(name)
    Object.assign(h, { x: it.x + dx, y: it.y, vx: 0, vy: 0, ground: null })
    run('', 20)
    return it
  }
  const use = () => run('use', 1)
  /** The same land raised from what a save holds, on another day. */
  const again = (more2 = {}) =>
    stand(col, row, {
      hour,
      weather,
      ...more,
      ...more2,
      kept: JSON.parse(JSON.stringify(land.kept)),
      found: [...w.found],
    })
  return { ...world, put, beside, use, again }
}
const has = (world, name) => world.w.found.has(name) || world.w.found.has('canopy/' + name)
const on = (world, name) => !!world.w.on(world.land, name)
const sit = (world, seconds) => world.run('down', Math.round(seconds * second))
const done = (name) => 'on:canopy/' + name
/** Everything that is said in the next seconds, in one string. */
function hear(world, seconds) {
  const lines = new Set()
  world.run('', Math.round(seconds * second), () => void lines.add(world.w.line?.text ?? ''))
  return [...lines].join('\n')
}
function ask(world, seconds = 11) {
  world.use()
  return hear(world, seconds)
}

// ---- Hob ----

test('Hob says something else to a stranger, to somebody with the queen, and at noon at the inn', () => {
  const first = stand(124, 36)
  assert.match(ask(first), /It's lit/)
  assert.match(ask(first), /on that branch once/)
  assert.match(ask(first), /hate being right/)
  const noon = stand(101, 36, { hour: 12.5, found: ['canopy/hob/met'] })
  assert.ok(Math.abs(noon.thing('hob').x - at(101, 0).x) < 40, 'he is at the inn')
  assert.match(ask(noon), /soup/)
})

test('He calls after whoever takes the queen, and notices when it is still', () => {
  const world = stand(128, 36, { found: ['canopy/hob/met'] })
  world.beside('queen')
  world.use()
  assert.equal(world.w.carried?.what, 'queen')
  world.run('left', 60)
  assert.match(hear(world, 6), /Box goes/)
  const still = stand(124, 36, { found: ['canopy/hob/met'] })
  still.w.set(still.land, 'draught-low', true)
  assert.match(hear(still, 9), /going where she meant to/)
})

test('After the Move he lives at the Eye, gives her honey once, and has it again after a save', () => {
  const world = stand(62, 36, { found: ['canopy/hob/met', done('bees')] })
  assert.ok(Math.abs(world.thing('hob').x - at(62, 0).x) < 30)
  assert.match(hear(world, 8), /Forty thousand/)
  assert.match(ask(world), /From the family/)
  assert.ok(world.thing('family-jar'), 'a jar lies there')
  const later = world.again()
  assert.equal(later.land.things.filter((one) => one.name === 'family-jar').length, 1)
})

test('His letter is read, thanked for, and hangs at the old hive', () => {
  const world = stand(124, 36, { found: ['canopy/hob/met', 'letter:hob'] })
  world.use()
  assert.match(hear(world, 12), /My sister/)
  assert.ok(has(world, 'sent:hob'))
  assert.ok(world.thing('shining-jar'))
  const later = world.again()
  assert.ok(later.thing('shining-jar'), 'the jar is there again')
  assert.match(ask(later), /up to the sun/)
})

// ---- Ash ----

test('Ash is on the boards in the evening, asleep in the loft at night, and at his table by day', () => {
  for (const [hour, col, row] of [
    [18, 181, 36],
    [2, 193, 30],
    [14, 190, 36],
  ]) {
    const { thing } = stand(col, row, { hour })
    const ash = thing('ash')
    assert.ok(Math.hypot(ash.x - at(col, row).x, ash.y - at(col, row).y) < 40, 'at ' + hour)
  }
})

test('His hat goes back on his head and the tape comes out of it', () => {
  const world = stand(190, 36, { found: ['canopy/ash/met', 'item:hat'] })
  world.use()
  assert.match(hear(world, 14), /remembers my head/)
  assert.ok(has(world, 'tape:homeward') && on(world, 'given-hat'))
  assert.match(ask(world), /peg fits/)
  assert.ok(on(world.again(), 'given-hat'))
})

test('Two cups come out in the evening, and after the letter the second one stays', () => {
  const cups = (options) => {
    const world = stand(181, 36, options)
    return ['cup-first', 'cup-second'].map((name) => !!world.w.meets(world.thing(name)))
  }
  assert.deepEqual(cups({ hour: 14 }), [false, false])
  assert.deepEqual(cups({ hour: 18 }), [true, true])
  const world = stand(190, 36, { found: ['canopy/ash/met', 'letter:ash'] })
  world.use()
  assert.match(hear(world, 12), /pours one for me/)
  assert.ok(has(world, 'sent:ash'))
  assert.deepEqual(cups({ hour: 14, found: ['sent:ash'] }), [false, true])
})

test('The cups weigh nothing and Ash does not step on the bough', () => {
  const { thing, run } = stand(181, 36, { hour: 18 })
  run('', 5 * second)
  assert.equal(thing('bench').sunk < 0.2, true)
})

// ---- what is called across the Street ----

test('They call to each other, once in a visit, and nobody calls while Hob has his soup', () => {
  const world = stand(121, 36, { found: ['canopy/hob/met'] })
  assert.match(hear(world, 14), /Is my shirt dry/)
  assert.doesNotMatch(hear(world, 40), /Is my shirt dry/)
  const noon = stand(121, 36, { hour: 12.5, found: ['canopy/hob/met'] })
  assert.doesNotMatch(hear(noon, 14), /shirt/)
  const home = stand(90, 36, { found: [done('homes')] })
  assert.match(hear(home, 40), /spoons|place/)
})

// ---- the old page ----

test('On wash day nobody is seen without the handheld, and the girl on the sill waves', () => {
  const world = stand(39, 36, { gear: ['handheld'] })
  assert.ok(!world.w.here(world.thing('then-pell'), false))
  assert.ok(world.w.here(world.thing('then-pell'), true))
  assert.ok(world.thing('girl:canopy'))
})

// ---- loose squares ----

test('The knothole runs after whoever sits down in the Street, and the shutter knocks back', () => {
  const world = stand(153, 36)
  sit(world, 9)
  assert.ok(has(world, 'square:canopy-1'))
  const mended = stand(135, 24, { found: ['square:canopy-1', 'home:canopy-1'] })
  mended.beside('shutter')
  mended.use()
  assert.ok(mended.w.time - mended.thing('shutter').at < 1)
})

test('A square of honeycomb lies among the cones, and at home the hive is a lamp once the bees are out', () => {
  const world = stand(21, 78)
  sit(world, 9)
  assert.ok(has(world, 'square:canopy-2'))
  const lamp = (found) => {
    const { thing, run } = stand(126, 36, { found: ['square:canopy-2', 'home:canopy-2', ...found] })
    run('', 10)
    return thing('hive-lamp').lit
  }
  assert.equal(lamp([]), false)
  assert.equal(lamp([done('bees')]), true)
})

test('The jay lets go of the square of earth for something that shines', () => {
  const world = stand(41, 15)
  sit(world, 7)
  assert.ok(!has(world, 'square:canopy-3'), 'not without')
  const jar = world.w.add(world.land, {
    ...honeyJar(),
    x: world.h.x + 8,
    y: world.h.y - 4,
  })
  assert.ok(jar)
  world.run('', 5 * second)
  assert.equal(world.thing('jay').has, jar, 'the jay has the jar')
  sit(world, 9)
  assert.ok(has(world, 'square:canopy-3'))
})

test('Behind the folded door a square waits until both pigeons are out', () => {
  const world = stand(111, 65)
  sit(world, 6)
  assert.ok(!has(world, 'square:canopy-4'))
  world.w.remove(world.thing('pair'))
  world.w.set(world.land, 'pair-out', true)
  sit(world, 9)
  assert.ok(has(world, 'square:canopy-4'))
})

test('The leaf in the window before the chair gets sharper on every visit', () => {
  const first = stand(18, 53, { found: ['home:thumbnail-2'] })
  assert.ok(first.land.kept.leaf > 0)
  assert.equal(first.again().land.kept.leaf, first.land.kept.leaf, 'it remembers since when')
})

// ---- secrets ----

test('The loft is found by standing in it, and with its square home the ring takes the lens', () => {
  const world = stand(30, 7, { hour: 18 })
  assert.ok(has(world, 'loft'))
  const ring = world.thing('dusk-ring')
  assert.ok(!world.w.meets(ring))
  const lit = stand(31, 7, { hour: 18, found: ['home:burrows-3', 'item:lens'] })
  lit.beside('dusk-ring')
  lit.use()
  lit.run('', 2 * second)
  assert.ok(on(lit, 'beam'), 'the beam goes out')
  assert.ok(has(lit, 'answer'), 'and is answered')
  const later = lit.again()
  later.run('', 3 * second)
  assert.ok(later.thing('night-flower').open > 0.9)
})

test('A lullaby on the meadow, and she lets her wing down for good', () => {
  const world = stand(84, 11)
  world.w.call('tune:ember', world.h.x, world.h.y, world.h)
  world.run('', 4 * second)
  assert.ok(!on(world, 'wing'))
  world.w.call('tune:lullaby', world.h.x, world.h.y, world.h)
  world.run('', 4 * second)
  assert.ok(on(world, 'wing'))
  const later = world.again()
  assert.ok(on(later, 'wing'))
  later.put(86, 16)
  assert.ok(has(later, 'wing-room'))
})

test('The horn flower opens to the tune of the pines, and from it she gets to the honey on the pole', () => {
  const world = stand(107, 12)
  assert.ok(!world.w.meets(world.thing('flower-drum')))
  world.w.call('tune:evergreen', world.h.x, world.h.y, world.h, 260)
  world.run('', 11 * second)
  assert.ok(on(world, 'flower'))
  assert.ok(world.thing('crow-jar'))
  const drum = world.thing('flower-drum')
  Object.assign(world.h, { x: drum.x - 8, y: drum.y - 40, vy: 0, vx: 0, ground: null })
  world.run('', second, () => world.h.vy < -300)
  world.run('right', 2 * second, () => world.h.x > at(114, 0).x)
  world.run('', 3 * second, () => world.h.ground)
  assert.ok(
    world.h.ground && world.h.y < at(0, 9).y,
    'she lands in the nest: ' + [(world.h.x - def.at[0]) / 16, (world.h.y - def.at[1]) / 16],
  )
  world.run('', 30)
  assert.ok(has(world, 'crow'))
  assert.ok(world.again().thing('crow-jar'))
  // It is a look-out and no way round the round.
  world.run('left', 18)
  world.run('right', 14)
  world.run('right+jump', 5 * second, () => world.h.ground && world.h.x > at(118, 0).x)
  assert.ok(world.h.x < at(125, 0).x && world.h.y > at(0, 9).y)
})

test('Until the flower is open the nest keeps nothing of what lands in it', () => {
  const world = stand(100, 12)
  const [loaf, nest] = [world.thing('loaf'), world.thing('crows-nest')]
  Object.assign(loaf, { x: nest.x, y: nest.y - 20, vx: 0, vy: 0, under: null })
  world.run('', 4 * second)
  assert.ok(loaf.under !== nest && loaf.y > nest.y + 32)
})

test('The tune of the ruins wakes the moths, and they stay at the crack', () => {
  const world = stand(53, 45)
  world.w.call('tune:ember', world.h.x, world.h.y, world.h, 260)
  world.run('', 2 * second)
  assert.ok(on(world, 'moths') && has(world, 'moths'))
  assert.ok(on(world.again(), 'moths'))
})

test('The ninth finch on the rail is a peg, and behind it hang the shirts', () => {
  const world = stand(92, 25)
  world.beside('scarf')
  world.use()
  assert.ok(has(world, 'scarf'))
  world.run('', 2 * second)
  assert.equal(world.thing('scarf').open, 1)
  assert.equal(world.again().thing('scarf').open, 1)
})

test('An anvil in the needles rings, and a chair rolls out', () => {
  const world = stand(24, 71)
  const anvil = world.thing('pile-anvil')
  Object.assign(anvil, { x: at(25, 0).x, y: at(0, 69).y, vx: 0, vy: 0, under: null })
  world.run('', 3 * second)
  assert.ok(has(world, 'cone'))
  assert.equal(world.again().thing('cone').out, 1)
})

test('What she leaves lying is kept for later, once she is somewhere else', () => {
  const world = stand(62, 36, { found: ['canopy/hob/met', done('bees')] })
  hear(world, 8)
  ask(world)
  world.run('', second)
  world.put(180, 36)
  world.run('', 3 * second)
  const jar = world.thing('family-jar')
  assert.ok(Math.abs(jar.y - at(0, 68).y) < 4 && Math.abs(jar.x - at(114.5, 0).x) < 40, 'on the shelf')
})

test('The odd thing, the four pages and the notes lie where she can take them', () => {
  for (const [name, col, row] of [
    ['odd:canopy', 110, 65],
    ['page:crayon-2', 26, 7],
    ['page:nell-4', 145, 36],
    ['page:kit-4', 98, 43],
  ]) {
    const world = stand(col, row)
    world.beside(name)
    world.use()
    world.run('', 20)
    assert.ok(has(world, name), name)
  }
})

// ---- animals ----

test('A mole looks at the view, and the museum hears of it', () => {
  const world = stand(95, 13)
  world.beside('molehill')
  world.use()
  assert.ok(on(world, 'mole'))
  assert.ok(on(world.again(), 'mole'))
})

test('The dormouse rolls into the sun and back as the bough goes up and down', () => {
  const world = stand(151, 57)
  world.run('', 4 * second)
  const down = world.thing('dormouse').x
  world.w.remove(world.thing('weight'))
  world.run('', 12 * second)
  assert.ok(world.thing('dormouse').x < down - 40)
})

test('The woodpecker knocks as often as somebody has knocked', () => {
  const world = stand(147, 26)
  const bird = world.thing('woodpecker')
  for (let n = 0; n < 3; n++) {
    world.w.call('knock', world.h.x, world.h.y, world.h, 260)
    world.run('', 30)
  }
  let knocks = 0
  let last = bird.hit
  world.run('', 2 * second, () => {
    if (bird.hit !== last) knocks++
    last = bird.hit
    return false
  })
  assert.equal(knocks, 3)
})

test('Somebody under the Curtain is somebody else on the next visit', () => {
  const stages = [1, 2, 3].map((visits) => stand(24, 37, { visits }).thing('somebody-else').stage)
  assert.deepEqual(stages, [0, 1, 2])
})

test('Whoever falls into the needles comes out with a cone on her head', () => {
  const world = stand(30, 60)
  world.run('', 2 * second)
  assert.ok(world.w.time - world.thing('dive').dived < 4)
})

test('The owl looks at the crack until the moths are awake', () => {
  const world = stand(50, 27)
  const owl = world.thing('owl')
  assert.equal(owl.knows[0].until, 'moths')
  sit(world, 4)
  assert.ok(owl.y < at(0, 28).y, 'it sits on its shelf')
})

test('No room is without small things that answer', () => {
  const { land } = stand(100, 35)
  const many = {}
  for (const { at: room } of rooms) many[room.join()] = 0
  for (const it of land.things) {
    if (!it.art || !it.word || it.era || it.when) continue
    const room = Math.floor((it.x - def.at[0]) / 640) + ',' + Math.floor((it.y - 1 - def.at[1]) / 320)
    many[room]++
  }
  // Animals, people, bells and papers come on top of them.
  assert.deepEqual(
    Object.entries(many).filter(([, count]) => count < 2),
    [],
  )
})

test('A small thing answers when she touches it and is what it was before', () => {
  for (const [id, sound] of [
    ['cone-chime', 'wood'],
    ['tree-heart', 'thud-above'],
    ['tin-finch', 'tick'],
    ['sigh-1', 'great-breath'],
  ]) {
    const world = stand(100, 35)
    const heard = []
    const it = world.thing(id)
    Object.assign(world.h, { x: it.x, y: it.y })
    world.run('', 4)
    const { noise } = world.w
    world.w.noise = (name, ...more) => (heard.push(name), noise.call(world.w, name, ...more))
    world.run('', second)
    assert.ok(!heard.includes(sound), id + ' is silent until then')
    world.use()
    world.run('', 4 * second)
    assert.ok(heard.filter((name) => name === sound).length > 2, id + ': ' + heard)
  }
})
