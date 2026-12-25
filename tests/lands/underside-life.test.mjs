import assert from 'node:assert/strict'
import test from 'node:test'
import underside from '../../src/lands/underside/index.js'
import { behind } from '../../src/lands/underside/behind.js'
import { open } from '../helpers/land.mjs'
import { faults } from '../../tools/lands/whole.mjs'
import { load } from '../../tools/lands/read.mjs'
import { hand } from '../../src/lands/kit/parts/loads/load.js'

const [left, top] = underside.at
const x = (col) => left + 16 * col + 8
const y = (row) => top + 16 * row

/** Her in the middle of a column with her feet at the upper edge of a row; `turned` she hangs from there. */
function at(c, r, { turned = false, ...more } = {}) {
  const game = open('underside', { x: x(c), y: y(r), ...more })
  Object.assign(game.h, { x: x(c), y: y(r), vx: 0, vy: 0, ground: null, turned, lastFloor: y(r) })
  game.run('', 24)
  return game
}
/** The name of what E would do something with, and the word for it. */
const near = ({ w, h }) => {
  const target = w.target(h)
  return target ? target.it.name + ': ' + target.label : ''
}

// ---- what there is to find

test('Everything this land has promised is there', async () => {
  assert.deepEqual(faults([await load('underside')]), [])
})

test("Kit's bill lies in the cave over the trough, and is hers for good", () => {
  const game = at(7, 24)
  assert.match(near(game), /^page:kit-6/)
  game.run('use')
  assert.ok(game.run('', 600, () => game.w.found.has('page:kit-6')))
})

test('The girl hangs under the boards of the old page, waves, and has gone the next time', () => {
  const game = at(44, 50, { gear: ['handheld'] })
  const girl = game.thing('girl:underside')
  assert.equal(girl.era, 'then')
  // Without the handheld there is only water here.
  assert.ok(!game.w.here(girl, false))
  // On the boards over her, which are only there on the old page.
  const { h, w } = game
  Object.assign(h, { x: x(44), y: y(50), vx: 0, vy: 0, old: true })
  w.gear.tools.handheld.sees = () => true
  game.run('', 1)
  for (let n = 0; n < 200; n++) girl.kind.step(girl, w, 1 / 120)
  // Its clock is that of the world, so the world has to go on as well.
  for (let n = 0; n < 240 && !w.kept(girl); n++) {
    game.run('', 1)
    girl.kind.step(girl, w, 1 / 120)
  }
  assert.ok(w.kept(girl))
  const shoes = game.thing('jetty-shoes')
  game.run('', 2)
  assert.ok(!shoes.there)
  const later = at(44, 50, {
    gear: ['handheld'],
    found: ['girl:underside'],
    kept: { waved: 1 },
  })
  later.w.recount({ underside: 1 })
  later.w.arrive('elsewhere')
  later.w.elapse(400)
  later.w.arrive('underside')
  later.run('', 2)
  assert.ok(later.thing('jetty-shoes').there)
})

test('The lantern of the far shore stands behind the reef and points at the cliff', () => {
  const lanterns = behind.actors.filter((one) => one.id === 'lantern:underside')
  assert.equal(lanterns.length, 1)
  const [{ from, hint }] = lanterns
  assert.ok(Math.abs(from.x - x(69)) < 9 && Math.abs(from.y - y(52)) < 17)
  assert.ok(hint.x > from.x)
})

// ---- secrets

test('Two chairs: whoever sits on the upper one sees two lamps, and they stay two', () => {
  const below = at(69, 5)
  assert.equal(near(below), 'chair-below: Sit')
  below.run('use')
  below.run('', 300)
  assert.equal(below.thing('chairs-lamp').parted, 0)
  below.run('right', 2)
  assert.ok(!below.h.hold)

  const above = at(69, 1, { turned: true })
  assert.equal(near(above), 'chair-above: Sit')
  above.run('use')
  above.run('', 300)
  assert.equal(above.thing('chairs-lamp').parted, 1)
  above.run('jump', 4)
  assert.ok(!above.h.hold)
  assert.ok(above.h.turned)
  const later = at(69, 5, { found: [...above.w.found] })
  assert.equal(later.thing('chairs-lamp').parted, 1)
})

test('The swimmer needs a key; wound up she takes the ducks through, and they stay together', () => {
  const without = at(34, 5)
  without.run('use')
  without.run('', 60)
  assert.ok(!without.thing('tin-swimmer').swims)

  const game = at(35.2, 5, { found: ['item:key'] })
  assert.match(near(game), /^swimmer-key: Wind/)
  game.run('use')
  game.run('', 140)
  const doll = game.thing('tin-swimmer')
  assert.ok(doll.swims)
  assert.ok(
    game.run('', 1200, () => doll.turned),
    'she goes through the pond',
  )
  assert.ok(game.w.on(game.land, 'swimmer'))
  const ducks = game.land.things.find((it) => it.skins && it.met !== undefined)
  game.run('', 30)
  assert.ok(ducks.met)
  // The spring runs down, and she lies where she lay.
  assert.ok(game.run('', 9000, () => !doll.swims))
  assert.equal(doll.x, doll.homeX)
  const later = at(34, 5, { found: [...game.w.found] })
  assert.ok(later.land.things.find((it) => it.skins && it.met !== undefined).met)
})

