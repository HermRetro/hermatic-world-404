import assert from 'node:assert/strict'
import { test } from 'node:test'
import { crossings } from '../../src/scene/crossing.js'
import { advance, newGame } from '../../src/game/index.js'
import { ledges, nearest } from '../../src/trails/atlas.js'
import { entrances } from '../../src/interiors/places.js'
import { passageKind } from '../../src/trails/scenery/waterfall.js'

test('every paired passage hides the swap, drops taps and remembers a quick return', () => {
  for (const site of ledges.filter((s) => s.door !== null || s.tunnel !== null)) {
    const g = newGame()
    const crossing = crossings()
    g.trail = site.trail
    Object.assign(g.hero, { ground: site, x: site.x, y: site.y })
    crossing.frame(g, 0, false)
    assert.equal(advance(g, { use: true }), 'passage')
    const first = crossing.frame(g, 0.05, false)
    assert.equal(first.anchor.kind, passageKind(site))
    assert.equal(first.scene.hero.ground, site)
    const input = { up: true, upTap: true, drop: true, use: true, right: true }
    assert.deepEqual(crossing.filter(input), {
      up: false,
      upTap: false,
      drop: false,
      use: false,
      right: true,
    })
    const next = ledges[site.tunnel ?? site.door]
    const swap = crossing.frame(g, 0.4, false)
    assert.equal(swap.cover, 1)
    assert.equal(swap.scene.hero.ground, next)
    assert.equal(swap.anchor.kind, passageKind(next))
    assert.equal(advance(g, crossing.filter({ use: true })), 'passage')
    const reverse = crossing.frame(g, 0.05, false)
    assert.equal(reverse.anchor.x, next.x)
    assert.equal(reverse.scene.hero.ground, next)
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
