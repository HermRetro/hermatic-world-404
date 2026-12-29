import { test } from 'node:test'
import assert from 'node:assert/strict'
import { route } from '../helpers/halls.mjs'
import { step, prompt, saveWalk, wander } from '../../src/explore/walk.js'
import { water } from '../../src/explore/living/diving.js'

function expedition() {
  const r = route('tide', true)
  const x = r.hall.left
  const y = r.g.site.floor.surface(x)
  const hold = (input, n) => {
    for (let i = 0; i < n; i++) step(r.g, input)
  }
  function dive() {
    assert.equal(prompt(r.g)?.key, 'S')
    step(r.g, { drop: true, down: true })
    hold({ down: true }, 325)
    assert.ok(water(r.g))
    assert.equal(r.g.hero.y - y, 290)
  }
  function reach(u) {
    const h = r.g.hero
    for (let i = 0; i < 600; i++) {
      const dx = x + u - h.x
      if (Math.abs(dx) < 2) break
      step(r.g, { down: true, left: dx < 0, right: dx > 0 })
    }
    assert.ok(Math.abs(x + u - h.x) < 2)
    hold({ up: true }, 320)
    assert.ok(h.ground)
    assert.ok(!water(r.g))
  }
  return { r, hold, dive, reach }
}

test('The slatted opening is optional. The shaft walls block shortcuts just below the road.', () => {
  const { r, hold, reach } = expedition()
  r.go(581)
  assert.equal(prompt(r.g), undefined)
  step(r.g, { drop: true, down: true })
  assert.ok(r.g.hero.ground === r.g.site.floor)
  r.go(650)
  assert.equal(prompt(r.g).name, 'Sounding Well')
  step(r.g, { drop: true, down: true })
  hold({ left: true }, 180)
  assert.ok(water(r.g))
  assert.equal(r.g.hero.x - r.hall.left, 598)
  assert.ok(!r.g.finds.has('lamp-nursery'))
  reach(650)
  assert.ok(r.g.hero.ground === r.g.site.floor)
  r.go(580)
})
for (const eastFirst of [true, false])
  test(
    'Both valves survive the return swim and a reload, starting in the ' + (eastFirst ? 'east' : 'west'),
    () => {
      const { r, dive, reach } = expedition()
      r.go(650)
      dive()
      reach(eastFirst ? 455 : 131)
      assert.equal(r.g.trail, 'The Lamp Nursery')
      assert.ok(r.reload().finds.has(eastFirst ? 'air-chest' : 'divers-sill'))
      assert.ok(!r.g.finds.has('lamp-nursery'))
      dive()
      reach(eastFirst ? 131 : 455)
      assert.ok(r.reload().finds.has('lamp-nursery'))
      dive()
      reach(650)
      assert.ok(r.g.hero.ground === r.g.site.floor)
      r.go(1260)
      assert.ok(r.reload().finds.has('lamp-nursery'))
    },
  )

test('Surfacing off the plate leaves it idle. A submerged save returns to the last dry stop.', () => {
  const { r, dive, reach } = expedition()
  r.go(650)
  dive()
  saveWalk(r.g)
  const road = wander(r.g.storage)
  assert.ok(road.hero.ground === r.g.site.floor)
  assert.equal(prompt(road).name, 'Sounding Well')
  reach(427)
  assert.ok(!r.g.finds.has('air-chest'))
  r.go(455)
  assert.ok(r.g.finds.has('air-chest'))
  dive()
  saveWalk(r.g)
  const shelf = wander(r.g.storage)
  assert.equal(shelf.hero.ground.id, 'air-chest')
  assert.ok(shelf.finds.has('air-chest'))
  assert.ok(!shelf.finds.has('lamp-nursery'))
  assert.equal(prompt(shelf).name, 'Dive')
})
