import assert from 'node:assert/strict'
import { test } from 'node:test'
import { heroSize } from '@hermretro/hermatic-engine/physics/collision'
import { districts } from '../../src/explore/routes.js'
import { wander, step, saveWalk, returnToPath, rate } from '../../src/explore/walk.js'
import { walkInputs } from '../../tools/walk-world.mjs'

function start(site, x, foot) {
  let value = JSON.stringify({ id: site.id, x: x - site.left, foot })
  return wander({ getItem: () => value, setItem: (_, s) => (value = s) })
}

const groups = [...districts.values()].flatMap((s) => s.obstacles)
const name = (w) => w.site.name + ' at ' + (w.left - w.site.left)
const center = (w) => (w.left + w.right) / 2

function clearOfWalls(g) {
  const { site, hero: h } = g
  for (const r of site.obstacles)
    for (const w of r.pieces) {
      if (!w.solid || h.x + heroSize.half <= w.left + 0.001 || h.x - heroSize.half >= w.right - 0.001)
        continue
      assert.ok(
        h.y <= w.surface(h.x) + 0.001 || h.y - heroSize.height >= w.bottom - 0.001,
        name(w) + ' inside a wall',
      )
    }
}

test('Walking into a wall stops the whole body. A missed jump leaves a retreat and a second attempt from both sides', () => {
  for (const { left, right, pieces } of groups)
    for (const dir of [-1, 1]) {
      const site = pieces[0].site
      const wall = (dir > 0 ? pieces : [...pieces].reverse()).find((w) => w.solid)
      const edge = dir > 0 ? wall.left : wall.right
      const from = dir > 0 ? left - 72 : right + 72
      const to = dir > 0 ? right + 72 : left - 72
      const g = start(site, from)
      const forward = { right: dir > 0, left: dir < 0 }
      const back = { right: dir < 0, left: dir > 0 }
      for (let i = 0; i < rate * 4; i++) step(g, forward)
      assert.equal(g.hero.x, edge - dir * heroSize.half, name(wall))
      assert.ok(g.hero.ground === site.floor, name(wall))
      step(g, { jump: true })
      for (let i = 0; i < rate; i++) {
        step(g, {})
        clearOfWalls(g)
      }
      assert.ok(g.hero.ground, name(wall))
      for (let i = 0; i < rate * 4 && (g.hero.x - from) * dir > 0; i++) step(g, back)
      for (let i = 0; i < rate; i++) step(g, {})
      assert.ok(g.hero.ground === site.floor, name(wall) + ' landed on ' + g.hero.ground?.id)
      assert.ok(Math.abs(from - g.hero.x) < 7, name(wall) + ' no room to retreat')
      const keys = walkInputs(g, to, clearOfWalls)
      assert.ok(
        keys.some((k) => k.keys & 4),
        name(wall) + ' did not jump',
      )
      assert.ok(Math.abs(to - g.hero.x) < 5, name(wall))
      assert.ok(g.hero.ground === site.floor, name(wall) + ' landed on ' + g.hero.ground?.id)
    }
})

test('Every foothold is reachable, has headroom and can resume in place, even on the outer edge of a wall', () => {
  for (const { left, right, pieces } of groups) {
    const site = pieces[0].site
    const reached = new Set()
    for (const dir of [-1, 1]) {
      const g = start(site, dir > 0 ? left - 66 : right + 66)
      walkInputs(g, dir > 0 ? right + 66 : left - 66, () => {
        const { ground, x, y } = g.hero
        if (!ground?.material || reached.has(ground)) return
        reached.add(ground)
        saveWalk(g)
        const again = wander(g.storage)
        assert.ok(Math.abs(again.hero.x - x) < 0.0001, name(ground))
        assert.ok(Math.abs(again.hero.y - y) < 0.0001, name(ground))
        assert.ok(again.hero.ground === ground, name(ground))
        returnToPath(again)
        assert.ok(Math.abs(again.hero.y - y) < 0.0001)
      })
    }
    for (const w of pieces) {
      assert.ok(reached.has(w), name(w) + ' was skipped')
      for (let x = w.left; x <= w.right; x++) {
        const gap = site.floor.surface(x) - w.surface(x)
        assert.ok(
          gap >= (w.solid ? 1 : heroSize.height + 12),
          name(w) + ' headroom at ' + (x - site.left),
        )
      }
      // Simulate a pre-redesign save at the foot of a new wall.
      const old = start(site, center(w))
      assert.ok(old.hero.ground === (w.solid ? w : site.floor), name(w))
      clearOfWalls(old)
      step(old, { jump: true, held: true })
      for (let i = 0; i < rate; i++) step(old, { held: true })
      assert.ok(old.hero.ground, name(w) + ' no landing')
    }
  }
})
