import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { action, roadAction } from '../../src/game/index.js'
import { landView } from '../../src/lands/scene.js'
import { slow } from '../helpers/slow.mjs'
import { setTime } from '../../src/nature/simulation.js'
import { branches, floorAt, mainTrail, shafts } from '../../src/trails/atlas.js'
import { basin, lift, pool } from '../../src/trails/regions/lantern-hollow.js'
import { landPack, lands } from '../../src/stream/rules.js'
import { lands as built } from '../../src/lands/places.js'
import { allOpen } from '../../src/lands/road/blocks/began.js'
import { stone } from '../../src/lands/kit/parts/loads/stone.js'
import bench from './benches/body.js'
import { crate } from '../../src/lands/kit/parts/loads/crate.js'

// Everything the road was ever shut with is open: that is tried in road-blocks.test.mjs.
const road = (x, more = {}) =>
  open('road', { x, y: floorAt(x, more.trail) - 6, found: allOpen, ...more })
const tower = shafts.find((s) => s.kind === 'lift' && s.top.trail === 'Bell Tower')

test('At a crowded stop only the thing that answers Use wears the key', () => {
  const page = slow({ price: 0 })
  try {
    for (const [x, label, at] of [
      [-1540, 'Read tracks', -1540],
      [-1340, 'Enter', -1340],
      [-1328, 'Untie', -1290],
      [1016, 'Cut reeds', 1016],
      [1070, 'Inspect', 1070],
      [1220, 'Inspect', 1220],
      [1272, 'Voyage', 1272],
      [1342, 'Down', 1375],
      [2145, 'Ride', 2145],
      [3538, 'Down', 3575],
      [7755, 'Ride', 7755],
      [8416, 'Lift', 8416],
      [8468, 'Inspect', 8468],
    ]) {
      const { g, run } = road(x, { found: [] })
      setTime(g.world, { hour: 23, weather: 'clear' })
      run('', 10)
      assert.equal(action(g), label, String(x))
      const view = { ox: x - 240, oy: g.hero.y - 220, W: 480, H: 320 }
      page.screen.calls.length = 0
      landView().front(page.screen.getContext(), g, view, 0, roadAction(g))
      // The outer border of the E key, in world coordinates.
      const keys = page.screen.calls.filter((s) => s.startsWith('fillRect,') && s.endsWith(',19,21'))
      assert.deepEqual(
        keys.map((s) => Number(s.split(',')[1]) + 9),
        [at],
        String(x),
      )
    }
  } finally {
    page.end()
  }
})

test('On every slope of the road the ground carries her under the middle of her feet', () => {
  for (const [from, way] of [
    [-2200, 'right'],
    [2300, 'right'],
    [6000, 'left'],
    [9400, 'left'],
  ]) {
    const { h, run } = road(from)
    run('', 4)
    run(way, 400, () => {
      assert.ok(h.ground, 'in the air at ' + h.x)
      assert.ok(Math.abs(h.y - floorAt(Math.round(h.x))) <= 1.01, 'off the ground at ' + h.x)
      return false
    })
  }
})

test('No land reaches up through the road, and none leaves a hole in it', () => {
  const { w } = road(78)
  for (const { id } of built) if (!w.lands.has(id) && landPack(id)) w.raise(landPack(id).default)
  for (let x = mainTrail[0].x; x <= mainTrail.at(-1).x; x++) {
    const y = floorAt(x)
    // What she steps up by herself is no wall.
    const over = w.plane.filled(x, y - 64, y - 3)
    assert.ok(!over, 'rock of ' + w.plane.landAt(x, y - 4)?.id + ' at ' + x)
    assert.ok(w.plane.filled(x, y - 3, y + 3), 'no ground at ' + x)
  }
})

test('She crawls, sits and stands up again on the old trails', () => {
  const { h, w, run } = road(700)
  run('down', 200)
  assert.ok(h.low && h.sit > 1)
  assert.equal(w.quiet, 1)
  const x = h.x
  run('down+right', 120)
  assert.ok(h.low && h.x - x > 50 && h.x - x < 80, String(h.x - x))
  run('', 10)
  assert.ok(!h.low)
})

test('A crate goes along the road on her head, and she stands on it', () => {
  const { g, h, w, run } = road(520)
  w.add(w.lands.get('road'), { ...crate(), x: 540, y: floorAt(540) })
  run('', 30)
  assert.equal(action(g), 'Lift')
  run('use', 2)
  assert.ok(w.carried)
  run('right', 60)
  run('', 20)
  run('use', 40)
  assert.equal(w.carried, null)
  const box = w.awake.find((it) => it.weight && it.x > h.x && it.x < h.x + 40)
  assert.ok(box)
  run('jump', 30)
  run('right', 40, () => h.x > box.x - 4)
  run('', 60)
  assert.ok(h.ground === box)
  assert.ok(h.y < floorAt(Math.round(h.x)) - 10)
})

