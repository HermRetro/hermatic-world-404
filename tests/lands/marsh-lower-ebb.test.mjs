import assert from 'node:assert/strict'
import test from 'node:test'
import { advance } from '../../src/game/index.js'
import { loadProgress, saveProgress } from '../../src/game/progress.js'
import { shelved, take } from '../../src/lands/shelf.js'
import { setTime } from '../../src/nature/simulation.js'
import { landPack, lands } from '../../src/stream/rules.js'
import { open } from '../helpers/land.mjs'

const [left, top] = landPack('marsh').default.at
const pier = (col) => ({ x: left + col * 16 + 8, y: top + 28 * 16 - 4 })
const street = (world) => world.thing('rain-street')

function weather(world, sky) {
  world.w.sky.setWeather(sky, 999)
  world.w.sky.settle()
  world.run('', 30)
}

function cross(world) {
  const { h, w, run, thing } = world
  run('left', 40)
  run('', 10)
  run('down', 6)
  run('', 175)
  assert.equal(h.ground, street(world))
  run('left', 192)
  run('', 10)
  assert.equal(h.ground, street(world))
  assert.equal(w.target(h)?.it, thing('lower-ebb'))
  run('use')
  run('', 60)
  assert.ok(w.found.has('marsh/lower-ebb'))
  assert.ok(!w.found.has('page:lower-ebb'))
}

test('Both songs at Frog Hall reach the western pier, without having read the forecasts', () => {
  const world = open('marsh', pier(320))
  const { h, w, run, thing, land } = world
  weather(world, 'clear')
  function sing(...voices) {
    for (const name of voices) {
      const frog = thing(name)
      frog.kind.use(frog, w, h)
      run('', 90)
    }
  }
  sing('small', 'small', 'big')
  run('', 460)
  assert.equal(w.weather(), 'rain')
  assert.equal(land.state.tide, 0)
  sing('middle', 'big', 'small', 'small', 'big', 'middle', 'big')
  run('', 1000)
  assert.equal(land.state.tide, 1)
  assert.equal(w.weather(), 'rain')
  Object.assign(h, pier(171), { trail: [] })
  run('', 60)
  cross(world)
  // The rope still reaches the stranded girl when all the rain goes away.
  weather(world, 'clear')
  assert.equal(street(world).kind.floor(street(world), h.x), null)
  run('left', 50, () => h.x <= thing('mail-cord').x + 2)
  run('', 10)
  run('up', 260)
  assert.equal(h.y, top + 28 * 16)
  assert.ok(h.ground)
})

test('Rain and low water each leave a different trace. Only together do they hold her up', () => {
  const world = open('marsh', pier(171))
  const { w, g, land, run, thing } = world
  const path = street(world)
  const office = thing('lower-ebb')
  const floor = () => path.kind.floor(path, office.x)
  g.world.reduced = true
  weather(world, 'rain')
  assert.equal(floor(), null)
  assert.equal(office.kind.prompt(office, w), null)
  w.set(land, 'low', true)
  land.state.tide = 1
  weather(world, 'clear')
  assert.ok(path.dry)
  assert.equal(floor(), null)
  assert.equal(office.kind.prompt(office, w), null)
  weather(world, 'storm')
  assert.equal(floor(), office.y)
  assert.ok(!w.here(path, true))
  cross(world)
  run('left', 50, () => world.h.x <= thing('mail-cord').x + 2)
  run('', 10)
  run('up', 200)
  assert.equal(world.h.y, top + 28 * 16)
})

test('A reply arrives the second morning, even across a save. Its two sides stay on the shelf', () => {
  const { w, g, run } = open('road', {
    x: -143,
    y: 215,
    found: ['marsh/lower-ebb'],
    kept: { deliveries: -37 },
  })
  const post = w.lands.get('road')
  const card = post.things.find((it) => it.name === 'page:lower-ebb')
  run('', 3)
  assert.ok(!w.here(card))
  setTime(g.world, { hour: 4.9 })
  run('', 2)
  assert.equal(post.kept.deliveries, 0)
  setTime(g.world, { hour: 5.1 })
  run('', 2)
  assert.equal(post.kept.deliveries, 1)
  assert.ok(!w.here(card))

  const data = new Map()
  const storage = { getItem: (key) => data.get(key) ?? null, setItem: (key, v) => data.set(key, v) }
  assert.ok(saveProgress(g, storage))
  const next = loadProgress(storage)
  next.started = true
  const outdoors = lands().wake(next, next.country)
  lands().visit(next, { land: 'road', x: card.x, y: card.y - 6 })
  advance(next, {})
  assert.equal(outdoors.lands.get('road').kept.deliveries, 1)
  setTime(next.world, { hour: 5.1 })
  advance(next, {})
  advance(next, {})
  assert.equal(outdoors.target(next.hero)?.it.name, 'page:lower-ebb')
  advance(next, { use: true })
  const { leaves } = outdoors.paper
  assert.equal(leaves.length, 2)
  assert.match(leaves[0].shows, /headphones/)
  advance(next, { use: true })
  assert.equal(outdoors.paper.leaf, 1)
  assert.equal(leaves[1].text, "We weren't sure you were real either.")
  advance(next, { use: true })
  advance(next, {})
  assert.ok(!outdoors.paper)
  assert.ok(!outdoors.target(next.hero))
  assert.ok(saveProgress(next, storage))
  const again = loadProgress(storage)
  const field = lands().wake(again, again.country)
  const item = shelved(field).find((it) => it.id === 'page:lower-ebb')
  assert.equal(take(field, item).paper.leaves[1].text, leaves[1].text)
})
