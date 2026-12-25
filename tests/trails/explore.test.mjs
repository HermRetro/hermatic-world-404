import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cross as carry, openRoad } from '../helpers/open-road.mjs'
import { saveProgress, loadProgress, clearProgress } from '../../src/game/progress.js'
import { prints } from '../../src/lands/road/texts.js'
import { newGame, advance, respawn, percent, action } from '../../src/game/index.js'
import {
  ledges,
  shafts,
  mainTrail,
  camps,
  start,
  summit,
  cabinX,
  poolX,
} from '../../src/trails/atlas.js'

test('The entire world and both ends of every side trail are connected on foot', () => {
  // With everything shut it is walked through in tests/lands/road-blocks.test.mjs.
  const g = openRoad()
  function walk(x) {
    const input = g.hero.x < x ? { right: true } : { left: true }
    for (let j = 0; j < 2600 && Math.abs(g.hero.x - x) > 4; j++) advance(g, input)
    for (let j = 0; j < 6; j++) advance(g, {})
    assert.ok(Math.abs(g.hero.x - x) <= 4, `Missed ${x} at ${g.hero.x}`)
    assert.equal(g.hero.vx, 0)
    assert.ok(g.hero.ground)
  }
  function cross(node) {
    const shaft = shafts.find((s) => s.top === node || s.bottom === node)
    const down = node === shaft.top
    const dest = down ? shaft.bottom : shaft.top
    carry(g, (input) => advance(g, input), down ? { drop: true } : { upTap: true })
    assert.equal(g.hero.ground.id, dest.id)
    assert.equal(g.trail, dest.trail)
    return dest
  }
  walk(cabinX)
  assert.equal(action(g), 'Enter')
  assert.equal(advance(g, { use: true }), 'cabin')
  assert.equal(advance(g, { use: true }), 'leave')
  walk(mainTrail[0].x)
  for (const p of mainTrail) {
    walk(p.x)
    if (p.bell) {
      assert.equal(action(g), 'Ring')
      assert.equal(advance(g, { use: true }), 'bell')
      assert.equal(g.bells & p.bell, p.bell)
      // It rings once. What is said there now is about the sails of the mill, which turn past the bell.
      assert.ok([null, prints.holdOn].includes(action(g)), action(g))
    }
    if (Math.abs(p.x - poolX) < 55) for (let j = 0; j < 270; j++) advance(g, {})
  }
  for (let i = mainTrail.length - 1; i >= 0; i--) {
    const p = mainTrail[i]
    walk(p.x)
    if (!shafts.some((s) => s.top === p || s.bottom === p)) continue
    const other = cross(p)
    const end = shafts.find(
      (s) => s.x !== p.x && (s.top.trail === other.trail || s.bottom.trail === other.trail),
    )
    walk(end.x)
    walk(p.x)
    cross(other)
  }
  assert.deepEqual(
    ledges.filter((p) => p.coin && !g.coins.has(p.id)).map((p) => p.id),
    [],
  )
  assert.equal(g.coins.size, 100)
  assert.equal(g.carts.size, 5)
  assert.equal(g.fires.size, camps.length)
  for (const p of mainTrail) walk(p.x)
  assert.equal(action(g), 'Restore')
  assert.equal(advance(g, { use: true }), 'win')
  assert.ok(percent(g) < 100)
  assert.equal(g.secret, false)

  // Nothing stops her at the summit, or asks her to finish again.
  assert.equal(g.phase, 'playing')
  assert.notEqual(action(g), 'Finish')
  assert.notEqual(advance(g, { use: true }), 'win')
  walk(camps.at(-1).x)
  assert.equal(g.atCamp, camps.at(-1))
  const storage = new Map()
  const local = {
    setItem: (key, value) => storage.set(key, value),
    getItem: (key) => storage.get(key),
    removeItem: (key) => storage.delete(key),
  }
  assert.equal(saveProgress(g, local), true)
  const next = loadProgress(local)
  assert.equal(next.hero.ground, start)
  assert.equal(next.checkpoint, start)
  assert.equal(next.started, false)
  assert.equal(next.phase, 'playing')
  assert.equal(next.bells, 3)
  assert.ok(!next.secret && next.restored)
  assert.equal(percent(next), percent(g))
  for (const field of ['fires', 'seen', 'coins', 'carts']) assert.deepEqual(next[field], g[field])
  clearProgress(local)
  assert.deepEqual(loadProgress(local), newGame())
})
test('Using an empty stretch of trail never starts a walk', () => {
  const g = newGame()
  const startX = g.hero.x
  advance(g, { use: true })
  assert.equal(g.started, false)
  assert.equal(g.hero.x, startX)
  for (let i = 0; i < 108; i++) advance(g, { right: true })
  for (let i = 0; i < 6; i++) advance(g, {})
  const x = g.hero.x
  assert.ok(x > startX)
  assert.equal(action(g), null)
  advance(g, { use: true })
  for (let i = 0; i < 600; i++) advance(g, {})
  assert.equal(g.hero.x, x)
})
test('The barrel behind the falls and every other way at a door go both ways and keep the last fire', () => {
  const gates = ledges.filter((p) => p.door !== null)
  assert.equal(gates.length, 6)
  for (const gate of gates) {
    const g = openRoad()
    Object.assign(g.hero, { ground: gate, x: gate.x, y: gate.y })
    g.trail = gate.trail
    g.started = true
    const step = (input) => advance(g, input)
    step({})
    const by = ({ x }) => Math.abs(g.hero.x - x) < 50
    assert.ok(action(g), gate.key)
    carry(g, step, { use: true })
    assert.ok(by(ledges[gate.door]), gate.key + ' ends at ' + g.hero.x)
    assert.equal(g.trail, ledges[gate.door].trail)
    carry(g, step, { upTap: true })
    assert.ok(by(gate), gate.key + ' comes back to ' + g.hero.x)
    assert.equal(g.checkpoint, start)
    respawn(g)
    assert.equal(g.hero.ground.id, start.id)
  }
})

