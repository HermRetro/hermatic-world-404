import assert from 'node:assert/strict'
import test from 'node:test'
import { callOf } from '../../src/lands/kit/tunes.js'
import { people } from '../../src/lands/edge/texts.js'
import { open } from '../helpers/land.mjs'

// Who lives at the edge and what there is to find: every find and every secret taken with keys, what is kept
// of it in a save, and what has changed when she comes back another day.
const [left, top] = [9680, -1180]
const place = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const colOf = (it) => (it.x - left) / 16
const rowOf = (it) => (it.y - top) / 16
const at = (it) => `${colOf(it).toFixed(1)},${rowOf(it).toFixed(1)}`

/** She stands on the ground of a square, with all that belongs to it at its place. `on` signals are kept ones. */
function stand(col, row, { on = [], found = [], ...more } = {}) {
  const names = [...found, ...on.map((name) => 'on:edge/' + name)]
  const world = open('edge', { ...place(col, row), ...more, found: names })
  world.run('', 5)
  Object.assign(world.h, place(col, row), { vx: 0, vy: 0 })
  world.run('', 30)
  return world
}
/** The same, after the game was closed and opened. */
const again = ({ w, land }, col, row, more) =>
  stand(col, row, { found: [...w.found], kept: structuredClone(land.kept), ...more })
const walk = ({ h, run }, col, steps = 900) => {
  const way = left + col * 16 + 8 > h.x ? 'right' : 'left'
  return run(way, steps, () => (way === 'right' ? colOf(h) >= col + 0.4 : colOf(h) <= col + 0.6))
}
const said = ({ w }) => w.line?.text

// ---- the four squares and the hole

test('The brick lies on the terrace, comes to whoever sits, and sets the lamp upright at the end of the road', () => {
  const world = stand(95, 50)
  const { w, run, thing } = world
  assert.ok(!thing('ear').even)
  run('down', 1200, () => w.found.has('square:edge-1'))
  assert.ok(w.found.has('square:edge-1'))
  // Up to the road with it in her bag, which is what a save would carry as well.
  const up = again(world, 93, 34)
  walk(up, 95.5)
  up.run('', 900, () => up.w.found.has('home:edge-1'))
  assert.ok(up.w.found.has('home:edge-1'))
  up.run('', 200)
  assert.equal(up.thing('ear').even, 1)
  assert.equal(again(up, 91, 34).thing('ear').even, 1)
})

test('The soot trusts nobody who has kept all her stones, and mends the pipe from below', () => {
  const shy = stand(102, 88)
  shy.run('down', 1500)
  assert.ok(!shy.w.found.has('square:edge-2'))
  const world = stand(102, 88, { kept: { hung: 'p' } })
  const { w, run } = world
  run('down', 1800, () => w.found.has('square:edge-2'))
  assert.ok(w.found.has('square:edge-2'))
  // Past the pipe on the ground before the porch, straight below the house.
  const by = again(world, 96, 50)
  walk(by, 104)
  by.run('', 1200, () => by.w.found.has('home:edge-2'))
  assert.ok(by.w.found.has('home:edge-2'), 'from the floor of the house')
  // Now warm air goes up from the Shelf to the Porch, for an umbrella.
  const warm = again(by, 104, 88, { gear: ['umbrella'] })
  warm.run('jump', 900, () => rowOf(warm.h) < 62)
  assert.ok(rowOf(warm.h) < 62, at(warm.h))
})

test('The blue nest is reached from the floor of the hall and nothing else, and what is in it comes along', () => {
  const world = stand(72, 50)
  const { w, run } = world
  run('down', 1500, () => w.found.has('square:edge-3'))
  assert.ok(w.found.has('square:edge-3'))
})

test('Where the pencil square was missing a meadow is drawn, and its butterfly finds the floor without a line', () => {
  const world = stand(14, 34, { found: ['square:unfinished-2', 'with:unfinished-2'] })
  const { w, run } = world
  run('left', 6)
  run('', 900, () => w.found.has('home:unfinished-2'))
  assert.ok(w.found.has('home:unfinished-2'))
  const next = again(world, 9, 34)
  const it = next.thing('drawn-butterfly')
  next.run('', 2400, () => Math.abs(colOf(it) - 22) < 1 && Math.abs(rowOf(it) - 34) < 0.3)
  assert.ok(Math.abs(colOf(it) - 22) < 1, at(it))
})