test('She gets up from the upper bench onto the ceiling of the bath house', () => {
  const game = at(142, 6, { turned: true })
  assert.equal(near(game), 'bath-bench-over: Sit')
  game.run('use')
  game.run('', 24)
  assert.ok(game.h.hold?.on === game.thing('bath-bench-over'))
  assert.equal(game.h.y, y(6) + 9)
  game.run('left')
  assert.equal(game.h.y, y(6))
  assert.ok(game.h.turned && game.h.ground)
  assert.ok(game.run('left', 90, () => game.h.x < x(138)))
  assert.ok(game.h.turned)
})

test('On her knees she gets through the low place behind the ground, both ways', () => {
  const game = at(55, 5)
  assert.ok(
    game.run('right+down', 600, () => game.h.x > x(66)),
    'stopped at ' + (game.h.x - left) / 16,
  )
  game.run('', 60)
  assert.ok(
    game.run('left+down', 600, () => game.h.x < x(56)),
    'stopped at ' + (game.h.x - left) / 16,
  )
})

test('Ren gets his mug back, and it is not in the pond any more', () => {
  const game = at(51, 5)
  const { h, w } = game
  const mug = game.thing('mug')
  assert.ok(
    game.run('down', 400, () => near(game).startsWith('mug')),
    'she dives down to it',
  )
  game.run('')
  game.run('use')
  assert.ok(w.carried === mug)
  Object.assign(h, { x: x(29), y: y(14), vx: 0, vy: 0, turned: false, swimming: false })
  game.run('', 40)
  assert.match(near(game), /^mug-shelf: Put down/)
  game.run('use')
  assert.ok(w.on(game.land, 'mug') && !w.carried)
  const later = at(29, 14, { found: [...w.found] })
  assert.ok(later.thing('mug') === undefined)
})

test('The hair dryer runs over a cable between its two sockets, and a bucket goes before it', () => {
  const dry = at(152, 14, { gear: ['cable'] })
  const [live, plug] = ['dryer-live', 'dryer-plug'].map(dry.thing)
  assert.ok(Math.hypot(live.x - plug.x, live.y - plug.y) <= 144)
  const { w, land } = dry
  assert.ok(!w.on(land, 'dryer'))
  const bucket = land.things.find((it) => it.name === 'bucket-floor')
  w.set(land, 'dryer', true)
  Object.assign(bucket, { x: x(154), y: y(14), vx: 0, vy: 0, wet: null })
  dry.thing('dryer-plug').kind = { ...plug.kind, step() {} }
  const from = bucket.x
  dry.run('', 240)
  assert.ok(bucket.x < from - 16, 'moved by ' + (bucket.x - from))
})

test('The cabin answers three knocks, and its whistle hangs on the old page', () => {
  const game = at(155, 47)
  assert.equal(near(game), 'cabin-knock: Knock')
  const calls = []
  const call = game.w.call
  game.w.call = (name, ...more) => (calls.push(name), call(name, ...more))
  for (let n = 0; n < 3; n++) {
    game.run('use')
    game.run('', 130)
  }
  assert.deepEqual(
    calls.filter((name) => ['knock', 'hum', 'cough'].includes(name)),
    ['knock', 'knock', 'knock', 'hum', 'knock', 'cough'],
  )
  const whistle = game.thing('whistle')
  assert.equal(whistle.era, 'then')
  whistle.kind.use(whistle, game.w, game.h)
  for (let n = 0; n < 600; n++) {
    game.run('', 1)
    whistle.kind.step(whistle, game.w, 1 / 120)
  }
  assert.ok(game.w.kept(whistle))
})

test('Raised, the moon leaves another one in the water for whoever sits on the pier', () => {
  const low = at(90, 45)
  low.run('down', 500)
  assert.ok(!low.w.kept(low.thing('two-moons')))
  const game = at(90, 45, { kept: { stones: 3 } })
  assert.equal(game.land.state.hoist, 1)
  game.run('down', 900)
  const moons = game.thing('two-moons')
  assert.ok(game.w.kept(moons))
  assert.ok(moons.shown > 0.9)
})

// ---- who lives here

test('The crabs go up through the shower and come down on the gallery', () => {
  const game = at(144, 35)
  const crab = game.thing('crabs-0')
  const seen = new Set()
  game.run('', 9000, () => {
    if (crab.turned) seen.add('up')
    if (!crab.turned && crab.y === y(23)) seen.add('gallery')
    return seen.size === 2
  })
  assert.deepEqual([...seen], ['up', 'gallery'])
})

test('A crab that stops beside her leaves E to the iron over her head', () => {
  const game = at(142, 23)
  const [iron, crab] = [game.thing('iron'), game.thing('crabs-0')]
  hand(game.w, iron, x(142), y(18) + 12 + 16)
  iron.turned = true
  Object.assign(crab, { x: game.h.x, y: y(23), turned: false, step: () => {} })
  assert.match(near(game), /^iron: /)
})