test('The rock beside a land is no old door', () => {
  const { g, h, run } = road(700)
  run('', 10)
  h.ground = { kind: 'ground' }
  assert.ok(!action(g))
})

// The cabin's neighbour in the pines, and a crate on her head before it.
function loadedAt(x, more = {}) {
  const game = road(x - 60, more)
  const { h, w, run } = game
  w.add(w.lands.get('road'), { ...crate(), x: x - 44, y: floorAt(x - 44) })
  run('', 30)
  run('use', 2)
  assert.ok(w.carried)
  run('right', 90, () => h.x >= x)
  run('', 10)
  return { ...game, box: w.carried }
}
const pines = -1855

test('A door opens with something on her head, and the load waits outside', () => {
  const { g, h, w, run, box } = loadedAt(pines)
  assert.equal(action(g), 'Enter')
  run('up', 4)
  assert.equal(g.room, null)
  run('', 4)
  run('use', 2)
  assert.equal(g.room.place.id, 'pines')
  assert.equal(w.carried, null)
  run('', 60)
  run('use', 2)
  assert.equal(g.room, null)
  run('', 60)
  assert.ok(Math.abs(box.x - g.hero.x) < 40, String(box.x - g.hero.x))
  assert.ok(Math.abs(box.y - floorAt(box.x)) <= 8)
  assert.ok(h)
})

test('Down and E lays a load down, even before a door', () => {
  const { g, w, run } = loadedAt(pines)
  run('down', 2)
  assert.equal(action(g), 'Set down')
  run('down+use', 2)
  assert.equal(w.carried, null)
  assert.equal(g.room, null)
})

test('Down opens a door only right before it, and is for sitting beside it', () => {
  const beside = road(pines - 24)
  beside.run('', 10)
  assert.equal(action(beside.g), 'Enter')
  beside.run('down', 100)
  assert.equal(beside.g.room, null)
  assert.ok(beside.h.sit > 0.3)
  const before = road(pines - 10)
  before.run('', 10)
  before.run('down', 2)
  assert.equal(before.g.room.place.id, 'pines')
})

test('What she throws on the road lies on its ground and is still there after she was in a land', () => {
  // Past the letterbox at 800, which swallows whatever she lays down before it.
  const { g, h, w, run, box } = loadedAt(890)
  run('right', 30)
  run('right+use', 2)
  assert.equal(w.carried, null)
  run('', 200)
  const { x, y } = box
  assert.ok(x > h.x + 20, String(x - h.x))
  assert.ok(Math.abs(y - floorAt(Math.round(x))) <= 8, String(y - floorAt(Math.round(x))))
  w.raise(bench)
  lands().visit(g, { land: 'body', x: bench.at[0] + 1920, y: bench.at[1] + 240 })
  run('right', 1200)
  assert.equal(g.land, 'body')
  lands().visit(g, { land: 'road', x: 890, y: floorAt(890) - 6 })
  run('', 60)
  assert.ok(w.awake.includes(box))
  assert.ok(Math.hypot(box.x - x, box.y - y) < 2, box.x - x + ', ' + (box.y - y))
})

test('What moves in a land far away does not push her while an old rope takes her through the rock', () => {
  const { h, w, run } = road(tower.x, { trail: tower.top.trail })
  const far = w.add(w.lands.get('road'), { ...crate(), x: 1400, y: floorAt(1400) })
  Object.assign(h, { ground: tower.top, x: tower.x, y: tower.top.y })
  run('down', 2)
  assert.ok(h.climbing)
  for (let i = 0; i < 300; i++) {
    const { y } = h
    assert.ok(w.glide(far, far.x, far.y - 1))
    assert.equal(h.y, y)
    run('', 1)
    assert.ok(Math.abs(h.y - y - 155 / 120) < 0.001, 'pushed at ' + y)
  }
})