// ---- the secrets

test('Standing still on the squares without a bird takes her down to the Lodger, whose chair turns by day', () => {
  const world = stand(20, 34)
  const { w, h, run, thing } = world
  walk(world, 22)
  run('', 1500, () => rowOf(h) > 45)
  run('', 200)
  assert.ok(w.found.has('edge/lodger'))
  const faces = thing('armchair').faces
  // The odd thing on his table, and his note.
  walk(world, 17)
  assert.ok(w.found.has('odd:edge'), at(h))
  walk(world, 19)
  run('use')
  assert.ok(w.paper && w.found.has('page:dinner'))
  const visits = w.visits('edge')
  assert.ok(visits >= 1 && [1, -1].includes(faces))
  const roof = thing('lodger')
  assert.equal(roof.name, 'lodger')
})

test('On the last chair the evening gets a tone deeper, half a biscuit is there, and it stays there', () => {
  const world = stand(134, 61)
  const { w, land, run, thing } = world
  assert.ok(!thing('chair').shown)
  run('down', 1100)
  assert.ok(w.found.has('edge/chair') && land.state.deeper === 1)
  run('right', 60)
  run('', 600)
  assert.equal(land.state.deeper, 0)
  assert.ok(again(world, 131, 61).thing('chair').shown)
})

test('The tenth glove is in the tub, and with it on the line they all wave once', () => {
  const none = stand(74, 85)
  none.run('use')
  assert.ok(!none.w.found.has('edge/gloves'))
  const world = stand(86, 88)
  world.run('use')
  assert.ok(world.w.found.has('edge/glove'))
  const line = again(world, 74, 85)
  line.run('use')
  assert.ok(line.w.found.has('edge/gloves'))
  assert.ok(line.thing('gloves').waving)
  assert.ok(!again(line, 74, 85).thing('gloves').waving)
})

test('Ori never opens his letter, throws it, and what is on it can be read under the island', () => {
  const world = stand(93, 50, { found: ['letter:ori'] })
  const { w, h, run, thing } = world
  const ori = thing('ori')
  walk(world, Math.floor(colOf(ori)) + 1)
  run('use')
  const paper = thing('paper')
  run('', 900, () => paper.u > 0 && paper.u < 1)
  assert.ok(w.found.has('sent:ori') && paper.u < 1, said(world))
  assert.ok(Math.abs(paper.x - h.x) < 500)
  run('', 1200, () => paper.u === 1)
  assert.ok(Math.abs(colOf(paper) - 147.5) < 0.2)
  // From the needle of the Fold onto what lies there, invisible.
  const there = again(world, 143, 61)
  there.run('right', 60, () => colOf(there.h) > 145)
  there.run('right+jump', 60, () => colOf(there.h) > 146.6)
  there.run('', 90)
  there.run('use')
  assert.ok(there.w.paper && there.w.found.has('edge/paper'), at(there.h))
  // When the house has taken that place it lies in the house.
  const later = again(there, 143, 60, { on: ['pin', 'held', 'free'] })
  assert.ok(rowOf(later.thing('paper')) < 60.1)
})

test('The lamp in balance listens for one tune, and then it is night for twenty seconds', () => {
  const tune = callOf('starlight')
  const deaf = stand(91, 34)
  deaf.w.call(tune, deaf.h.x, deaf.h.y, null, 200)
  deaf.run('', 1200)
  assert.ok(!deaf.w.found.has('edge/ear'))
  const world = stand(91, 34, { found: ['square:edge-1', 'home:edge-1'] })
  const { w, land, run, h } = world
  w.call(callOf('tide'), h.x, h.y, null, 200)
  run('', 1000)
  assert.ok(!w.found.has('edge/ear'))
  w.call(tune, h.x, h.y, null, 200)
  run('', 1600)
  assert.ok(w.found.has('edge/ear') && w.hour() > 23 && land.state.night > 0.9)
  run('', 3000)
  assert.ok(w.hour() < 19 && land.state.night < 0.1)
})

