import { test } from 'node:test'
import assert from 'node:assert/strict'
import { districts } from '../../src/explore/routes.js'
import { wander, step, saveWalk } from '../../src/explore/walk.js'
import { carrier } from '../../src/explore/journeys/motion.js'
import { walkInputs } from '../../tools/walk-world.mjs'

function street(id, x, finds = [], reduced = false) {
  const s = districts.get(id)
  let data = JSON.stringify({
    id,
    x: s.journey.left + x - s.left,
    foot: s.floor.id,
    trail: s.floor.trail,
    finds: [...finds],
  })
  const g = wander({
    getItem: () => data,
    setItem: (_, value) => {
      data = value
    },
  })
  g.reduced = reduced
  return g
}
function wait(g, ticks, input = {}) {
  for (let i = 0; i < ticks; i++) step(g, input)
}
function climb(g, ...trails) {
  const j = g.site.journey
  const aim = (w, x) => Math.min(w.right - 14, Math.max(w.left + 14, x))
  for (const name of trails) {
    const ride = j.rides.find((q) => q.name === name)
    const w = ride ? carrier(ride, 0) : j.decks.find((q) => q.trail === name)
    if (w.secret) assert.ok(g.finds.has(w.secret), name)
    const h = g.hero
    if (h.ground !== g.site.floor) walkInputs(g, aim(h.ground, (w.left + w.right) / 2))
    const to = aim(w, h.x)
    for (let i = 0; i < 220; i++) {
      const dx = to - h.x
      step(g, { jump: i === 0, held: true, left: dx < -4, right: dx > 4 })
      if (h.ground) break
    }
    assert.equal(h.ground?.trail, name)
    wait(g, ride ? Math.ceil(ride.seconds * 120) + 2 : 16)
    saveWalk(g)
    const restored = wander(g.storage)
    assert.equal(restored.hero.ground?.trail, name)
    assert.deepEqual(restored.finds, g.finds)
  }
}
function pleat(finds, reduced) {
  const g = street('seam', 915, finds, reduced)
  const j = g.site.journey
  climb(g, 'Pin Cushion', 'Eyelet', 'Flying Shuttle', 'Selvedge')
  walkInputs(g, j.device.x)
  step(g, { use: true })
  assert.ok(g.finds.has('use-loom'))
  climb(g, 'Backstitch', 'Hem')
  assert.ok(!g.finds.has('concertina'))
  walkInputs(g, j.left + 830)
  wait(g, 110)
  climb(g, 'Paper Row', 'Bell Fold', 'The Swallow House')
  assert.ok(g.finds.has('fold-nest'))
  return g
}
function draft(finds, reduced) {
  const g = street('unfinished', 350, finds, reduced)
  climb(g, 'Wet Ink')
  wait(g, 530)
  assert.ok(g.finds.has('ink-bridge'))
  assert.equal(g.finds.has('ink-roof'), reduced)
  wait(g, 435)
  climb(g, 'The Author’s Crossing', 'Far Margin', 'Finis', 'Postscript', 'Dry Point', 'The Blue Belfry')
  assert.ok(g.finds.has('ink-roost'))
  return g
}

test('The two roosts open the missing leaf in either order, with or without motion', () => {
  for (const reduced of [false, true]) {
    const seam = pleat([], reduced)
    const ink = draft([], reduced)
    for (const g of [seam, ink]) assert.ok(!g.finds.has('paper-flight'))
    for (const [g, wing, destination] of [
      [pleat([...ink.finds, 'kite'], reduced), 'Endpaper', 'Wrong Address'],
      [draft([...seam.finds, 'kite'], reduced), 'Frontispiece', 'Vanishing Point'],
    ]) {
      climb(g, wing)
      step(g, { slot: 3 })
      // Follow the birds straight off the paper. Neither crossing
      // requires a frame-perfect jump or a mid-flight tool swap.
      for (let i = 0; i < 700; i++) {
        step(g, { left: true, holdTool: true })
        if (g.hero.ground && g.hero.ground.trail !== wing) break
      }
      assert.equal(g.hero.ground?.trail, destination)
    }
  }
})

test('Both roosts leave kite shortcuts from the street and support dropping back through', () => {
  for (const [id, x, trail, open, roost] of [
    ['seam', 291, 'The Swallow House', 'concertina', 'fold-nest'],
    ['unfinished', 312, 'The Blue Belfry', 'ink-roof', 'ink-roost'],
  ]) {
    for (const found of [false, true]) {
      const g = street(id, x, found ? ['kite', open, roost] : ['kite', open])
      step(g, { slot: 3 })
      wait(g, 350, { holdTool: true })
      wait(g, 100)
      if (!found) {
        assert.equal(g.hero.ground?.id, g.site.floor.id)
        continue
      }
      assert.equal(g.hero.ground?.trail, trail)
      const top = g.hero.y
      step(g, { drop: true })
      wait(g, 150)
      assert.ok(g.hero.y > top + 30)
    }
  }
})