test('Restoring the Observatory takes three cartridges and checkpoints last one visit', () => {
  const g = newGame()
  const camp = camps.at(-1)
  Object.assign(g.hero, { ground: camp, x: camp.x, y: camp.y })
  advance(g, { left: true })
  assert.equal(g.checkpoint.id, camp.id)
  Object.assign(g.hero, { ground: summit, x: summit.x, y: summit.y })
  advance(g, { use: true })
  assert.equal(g.phase, 'playing')
  g.carts = new Set([0, 1, 3])
  advance(g, { use: true })
  assert.ok(g.restored && !g.secret)
  respawn(g)
  assert.equal(g.hero.ground, camp)
  assert.equal(g.carts.size, 3)
  assert.ok(g.restored)

  const next = newGame()
  assert.equal(next.hero.ground, start)
  assert.equal(next.checkpoint, start)
  assert.deepEqual(next.fires, new Set([start.id]))
  assert.ok(!next.seen.has(camp.id))
  assert.equal(next.carts.size, 0)
  assert.equal(next.restored, false)
  assert.equal(next.started, false)
})

test('Only reaching a fire on foot, including the same fire again, triggers a save', () => {
  const g = newGame()
  let arrivals = 0
  function run(input, frames) {
    for (let i = 0; i < frames; i++) if (advance(g, input) === 'camp') arrivals++
  }
  run({ right: true }, 110)
  assert.equal(arrivals, 0)
  respawn(g)
  run({}, 120)
  assert.equal(arrivals, 0)
  const first = camps.find((p) => p.fire.x > start.x)
  for (let i = 0; i < 800 && g.hero.x < first.fire.x; i++) run({ right: true }, 1)
  assert.equal(g.atCamp, first)
  assert.equal(arrivals, 1)
  const camp = g.checkpoint
  assert.notEqual(camp, start)
  run({}, 120)
  run({ jump: true }, 1)
  run({}, 120)
  assert.equal(arrivals, 1)
  run({ right: true }, 120)
  run({ left: true }, 120)
  assert.equal(g.checkpoint, camp)
  assert.equal(arrivals, 2)
})

