import assert from 'node:assert/strict'
import test from 'node:test'
import { action } from '../../../src/game/index.js'
import { keys } from '../../helpers/keys.mjs'
import { setTime } from '../../../src/nature/simulation.js'
import { landPack } from '../../../src/stream/rules.js'
import { floorAt, summit } from '../../../src/trails/atlas.js'
import { open } from '../../helpers/land.mjs'
import { slow } from '../../helpers/slow.mjs'

test('The way to the pool leaves the high note of its plank in sight', (t) => {
  const page = slow({ price: 0 })
  t.after(page.end)
  const x = 261
  const { g, run } = open('road', { x, y: floorAt(x) - 6 })
  setTime(g.world, { hour: 23, weather: 'clear' })
  run('', 10)
  assert.equal(action(g), 'Enter')
  const [[u, v]] = keys(page, g)
  assert.equal(u, x)
  assert.ok(v + 11 < g.hero.y - 88)
})

test('The Observatory marks the same place to check the cartridges and restore the tower', (t) => {
  const page = slow({ price: 0 })
  t.after(page.end)
  const { g, run } = open('road', { x: summit.x, y: summit.y - 6 })
  run('', 10)
  assert.equal(action(g), 'Check')
  const at = keys(page, g)
  assert.deepEqual(at, [[summit.x, summit.y - 59]])
  g.carts = new Set([0, 1, 3])
  assert.equal(action(g), 'Restore')
  assert.deepEqual(keys(page, g), at)
  run('use')
  assert.ok(g.restored)
})

test('On a narrow screen the sign stays on the visible part of the glass', (t) => {
  const page = slow({ price: 0 })
  t.after(page.end)
  const [left, top] = landPack('waterworks').default.at
  const { g, h, thing, run } = open('waterworks', { x: left + 79.5 * 16, y: top + 47 * 16 - 2 })
  run('', 12)
  assert.equal(action(g), 'Knock')
  const glass = thing('round-window')
  assert.ok(h.x - glass.x > 72)
  const [[x]] = keys(page, g, 144)
  assert.ok(Math.abs(h.x - x) < 63 && Math.abs(x - glass.x) < glass.w / 2)
})

test('The key stays by the reachable part of a cord or window, even when she swims up it', (t) => {
  const page = slow({ price: 0 })
  t.after(page.end)
  for (const [land, col, row, name, label, dx] of [
    ['canopy', 142.5, 11, 'sky-string', 'Tug', 0],
    ['waterworks', 74.5, 50, 'round-window', 'Knock', 0],
    ['waterworks', 28.5, 60, 'tank-lamp', 'Pull', 18],
  ]) {
    const [left, top] = landPack(land).default.at
    const kept = name === 'tank-lamp' ? { t: 3 } : {}
    const { g, h, thing, run } = open(land, { x: left + col * 16, y: top + row * 16 - 3, kept })
    function inSight() {
      assert.equal(action(g), label, name)
      const [[x, y]] = keys(page, g)
      assert.equal(x, thing(name).x + dx, name)
      assert.ok(y > h.y - 100 && y < h.y - 42, name)
    }
    run('', 24)
    inSight()
    if (name === 'tank-lamp') {
      const bottom = h.y
      run('up', 110)
      assert.ok(h.swimming && h.y < bottom - 100)
      inSight()
    }
  }
})
