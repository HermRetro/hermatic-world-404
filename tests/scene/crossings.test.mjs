import assert from 'node:assert/strict'
import { test } from 'node:test'
import { crossings, passing } from '../../src/scene/crossing.js'
import { advance, newGame } from '../../src/game/index.js'
import { ledges, nearest } from '../../src/trails/atlas.js'
import { entrances } from '../../src/interiors/places.js'
import { cross, openRoad } from '../helpers/open-road.mjs'

test('every old way through the rock is one picture: nothing hides her, and only her own door opens', () => {
  for (const site of ledges.filter((s) => s.door !== null || s.tunnel !== null)) {
    const g = openRoad()
    const crossing = crossings()
    g.trail = site.trail
    g.started = true
    Object.assign(g.hero, { ground: site, x: site.x, y: site.y })
    crossing.frame(g, 0, false)
    const { warp } = g
    let [open, last] = [0, null]
    const step = (input) => {
      advance(g, input)
      assert.equal(crossing.frame(g, 1 / 120, false), undefined, site.key)
      const trip = passing(g.hero.ride)
      if (trip?.reach) {
        open = Math.max(open, trip.reach)
        last = trip.anchor
      }
    }
    cross(g, step, { use: true })
    const other = ledges[site.tunnel ?? site.door]
    assert.equal(g.warp, warp, site.key)
    assert.equal(g.trail, other.trail)
    assert.equal(open, 1, site.key)
    assert.ok(Math.abs(last.x - other.x) < 2, site.key)
  }
})

test('a door hides the swap, drops taps and remembers a quick return', () => {
  for (const gate of entrances) {
    const g = newGame()
    if (gate.needs) g.discoveries.add(gate.needs)
    const crossing = crossings()
    const { outside: x, altitude: y, trail } = gate
    g.trail = trail
    Object.assign(g.hero, { x, y, ground: nearest(x, trail) })
    crossing.frame(g, 0, false)
    advance(g, { use: true })
    const first = crossing.frame(g, 0.05, false)
    assert.equal(first.scene.room, null)
    const input = { up: true, upTap: true, drop: true, use: true, right: true }
    assert.deepEqual(crossing.filter(input), {
      up: false,
      upTap: false,
      drop: false,
      use: false,
      right: true,
    })
    const swap = crossing.frame(g, 0.5, false)
    assert.equal(swap.scene.room.place, gate.place)
    assert.equal(advance(g, crossing.filter({ use: true })), 'leave')
    assert.equal(crossing.frame(g, 0.05, false).scene.room.place, gate.place)
    crossing.reset()
    assert.equal(crossing.frame(g, 0, false), undefined)
  }
})

test('room exits keep the correct door while moving, and reduced motion cancels the effect', () => {
  for (const gate of entrances) {
    const g = newGame()
    if (gate.needs) g.discoveries.add(gate.needs)
    const crossing = crossings()
    const { outside: x, altitude: y, trail } = gate
    g.trail = trail
    Object.assign(g.hero, { x, y, ground: nearest(x, trail) })
    crossing.frame(g, 0, false)
    assert.equal(advance(g, { use: true }), gate.place.id)
    assert.equal(crossing.frame(g, 0.1, false).anchor.x, gate.outside)
    assert.equal(crossing.frame(g, 0, true), undefined)
    assert.equal(advance(g, { use: true }), 'leave')
    for (let i = 0; i < 9; i++) advance(g, { right: true })
    assert.notEqual(g.hero.x, gate.outside)
    const departing = crossing.frame(g, 0.05, false)
    assert.equal(departing.scene.room.place, gate.place)
    assert.equal(departing.anchor.x, gate.x)
    const arriving = crossing.frame(g, 0.2, false)
    assert.equal(arriving.anchor.x, gate.outside)
    assert.equal(crossing.frame(g, 0, true), undefined)
  }
})