test('A stone out of a land comes along to the road, over a crate and back into her hands', () => {
  const { g, h, w, run } = open(bench, {
    x: bench.at[0] + 1900,
    y: bench.at[1] + 240,
    found: allOpen,
  })
  const box = w.add(w.lands.get('body'), { ...stone(), x: h.x + 14, y: h.y })
  run('', 30)
  run('use', 2)
  assert.ok(w.carried === box)
  h.ride = { land: 'road', step: () => {} }
  Object.assign(h, { x: 700, y: floorAt(700) })
  run('', 5)
  h.ride = null
  const block = w.add(w.lands.get('road'), { ...crate(), x: 740, y: floorAt(740) })
  run('', 20)
  assert.ok(w.carried === box)
  run('up+use', 2)
  assert.equal(w.carried, null)
  box.vx = 90
  run('', 240)
  assert.ok(box.x > block.x, String(box.x - block.x))
  assert.ok(w.awake.includes(box))
  const { x, y } = box
  lands().visit(g, { land: 'body', x: bench.at[0] + 1900, y: bench.at[1] + 240 })
  run('', 700)
  lands().visit(g, { land: 'road', x: Math.round(x), y: y - 20 })
  run('', 30)
  assert.ok(w.awake.includes(box))
  assert.equal(box.x, x)
  assert.equal(action(g), 'Lift')
})

test('Fire goes along the road in her hand, and burns on where she plants it', () => {
  const { g, h, w, run } = road(1400)
  run('', 10)
  w.gear.tools.stick.take(12)
  run('right', 60)
  assert.ok(w.lights.some(({ hot, x }) => hot && Math.abs(x - h.x) < 24))
  assert.equal(action(g), 'Plant')
  w.add(w.lands.get('road'), { ...crate(), x: h.x + 18, y: floorAt(h.x + 18) })
  run('', 20)
  run('down+use', 2)
  assert.equal(w.gear.tools.stick.lit, false)
  assert.equal(w.carried, null)
  run('', 120)
  const flame = w.awake.find((it) => it.left > 0)
  assert.ok(flame && Math.abs(flame.x - h.x) < 14)
  assert.ok(Math.abs(flame.y - floorAt(Math.round(flame.x))) <= 2)
})

test('Off the end of a high trail she falls back onto the road', () => {
  for (const { name, route, right } of branches) {
    if (route[0].y > floorAt(route[0].x)) continue
    const x = route.at(-1).x - 30
    const { g, h, run } = open('road', { x, y: floorAt(x, name) - 6 })
    run('', 20)
    assert.equal(g.trail, name)
    assert.ok(h.ground)
    run('right', 100, () => h.x > right + 12)
    run('', 400, () => h.ground)
    assert.equal(g.trail, '', name)
    assert.ok(Math.abs(h.y - floorAt(Math.round(h.x))) <= 1.01)
  }
})

test('The caves below the road have a roof and closed ends', () => {
  for (const { name, route, left, right } of branches) {
    if (route[0].y < floorAt(route[0].x)) continue
    for (const [x, way, edge] of [
      [route[0].x, 'left', left],
      [route.at(-1).x, 'right', right],
    ]) {
      const { g, h, w, run } = open('road', { x, y: floorAt(x, name) - 6 })
      run('', 6)
      assert.equal(g.trail, name)
      run(way, 120)
      assert.ok(Math.abs(h.x - edge) < 40, name)
      assert.ok(h.ground)
      const middle = Math.round((left + right) / 2)
      const floor = floorAt(middle, name)
      assert.ok(!w.plane.filled(middle, floor - 100, floor))
      assert.ok(w.plane.filled(middle, floor - 260, floor))
    }
  }
})

test('The rope bridge lets her through at a tap of Down and lets her sit when it is held', () => {
  const { h, run } = open('road', { x: 0, y: 480 })
  run('', 20)
  assert.equal(h.ground.id, 'rope-bridge')
  run('down', 60)
  assert.equal(h.ground.id, 'rope-bridge')
  assert.ok(h.sit > 0)
  run('', 20)
  run('down', 6)
  run('', 60)
  assert.ok(h.y > 520)
})

test('The old lift carries her and the crate beside her', () => {
  const { g, h, w, run } = open('road', { x: -290, y: lift.top - 6 })
  Object.assign(h, { y: lift.top, lastFloor: lift.top })
  w.add(w.lands.get('road'), { ...crate(), x: -318, y: lift.top })
  run('', 60)
  assert.equal(h.ground.name, lift.id)
  g.machines[lift.id].target = lift.bottom
  run('', 400)
  const box = w.awake.find((it) => it.x === -318)
  assert.ok(Math.abs(box.y - lift.bottom) <= 1)
  assert.ok(Math.abs(h.y - lift.bottom) <= 1)
})

test('In the pool of the hollow she swims, and the bank lets her out', () => {
  const { h, w, run } = open('road', { x: -100, y: 700 })
  run('', 120)
  assert.ok(h.swimming)
  assert.equal(w.surface(h), pool.top)
  run('left', 400, () => h.ground && !h.swimming && h.y < pool.top)
  assert.ok(h.ground)
  assert.ok(Math.abs(h.y - basin.surface(h.x)) < 3)
})
