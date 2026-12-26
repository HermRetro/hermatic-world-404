import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { colOf, place, rowOf, stand } from '../helpers/marsh.mjs'

// ---- puzzle 4, the collector

const heldBy = (one) => one.land.state.holders?.get(one)
/** In fog on the long pier, with the heron already knowing her. */
function inFog(col = 209, more = {}) {
  const { kept = {}, ...rest } = more
  return stand(col, 28, { sky: 'fog', kept: { stilt: 1, ...kept }, ...rest })
}
/** She stands and waits until she has been put into the nest. */
function toNest({ h, run, where, thing }) {
  run('', 4200, () => !!h.ride)
  assert.ok(h.ride, `${thing('stilt').phase}, she is at ${where()}`)
  run('', 3000, () => !h.ride)
  run('', 30)
  assert.ok(
    Math.abs(rowOf(h.y) - 9) < 0.1 && Math.abs(colOf(h.x) - 227.5) < 1,
    'in the nest: ' + where(),
  )
}
const walk = ({ h, run }, col, ticks = 900) => {
  const way = colOf(h.x) < col ? 'right' : 'left'
  run(way, ticks, () => (way === 'right' ? colOf(h.x) >= col : colOf(h.x) <= col))
  run('', 10)
}

test('The heron looks at her once and only then takes her to the nest, whence she can jump down', () => {
  const world = stand(209, 28, { sky: 'fog' })
  const { h, w, run, land, where, thing } = world
  const heron = thing('stilt')
  run('', 4000, () => heron.phase === 'look')
  assert.equal(heron.phase, 'look')
  run('', 700, () => heron.phase !== 'look')
  assert.ok(!h.ride && land.kept.stilt === 1, 'the first time she only looks')
  toNest(world)
  assert.equal(w.on(land, 'nest'), true)
  // She is one of the things that lie there now, and is left in peace.
  run('', 2400)
  assert.ok(!h.ride && rowOf(h.y) < 9.1, where())
  run('left', 40)
  run('left+jump', 30)
  run('left', 400, () => rowOf(h.y) < 9 && colOf(h.x) < 217)
  run('left+jump', 60)
  run('left', 200, () => rowOf(h.y) > 25)
  assert.ok(rowOf(h.y) > 20, 'down again: ' + where())
})

test('Whoever sits, carries reeds or has no reflection is not worth tidying away', () => {
  const taken = (world, keys = '') => world.run(keys, 3600, () => !!world.h.ride)
  assert.equal(taken(inFog(), 'down'), false, 'sitting')
  const reeds = inFog(236)
  reeds.w.gear.tools.carry.lift(reeds.thing('reeds-east'))
  walk(reeds, 226)
  assert.equal(reeds.w.carried?.what, 'reeds')
  assert.equal(taken(reeds), false, 'as a tussock')
  const bare = inFog()
  bare.land.state.unmirrored = true
  assert.equal(taken(bare), false, 'without a reflection')
  const clear = stand(209, 28, { kept: { stilt: 1 } })
  assert.equal(taken(clear), false, 'in clear weather')
  assert.equal(taken(inFog(177)), false, 'inside the Needle')
  assert.equal(taken(inFog(150)), false, 'under the belfry')
})

test('Whoever sits down while the eye is on her is a tussock at once, and whoever struggles is let go', () => {
  const world = inFog()
  const { h, run, thing, where, dry } = world
  const heron = thing('stilt')
  run('', 4000, () => heron.phase === 'look')
  run('', 200)
  run('down', 60)
  assert.equal(heron.phase, 'puzzle')
  assert.ok(!h.ride && dry(), where())
  // She gets up, is taken, and does not care for it.
  run('right', 10)
  run('', 4000, () => !!h.ride)
  run('', 200)
  assert.ok(h.ride)
  run('jump', 2)
  assert.ok(!h.ride && heron.full === null)
  run('', 300)
  assert.ok(rowOf(h.y) > 20, 'she is down again: ' + where())
})