test('Missing, damaged or blocked campfire storage leaves a playable game', () => {
  const blocked = () => {
    throw new Error('Storage unavailable')
  }
  const storage = { getItem: blocked, setItem: blocked, removeItem: blocked }
  for (const value of [null, '{', '{"coins":[]}', 'false']) {
    assert.deepEqual(loadProgress({ getItem: () => value }), newGame())
  }
  const g = loadProgress(storage)
  assert.deepEqual(g, newGame())
  assert.equal(saveProgress(g, storage), false)
  clearProgress(storage)
  advance(g, { right: true })
  assert.ok(g.hero.vx > 0)
})

test('The 14 original save keys follow the fire rings, including respawn and return visits', async () => {
  const { floorAt, nearest } = await import('../../src/trails/atlas.js')
  assert.equal(camps.length, 14)
  const g = newGame()
  const storage = new Map()
  const local = { setItem: (k, v) => storage.set(k, v), getItem: (k) => storage.get(k) }
  for (const camp of camps) {
    const { x, y } = camp.fire
    const ground = nearest(x)
    const heights = Array.from({ length: 21 }, (_, i) => floorAt(x - 10 + i))
    assert.ok(Math.max(...heights) - Math.min(...heights) <= 3, camp.key)
    assert.ok(
      shafts.every((s) => Math.abs(s.x - x) > 55),
      camp.key,
    )
    Object.assign(g.hero, { x, y, ground })
    g.atCamp = null
    g.started = true
    assert.equal(advance(g, {}), 'camp', camp.key)
    assert.equal(g.checkpoint, camp)
    respawn(g)
    if (camp !== start) assert.deepEqual([g.hero.x, g.hero.y, g.hero.ground], [x, y, ground])
    for (let t = 0; t < 60; t++) assert.notEqual(advance(g, {}), 'camp')
    assert.equal(saveProgress(g, local), true)
    const next = loadProgress(local)
    assert.equal(next.fires.has(camp.id), true)
    // The shore is where every visit begins. Any other one is the last fire, and is kept.
    if (camp !== start) assert.deepEqual(next.country.rest, { land: 'road', x, y })
    assert.equal(next.hero.ground, start)
  }
  assert.equal(g.fires.size, 14)
  for (const shaft of shafts) {
    const ground = shaft.top.trail ? shaft.bottom : shaft.top
    Object.assign(g.hero, { ground, x: ground.x, y: ground.y })
    assert.notEqual(advance(g, {}), 'camp')
  }
})

test('Steps leave the coin of an old climb beside the arch and every other way up collects it in passing', () => {
  assert.ok(shafts.every((s) => s.kind !== 'ladder'))
  for (const s of shafts) {
    const stops = ledges.filter((p) => p.shaft && p.x === s.x)
    assert.ok(stops.every((p) => p.cart < 0))
    const g = openRoad()
    const from = s.top.trail ? s.bottom : s.top
    Object.assign(g.hero, { x: from.x, y: from.y, ground: from })
    if (s.kind === 'tunnel') {
      g.started = true
      advance(g, {})
      carry(g, (input) => advance(g, input), { use: true })
      assert.equal(g.hero.ground.id, s.bottom.id)
      const coin = stops.find((p) => p.coin)
      for (let i = 0; coin && i < 90; i++) advance(g, { right: true })
    } else {
      advance(g, { use: true })
      assert.ok(g.hero.climbing)
      for (let i = 0; i < 600 && g.hero.climbing; i++) advance(g, {})
      assert.equal(g.hero.ground, from === s.top ? s.bottom : s.top)
    }
    for (const stop of stops) assert.equal(g.coins.has(stop.id), stop.coin)
  }
})
