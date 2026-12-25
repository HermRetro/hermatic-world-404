import assert from 'node:assert/strict'
import test from 'node:test'
import { brush, cream, peach } from '../../src/art/brush.js'
import { places, combination } from '../../src/interiors/places.js'
import { buildings, buildingLife } from '../../src/interiors/buildings.js'
import { forest, forestLife, caverns, lakeLife } from '../../src/interiors/wilds.js'
import { ruins, ruinsLife } from '../../src/interiors/ruins.js'
import { observatory, observatoryLife } from '../../src/interiors/observatory.js'

const rooms = {
  cabin: [buildings, buildingLife],
  mill: [buildings, buildingLife],
  pines: [forest, forestLife],
  caverns: [caverns, lakeLife],
  ruins: [ruins, ruinsLife],
  observatory: [observatory, observatoryLife],
}

// Inspect the last opaque pixel on each collision plane before the shared door
// and ladder overlays are applied. A solid background cannot pass as a floor.
test('Each sill spans the playable deck, including both ends of every passage', () => {
  const surfaces = new Set([peach, cream, '#fac498', '#a1c875', '#d3fbea', '#80cdd2'])
  for (const place of places) {
    const [paint] = rooms[place.id]
    const rows = new Map(place.floors.map((f) => [f, []]))
    paint(
      brush({
        fillRect(x, y, w, h) {
          if (this.fillStyle.length !== 7) return
          for (const [floor, row] of rows) {
            if (y > floor.y || y + h <= floor.y) continue
            for (let i = x; i < x + w; i++) row[i] = this.fillStyle
          }
        },
      }),
      place,
      false,
    )
    for (const [floor, row] of rows) {
      for (let x = floor.left; x <= floor.right; x++)
        assert.ok(surfaces.has(row[x]), floor.id + ' lost its surface at ' + x)
    }
    for (const { top, bottom, x, run } of place.links) {
      assert.ok(surfaces.has(rows.get(top)[x]))
      assert.ok(surfaces.has(rows.get(bottom)[x + run]))
    }
  }
})

test('Room activity is repeatable at frozen time and reacts to each discovery without repainting the room', (t) => {
  const original = globalThis.OffscreenCanvas
  let created = 0
  globalThis.OffscreenCanvas = class {
    id = ++created
    getContext() {
      return this
    }
    fillRect() {}
    clearRect() {}
  }
  t.after(() => {
    if (original) globalThis.OffscreenCanvas = original
    else delete globalThis.OffscreenCanvas
  })
  for (const place of places) {
    const [, life] = rooms[place.id]
    const g = {
      room: { place },
      discoveries: new Set(),
      dials: [0, 0, 0],
      world: { zones: [{ night: 0, hour: 10 }] },
      region: 0,
      hero: { x: 68, y: 0 },
    }
    const draw = (time = 0) => {
      const marks = []
      life(
        brush({
          fillRect(...args) {
            marks.push([this.fillStyle, ...args])
          },
          drawImage(image, x, y) {
            marks.push([image.id, x, y])
          },
        }),
        g,
        time,
      )
      return marks
    }
    let last = draw()
    for (const unlock of new Set(place.devices.map((d) => d.unlock).filter(Boolean))) {
      if (unlock === 'dials') g.dials = [...combination]
      g.discoveries.add(unlock)
      const next = draw()
      assert.notDeepEqual(next, last, unlock + ' had no feedback')
      last = next
    }
    if (place.id === 'caverns') {
      g.hero.x = 268
      const near = draw()
      assert.notDeepEqual(near, last, 'The crystal did not respond')
      last = near
    }
    if (place.id === 'observatory') {
      g.hero = { x: 190, y: -144 }
      const near = draw()
      assert.notDeepEqual(near, last, 'The telescope did not respond')
      last = near
    }
    const count = created
    assert.deepEqual(draw(), last, place.id + ' drifted at frozen time')
    assert.equal(created, count, 'A stationary frame allocated a new surface')
    assert.ok(last.length < 600, place.id + ' repainted too many details on the live layer')
    assert.notDeepEqual(draw(2), last, place.id + ' has no motion')
  }
})
