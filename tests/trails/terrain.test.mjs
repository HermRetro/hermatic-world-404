import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildAtlas } from '../../src/trails/build-atlas.js'
import { markers, routes } from '../../src/frontier/routes.js'
import { anchor } from '../../src/frontier/travel.js'
import { entrances } from '../../src/interiors/places.js'
import { thresholds } from '../../src/nature/secrets.js'
import { hollow } from '../../src/trails/regions/lantern-hollow.js'
import { regions } from '../../src/trails/regions/index.js'

test('The mainland and side trails have continuous footing through every span', () => {
  const { paths, floorAt } = buildAtlas(regions)
  for (const [trail, path] of paths) {
    for (let x = path[0].x; x < path.at(-1).x; x++) {
      const y = floorAt(x, trail)
      assert.ok(Math.abs(floorAt(x + 1, trail) - y) <= 1, `Step on ${trail || 'main'} at ${x}`)
      if (trail) assert.ok(Math.abs(y - floorAt(x)) >= 150, `Low clearance on ${trail} at ${x}`)
    }
  }
})

test('Doorways have a gentle approach on both sides of the sill', () => {
  const { floorAt } = buildAtlas(regions)
  for (const { outside, trail, place } of [...entrances, ...thresholds]) {
    if (trail === hollow) continue
    const sill = floorAt(outside, trail)
    for (let x = outside - 22; x <= outside + 22; x++) {
      assert.ok(Math.abs(floorAt(x, trail) - sill) <= 4, `${place.id} at ${x}`)
    }
  }
})

test('Voyage markers have level landings across their full footprints', () => {
  for (const zone of routes) {
    for (const { x, kind } of markers(zone)) {
      const radius = { puzzle: 25, repair: 35, gather: 20 }[kind] ?? 16
      for (let u = x - radius; u <= x + radius; u++) {
        assert.equal(zone.ground(u), zone.ground(x), `${zone.id} ${kind} at ${u}`)
      }
    }
  }
})

test('The swing reaches the boarding point and clears both banks', () => {
  const zone = routes.find((r) => r.ride === 'rope')
  const { anchorX, anchorY, length, grip } = anchor
  const board = markers(zone).find((site) => site.kind === 'board')
  assert.equal(board.x, anchorX)
  assert.equal(zone.ground(board.x), anchorY + length + grip)
  for (let dx = -length; dx <= length; dx++) {
    const y = anchorY + grip + Math.sqrt(length ** 2 - dx ** 2)
    assert.ok(y <= zone.ground(anchorX + dx), `Swing hits the bank at ${anchorX + dx}`)
  }
})