test('What is taken out of the nest is fetched back, from her head and from the bed of the lake', () => {
  const world = inFog()
  const { h, w, run, land, thing } = world
  toNest(world)
  const clapper = thing('clapper')
  walk(world, 219.5)
  run('use', 1)
  run('', 30)
  assert.ok(w.carried === clapper, 'she has it')
  run('', 200)
  assert.ok(w.carried === clapper, 'in the nest nobody minds')
  // By some way down to the pier, still in fog.
  Object.assign(h, place(209, 28), { vx: 0, vy: 0, trail: [] })
  run('', 4000, () => w.carried !== clapper)
  assert.ok(w.carried === null && !h.ride)
  run('', 3000, () => rowOf(clapper.y) < 10 && !heldBy(clapper))
  assert.ok(Math.abs(colOf(clapper.x) - 219.5) < 0.6 && rowOf(clapper.y) < 9.6, 'back in its hollow')
  // Into the lake with it.
  Object.assign(clapper, { x: place(209, 0).x, y: place(0, 40).y, under: null })
  run('down', 6000, () => rowOf(clapper.y) < 10 && !heldBy(clapper))
  assert.ok(rowOf(clapper.y) < 9.6 && Math.abs(colOf(clapper.x) - 219.5) < 0.6, 'and again')
  // And while she is far away nobody sees how it gets back.
  Object.assign(clapper, { x: place(150, 0).x, y: place(0, 28).y, under: null })
  Object.assign(h, place(320, 28), { vx: 0, vy: 0, trail: [] })
  run('', 400)
  assert.ok(rowOf(clapper.y) < 9.6)
  assert.equal(land.kept.bow, 0)
})

test('With something else in its place the clapper is hers, the heron bows, and both are remembered', () => {
  const world = inFog(236)
  const { h, w, run, land, thing } = world
  const [clapper, scraper] = [thing('clapper'), thing('boot-scraper')]
  w.gear.tools.carry.lift(scraper)
  walk(world, 226)
  toNest(world)
  assert.ok(w.carried === scraper, 'it came along on her head')
  // First the place has to be free.
  run('down+use', 2)
  run('', 60)
  walk(world, 219.5)
  run('use', 1)
  assert.ok(w.carried === clapper)
  walk(world, 222)
  run('down+use', 2)
  run('', 60)
  walk(world, 227)
  run('use', 1)
  assert.ok(w.carried === scraper, 'the scraper again: ' + w.carried?.name)
  walk(world, 219.5)
  run('use', 1)
  run('', 20)
  assert.ok(heldBy(scraper) === thing('hollow-clapper'), 'it lies in the hollow')
  assert.equal(land.kept.bow, 1)
  walk(world, 222)
  run('use', 1)
  assert.ok(w.carried === clapper)
  Object.assign(h, place(209, 28), { vx: 0, vy: 0, trail: [] })
  thing('stilt').sated = 9999
  run('', 3000)
  assert.ok(w.carried === clapper, 'nobody wants it back')
  run('down+use', 2)
  run('', 200)
  const lies = [clapper.x, clapper.y]
  // On a clear day she bows to whoever comes past where she stands.
  w.sky.setWeather('clear', 9999)
  run('', 900)
  Object.assign(h, place(193, 28), { vx: 0, vy: 0, trail: [] })
  run('', 6000, () => land.kept.bow === 2)
  assert.ok(land.kept.bow === 2 && w.on(land, 'trade'))
  // The next game.
  const next = open('marsh', { ...place(209, 28), found: [...w.found], kept: { ...land.kept } })
  next.run('', 60)
  const again = next.thing('clapper')
  assert.ok(Math.abs(again.x - lies[0]) < 2 && Math.abs(again.y - lies[1]) < 2)
  assert.ok(heldBy(next.thing('boot-scraper')) === next.thing('hollow-clapper'))
})

test('When the fog lifts while she hangs in the air she still gets to the nest, and a new game begins without', () => {
  const world = inFog()
  const { h, w, run, thing, where } = world
  run('', 4200, () => !!h.ride)
  run('', 60)
  w.sky.setWeather('clear', 9999)
  run('', 3000, () => !h.ride)
  assert.ok(rowOf(h.y) < 9.2, where())
  run('', 6000)
  assert.ok(thing('stilt').at === 1 && thing('stilt').phase === 'rest', 'she stands where she belongs')
})