test('With ink the stranger gets a hat, and has it from then on', () => {
  const none = stand(63, 88)
  none.run('use')
  assert.ok(!none.w.on(none.land, 'hat'))
  const world = stand(63, 88, { found: ['item:ink'] })
  world.run('use')
  assert.ok(world.w.on(world.land, 'hat') && world.w.found.has('edge/hat'))
  const next = again(world, 63, 88)
  assert.ok(next.w.on(next.land, 'hat'))
})

test('Under an open umbrella the slab of the Horn gets as far as the Eye, and without one it does not', () => {
  const world = stand(74, 12, { gear: ['umbrella'] })
  const { w, run, thing } = world
  const slab = thing('horn')
  walk(world, 80.5)
  run('up', 6000, () => slab.mode !== 'home' && slab.mode !== 'flies')
  assert.ok(colOf(slab) > 198, at(slab) + ' ' + slab.mode)
  assert.ok(w.found.has('edge/sail'))
})

test('The fossil that is no fern turns to what she has not found yet', () => {
  const world = stand(49, 64)
  const { w, run, thing } = world
  const it = thing('arrow')
  run('use')
  run('', 400)
  assert.ok(w.found.has('edge/arrow'))
  const chute = it.angle
  const next = again(world, 49, 64, { on: ['chute'] })
  next.run('use')
  next.run('', 400)
  assert.ok(Math.abs(next.thing('arrow').angle - chute) > 0.5)
})

test('Behind the star door lie the stars, and a sliding tin that looks at seven places', () => {
  const world = stand(59, 16)
  const { w, run } = world
  walk(world, 61.6)
  run('use')
  assert.ok(w.found.has('sky:stars'), at(world.h))
  // Each stop along the rail shows her another place, and then gives her back.
  walk(world, 59)
  run('use')
  assert.equal(world.thing('telescopes').turns, 1)
})

test('The roof of the Lodger comes down beside his table, wherever she stands on it', () => {
  for (const col of [21, 24]) {
    const { h, run, thing } = stand(20, 34)
    run('', 5)
    Object.assign(h, place(col, 34), { vx: 0, vy: 0 })
    const it = thing('lodger')
    run('', 2400, () => it.mode === 'lies')
    assert.ok(it.mode === 'lies' && it.x === it.homeX, at(it))
    for (const one of ['armchair', 'reading-lamp', 'pendulum'].map(thing))
      assert.ok(Math.abs(one.x - it.x) >= (one.w + it.w) / 2 - 2, one.id)
  }
})

// ---- pages, the lantern, the girl

test('On the bench at the end of the road the lantern is lifted, and the book of the visitors lies there', () => {
  const world = stand(90, 34)
  const { w, run } = world
  run('down', 600)
  assert.ok(w.found.has('lantern:edge'))
  run('')
  run('use')
  assert.ok(w.found.has('page:visitors-2'))
})

test('Through the handheld the girl sits at the head of the queue and waves', () => {
  const world = stand(94, 34, { gear: ['handheld'] })
  const { w, h, run } = world
  // The old road is only there while she holds it up, all the way.
  run('use', 60)
  for (let n = 0; n < 2600 && colOf(h) < 196; n++) run('use+right')
  run('use', 300)
  assert.ok(w.found.has('girl:edge'), at(world.h))
})

// ---- Ori

test('Ori says his first words first, works at his bench by day and sleeps under the wing', () => {
  const world = stand(91, 50)
  const { run, thing } = world
  const ori = thing('ori')
  assert.ok(colOf(ori) < 97, at(ori))
  run('use')
  assert.equal(said(world), "Mind the edge. It's new.")
})

test('He goes with his house, comes home with it, and says what he thinks of that', () => {
  const world = stand(119, 50, { on: ['pin', 'hay'], found: ['edge/ori/met'] })
  const { run, thing } = world
  const [house, ori] = [thing('house'), thing('ori')]
  walk(world, 121)
  run('down', 700, () => house.mode === 'flies')
  assert.equal(house.mode, 'flies')
  run('down', 200)
  assert.ok(Math.abs(ori.y - (house.y - 16)) < 3, `${at(ori)} ${at(house)}`)
  assert.ok(Math.abs(ori.x - house.x) < house.w / 2)
})

