import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { action } from '../../src/game/index.js'
import { branches, floorAt } from '../../src/trails/atlas.js'
import { basin, lift, pool } from '../../src/trails/regions/lantern-hollow.js'
import { crate } from '../../src/lands/kit/parts/loads/crate.js'

const road = (x, more = {}) => open('road', { x, y: floorAt(x, more.trail) - 6, ...more })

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
  const { g, h, w, run } = road(700)
  w.add(w.lands.get('road'), { ...crate(), x: 720, y: floorAt(720) })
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

test('Doors wait while her hands are full', () => {
  const { g, w, run } = road(-1945)
  run('', 4)
  const door = action(g)
  w.add(w.lands.get('road'), { ...crate(), x: g.hero.x + 18, y: floorAt(g.hero.x + 18) })
  run('', 30)
  run('use', 2)
  assert.ok(w.carried)
  assert.notEqual(action(g), door)
  run('up', 4)
  assert.equal(g.room, null)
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

test('The rope bridge lets her through when she presses Down', () => {
  const { h, run } = open('road', { x: 0, y: 480 })
  run('', 20)
  assert.equal(h.ground.id, 'rope-bridge')
  run('down', 60)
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