test('The clapper goes from the pier over the gap to the belfry on her head, and into the bell', () => {
  const { x, y } = place(209, 28)
  const world = stand(209, 28, {
    found: ['marsh/hollow-clapper'],
    kept: { stilt: 1, bow: 2, bell: 2, out: `clapper:${x}:${y}` },
  })
  const { h, w, run, land, where, thing } = world
  run('use', 1)
  run('', 20)
  assert.ok(w.carried === thing('clapper'), 'it lay where she had put it down')
  run('left', 200, () => colOf(h.x) < 204.4)
  run('left+jump', 90, () => !!h.ground && h.vy >= 0)
  for (let n = 0; n < 40 && colOf(h.x) > 147.8; n++) {
    run('left', 60, () => colOf(h.x) < 147.8)
    if (h.swimming || Math.abs(h.vx) < 5) run('left+jump', 30)
  }
  assert.ok(w.carried === thing('clapper'), 'still on her head at ' + where())
  run('', 30)
  run('use', 2)
  assert.ok(w.on(land, 'bell') && w.carried === null, where())
  // From now on there is only the one in the bell.
  const next = open('marsh', { ...place(222, 8), found: [...w.found], kept: { ...land.kept } })
  next.run('', 60)
  assert.ok(!next.thing('clapper') || next.thing('clapper').gone)
})

test('The square in the cave of the lights runs from her into the water and still comes when she sits', () => {
  const { h, w, run, thing } = stand(252, 48)
  const it = thing('marsh-2')
  Object.assign(h, place(262, 47), { vx: 0, vy: 0 })
  run('left', 40)
  run('', 200)
  Object.assign(it, { x: place(255, 0).x, y: place(0, 50).y, move: null })
  Object.assign(h, place(259, 48), { vx: 0, vy: 0 })
  run('down', 4800, () => it.trusts)
  assert.ok(it.trusts, `it is at ${colOf(it.x)}, ${rowOf(it.y)}`)
  run('', 20)
  assert.ok(w.found.has('square:marsh-2'))
})

test('Behind the lamp she walks onto the lift, and it takes her up to the island and down again', () => {
  const { h, run, where, thing } = stand(133, 56, { found: ['on:marsh/train'] })
  const lift = thing('train-lift')
  const waits = (row) => () => Math.abs(rowOf(lift.y) - 1 - row) < 0.02
  const between = () => colOf(h.x) > 138.6 && colOf(h.x) < 140.4
  run('right', 200, () => colOf(h.x) > 136.8)
  run('', 6000, waits(56))
  run('right', 200, between)
  run('', 3000, () => rowOf(h.y) < 28.1)
  run('left', 200, () => colOf(h.x) < 136.6)
  assert.ok(colOf(h.x) < 136.6 && Math.abs(rowOf(h.y) - 28) < 0.3, 'on the island: ' + where())
  run('', 6000, waits(55))
  run('', 6000, waits(28))
  run('right', 200, between)
  run('', 3000, () => rowOf(h.y) > 55.9)
  run('left', 200, () => colOf(h.x) < 134)
  assert.ok(colOf(h.x) < 134 && Math.abs(rowOf(h.y) - 56) < 0.3, 'down again: ' + where())
})

test('Once the lamp of the pier has its square back, the hidden boards can be seen in fog as well', () => {
  const dark = stand(190, 28, { sky: 'fog' })
  assert.ok(dark.thing('boards-east').seen < 0.1)
  const lit = stand(190, 28, { sky: 'fog', found: ['home:marsh-2'] })
  assert.ok(lit.thing('boards-east').seen > 0.9 && lit.thing('boards-west').seen > 0.9)
})

test('Whoever sits in the chair on top of the Needle in fog has the heron beside her, and stays there', () => {
  const world = stand(177, 6, { sky: 'fog', kept: { stilt: 1 } })
  const { h, run, thing, where } = world
  const heron = thing('stilt')
  const height = h.y
  run('down', 9000, () => heron.phase === 'visit')
  assert.equal(heron.phase, 'visit', where())
  run('down', 400)
  assert.ok(
    !h.ride && h.y === height && Math.abs(heron.y0 - h.y) < 60,
    `${heron.x0 - h.x}, ${heron.y0 - h.y}`,
  )
  run('', 200)
  assert.notEqual(heron.phase, 'visit', 'she has got up')
})