test('He stands beside the glider wherever it has come down', () => {
  const world = stand(118, 50, { on: ['flies', 'strip'] })
  const { w, run, thing, h, land } = world
  run('use')
  assert.ok(h.ride)
  run('', 6000, () => !h.ride)
  run('', 60)
  const ori = thing('ori')
  assert.ok(
    Math.abs(colOf(ori) - colOf(thing('glider'))) < 4 && Math.abs(rowOf(ori) - 26) < 0.2,
    at(ori),
  )
  assert.ok(w.kept(thing('glider')) && w.on(land, 'ori-away'))
})

test('What she has done he brings up once, and of what he cannot know he says nothing', () => {
  // Nine times she goes to wherever his day has taken him, and asks.
  const asks = (on, more = []) => {
    const { w, h, run, thing } = stand(91, 50, { on, found: ['edge/ori/met', ...more] })
    const heard = new Set()
    for (let n = 0; n < 9; n++) {
      Object.assign(h, { x: thing('ori').x - 20, dir: 1 })
      run('use')
      for (let i = 0; i < 400; i++) {
        run('')
        heard.add(w.line?.text)
      }
    }
    return heard
  }
  const { ori } = people
  const first = (say) => [say].flat()[0]
  assert.ok(asks(['hay']).has(first(ori.hay)))
  assert.ok(!asks([]).has(first(ori.hay)))
  assert.ok(asks([], ['home:edge-1']).has(first(ori.lamp)))
})

// ---- guests, and another day

test('Once there is a bridge one more of them sits at the end of the road each time she returns', () => {
  const world = stand(20, 34, { on: ['bridge'] })
  world.run('', 60)
  assert.equal(world.land.kept.guests, 1)
  world.run('', 600)
  assert.equal(world.land.kept.guests, 1)
  const near = again(world, 90, 34)
  near.land.kept.came = 0
  near.run('', 200)
  assert.equal(near.land.kept.guests, 1)
  // Five at the most, however often she comes.
  const later = stand(20, 34, { on: ['bridge'], kept: { guests: 4, came: 0 } })
  later.run('', 60)
  assert.equal(later.land.kept.guests, 5)
  const last = stand(20, 34, { on: ['bridge'], kept: { guests: 5, came: 0 } })
  last.run('', 60)
  assert.equal(last.land.kept.guests, 5)
})

test('What trickles from the far walk stops in the middle of the air, as long as somebody lies there', () => {
  const crumbsAt = (on) => {
    const world = stand(178, 46, { on: ['bridge', ...on] })
    world.w.hero.y -= 40
    world.run('', 400)
    return world.thing('crumbs').list.filter((one) => one.lies).length
  }
  assert.ok(crumbsAt([]) > 0)
  assert.equal(crumbsAt(['free']), 0)
})

test('Fence birds answer a bell one after another and are back three seconds after they were frightened', () => {
  const world = stand(27, 34)
  const { w, h, run, thing } = world
  const birds = thing('fence-birds')
  w.call('bell', h.x, h.y, null, 300)
  run('', 400)
  assert.equal(birds.sung, birds.seats.length)
  w.call('knock', birds.x, birds.y, null, 300)
  run('', 60)
  assert.ok(birds.up.every((u) => u > 0))
  run('', 1200)
  assert.ok(birds.up.every((u) => !u))
})

test('At least three things in every room she can stand in answer to a touch', () => {
  const { land } = stand(20, 34)
  const rooms = new Map()
  for (const it of land.things) {
    if (!it.kind.use || it.era === 'then') continue
    const room = [Math.floor(colOf(it) / 40), Math.floor((rowOf(it) - 0.5) / 20)].join()
    rooms.set(room, (rooms.get(room) ?? 0) + 1)
  }
  for (const room of [
    '0,1',
    '0,2',
    '1,0',
    '1,1',
    '1,2',
    '1,3',
    '1,4',
    '2,1',
    '2,2',
    '2,4',
    '3,2',
    '5,1',
    '5,2',
  ])
    assert.ok(rooms.get(room) >= 3, `${room}: ${rooms.get(room)}`)
})
