import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { advance, newGame } from '../../src/game/index.js'
import { fixture, places } from '../../src/interiors/places.js'
import { sights, sightsOf } from '../../src/interiors/visit.js'
import { allOpen } from '../../src/lands/road/blocks/began.js'
import { wake } from '../../src/lands/index.js'
import { cells } from '../../src/lands/road/picture.js'
import { squares } from '../../src/lands/squares/list.js'
import { floorAt } from '../../src/trails/atlas.js'

const great = [
  'overflow',
  'thumbnail',
  'seam',
  'still',
  'unfinished',
  'underside',
  'samehill',
  'deadair',
]
const small = ['burrows-4', 'canopy-4', 'marsh-4', 'waterworks-4', 'harbour-4', 'overflow-6']
const others = ['undercroft-4', 'mines-4', 'clockwork-4', 'sleeper-4', 'edge-4']

const home = (land) => 'on:road/home-' + land
const standing = (x, found = [], y = floorAt(x)) =>
  open('road', { x, y: y - 4, found: [...allOpen, ...found] })
const named = (game, id) => game.land.things.some((it) => it.name === id && !it.gone)

for (const id of great)
  test('The landmark of ' + id + ' is mended for good once its piece is home', () => {
    const marks = ({ land }) =>
      land.things.filter((it) => ['mended-' + id, 'birds-' + id].includes(it.name))
    // What came with it, by its name, or by where it stands.
    const more = ({ land }) =>
      land.things.filter((it) => !it.gone).map((it) => it.name.replace(/\/n\d+$/, ''))
    const far = standing(300)
    // The moon hangs over the whole road. What it changes on the ground is seen at the old sundial.
    const mark = id === 'deadair' ? 'moondial' : 'mended-' + id
    const { x } = far.land.things.find((it) => it.name === mark || it.name === 'after-' + id)
    const game = standing(x)
    game.run('', 10)
    const before = more(game)
    if (id !== 'deadair') assert.ok(marks(game).length)
    assert.ok(marks(game).every(({ at }) => at === null))
    game.w.set(game.land, 'home-' + id, true, true)
    game.run('', 60)
    assert.ok(marks(game).every(({ at }) => at > 0))
    const later = standing(x, [home(id)])
    later.run('', 60)
    assert.ok(marks(later).every(({ at }) => at === -Infinity))
    const added = more(game).filter((name) => !before.includes(name))
    assert.deepEqual(
      added.filter((name) => !more(later).includes(name)),
      [],
    )
  })

test('Every small hole of the road has its square, its place and what it mends', () => {
  const { land } = standing(300)
  for (const art of [...small, ...others]) {
    const [where, x] = squares[art].home
    const hole = land.things.find((it) => it.art === art && Math.abs(it.x - x) < 2)
    assert.equal(where, 'road', art)
    assert.ok(hole, art)
  }
})

/** Rides that are only there once a landmark is whole: where she gets on, and near which spot she gets off. */
const ways = [
  ['seam', 'leaf', 3052, 3600, ''],
  ['still', 'raft', 8195, 8195, 'Star Rail'],
  ['overflow', 'lakeboat', 300, 476, 'Sunken Wharf'],
]
for (const [land, id, x, to, trail] of ways)
  test('Once the piece from ' + land + ' is home, ' + id + ' takes her there', () => {
    const before = standing(x)
    before.run('', 10)
    assert.equal(named(before, id), false)
    const game = standing(x, [home(land)])
    const { h, run, g } = game
    run('', 20)
    const start = h.y
    run('use', 2)
    assert.ok(
      run('', 1200, () => !!h.ride),
      'she sits in it',
    )
    run('use', 2)
    assert.ok(
      run(
        'right',
        4000,
        () => !h.ride && Math.abs(h.x - to) < 60 && (trail ? Math.abs(h.y - start) > 200 : true),
      ),
    )
    run('', 60)
    assert.equal(g.trail, trail)
    assert.ok(h.ground)
  })

test('The sequoia lets her into its round door, past the room of its years', () => {
  const x = -1947
  const { h, run, g, thing } = standing(x, [home('samehill'), 'road/sequoia'])
  run('', 20)
  assert.ok(thing('root-slide'))
  run('use', 2)
  assert.ok(
    run('', 2400, () => !h.ride && g.trail === 'Root Hollow'),
    'she comes out below',
  )
  run('', 30)
  const room = thing('yearroom')
  const inside = standing(room.x, [home('samehill'), 'road/sequoia'], room.y)
  inside.run('', 20)
  inside.run('use', 2)
  assert.ok(inside.w.found.has('road/yearroom'))
})

test('The canvas over the lake can be pulled away, and stays so', () => {
  const { run, w, thing } = standing(312)
  run('', 20)
  assert.equal(thing('canvas').off, null)
  run('use', 2)
  assert.ok(thing('canvas').off > 0)
  run('', 240)
  assert.ok(w.kept(thing('canvas')))
  const again = standing(312, [...w.found])
  assert.equal(again.thing('canvas').off, Infinity)
})

test('The telescope reaches seven landmarks more once its dome is mended', () => {
  assert.equal(sightsOf(standing(300).g).length, sights.length)
  const { g } = standing(300, [home('unfinished')])
  assert.equal(sightsOf(g).length, sights.length + 7)
})

// ---- the cabin

const cabin = places.find((place) => place.id === 'cabin')
function indoors(found, floor = 0, x = 236) {
  const g = newGame()
  g.started = true
  wake(g, { found })
  const deck = cabin.floors[floor]
  g.discoveries.add('bookcase')
  g.room = {
    place: cabin,
    outside: cabin.doors[0].outside,
    altitude: 239,
    floor: deck,
    scope: null,
    slope: 0,
  }
  Object.assign(g.hero, { x, y: deck.y, lastFloor: deck.y, ground: deck, vx: 0, vy: 0 })
  const press = (keys = {}) =>
    advance(g, { left: false, right: false, up: false, down: false, jump: false, ...keys })
  return { g, press }
}

test('The picture in the cabin paints what has come home since she last looked', () => {
  const { g, press } = indoors(['home:road-1', 'home:mines-2'])
  assert.equal(fixture(g).look, 'picture')
  assert.equal(press({ use: true }), 'scope')
  assert.deepEqual(
    g.room.scope.fresh.map((i) => cells[i]),
    ['road-1', 'mines-2'],
  )
  let heard = 0
  for (let i = 0; i < 240; i++) if (press() === 'gather') heard++
  assert.equal(heard, 2)
  assert.equal(press({ right: true }), undefined)
  assert.equal(g.room.scope.x, 0)
  assert.equal(press({ use: true }), 'back')
  g.wild.found.add('home:seam-1')
  press({ use: true })
  assert.deepEqual(
    g.room.scope.fresh.map((i) => cells[i]),
    ['seam-1'],
  )
})

test('The corner of its frame goes where it belongs when she has it with her', () => {
  const without = indoors([])
  without.press({ use: true })
  assert.equal(without.g.wild.found.has('home:blank-2'), false)
  const { g, press } = indoors(['with:blank-2', 'square:blank-2'])
  press({ use: true })
  assert.equal(g.wild.found.has('home:blank-2'), true)
  assert.equal(g.wild.found.has('with:blank-2'), false)
})

test('The board of cork hangs in the cellar', () => {
  const { g, press } = indoors(['sent:ash', 'page:nell-1'], 2, 327)
  assert.equal(fixture(g).look, 'board')
  assert.equal(press({ use: true }), 'scope')
  assert.equal(press({ use: true }), 'back')
})