test('With the shower off nobody of the crabs goes in', () => {
  const game = at(144, 35)
  game.w.set(game.land, 'shower-off', true)
  const crabs = [0, 1, 2, 3].map((n) => game.thing('crabs-' + n))
  // Who has gone in already gets to the ceiling, and nobody else does.
  const above = crabs.filter((crab) => crab.turned)
  game.run('', 7000)
  for (const crab of crabs) assert.ok(!crab.turned || above.includes(crab))
})

test('The cat walks up the wall at one pace, sleeps on both clocks, and only looks when splashed', () => {
  const game = at(140, 15)
  const cat = game.thing('cat')
  const start = [cat.x, cat.y]
  assert.ok(game.run('', 12000, () => cat.side))
  assert.ok(
    game.run('', 12000, () => cat.turned && cat.rest > 0),
    'on the other clock',
  )
  assert.notDeepEqual([cat.x, cat.y], start)
  const { turned } = cat
  cat.kind.splashed(cat, game.w)
  game.run('', 120)
  assert.equal(cat.turned, turned)
})

test('Fish of the air go along with whoever falls through them', () => {
  const game = at(46, 24)
  const shoal = game.thing('skyfish-46')
  assert.ok(game.run('', 200, () => Math.abs(shoal.cy - game.h.y) < 60 && game.h.vy > 100))
})

test('Small birds fly up from her and are back a little later', () => {
  const game = at(143, 38, { turned: true })
  const birds = game.thing('perchers-143')
  game.w.call('bell', birds.x, birds.y, game.h, 200)
  game.run('', 5)
  assert.ok(birds.flown < 1)
  game.run('', 900)
  assert.ok(birds.flown > 5)
})

// ---- things to touch

// Where she stands for each of them: column, row, and whether she hangs there.
const touches = {
  'The Plughole': [
    ['towel-rail', 23, 9, true],
    ['plughole-bench', 6, 11, true],
    ['pine-11', 11, 11, true],
    ['kettle', 30, 14],
    ['plant', 32, 14],
  ],
  'The Hanging Wood': [
    ['cave-stones', 61, 5],
    ['pebbles', 75, 5],
    ['chair-below', 69, 5],
    ['pine-58.5', 59, 13, true],
  ],
  'The Falls': [
    ['robe', 106, 14],
    ['shoes', 104, 14],
    ['watering-can', 111, 4],
  ],
  'The Bath House': [
    ['basin', 124, 15],
    ['cabin-door', 136, 15],
    ['bath-bench', 142, 15],
    ['basin-over', 124, 5, true],
    ['towels', 153, 6, true],
  ],
  'The Swing': [
    ['shells-heard', 11, 24],
    ['cushion', 5, 24],
  ],
  'The Open Sky': [
    ['windmill', 49.6, 34],
    ['lamp-post', 53, 34],
    ['sky-mug', 54.4, 34],
  ],
  'The Showers': [
    ['tub', 122, 34],
    ['back-brush', 125, 34],
    ['pipe-foot', 132, 34],
    ['soap', 136, 34],
  ],
  'The Isle': [
    ['logs', 11, 43],
    ['paper-boat', 20, 43],
  ],
  'The Reef': [
    ['anemones', 67, 52],
    ['starfish', 72, 52],
    ['shell-house', 64, 51],
  ],
  'The Pier': [
    ['bowls', 88, 45],
    ['pier-bell', 90.4, 45],
    ['rod', 92.6, 45],
  ],
  'The Beach': [
    ['deckchair-seat', 152, 47],
    ['castle', 148, 48],
    ['cabin-knock', 155, 47],
    ['beach-ball', 134, 38, true],
  ],
}
for (const [room, list] of Object.entries(touches))
  test(room + ': what looks as if it would answer, answers', () => {
    for (const [name, c, r, turned = false] of list) {
      const game = at(c, r, { turned })
      const it = game.thing(name)
      assert.ok(it, name)
      assert.equal(near(game).split(':')[0], name, 'at ' + c + ',' + r)
      game.run('use')
      game.run('', 30)
      assert.ok(it.times > 0 || it.run != null || game.h.hold?.on === it, name + ' does something')
    }
  })

test('The lost things of the lake answer whoever swims up to them', () => {
  for (const [name, c, r] of [
    ['bell', 97, 28],
    ['bicycle', 101, 28],
    ['piano', 106, 28],
    ['bath', 112, 28],
    ['boots', 98, 31],
    ['anchor', 105, 31],
    ['cage', 108, 31],
  ]) {
    const game = at(c, r)
    assert.equal(near(game).split(':')[0], 'lost-' + name + '-heard')
    game.run('use')
    assert.equal(game.thing('lost-' + name + '-heard').times, 1)
  }
})

test('Her castle has at most nine towers, and keeps them', () => {
  const game = at(148, 48)
  for (let n = 0; n < 12; n++) {
    game.run('use')
    game.run('', 80)
  }
  assert.equal(game.land.kept.towers, 9)
  const later = at(148, 48, { kept: { towers: 4 } })
  assert.equal(later.land.kept.towers, 4)
})
