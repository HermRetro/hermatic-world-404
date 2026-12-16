import assert from 'node:assert/strict'
import { test } from 'node:test'
import { routes, width } from '../src/frontier/routes.js'
import { crossing } from '../src/frontier/travel.js'
import { coast } from '../src/frontier/art/coast.js'
import { highlands } from '../src/frontier/art/highlands.js'
import { valleys } from '../src/frontier/art/valleys.js'

const height = 370
// An empty border keeps adjacent rows from connecting across the edges.
const stride = width + 2
const neighbors = [-stride - 1, -stride, -stride + 1, -1, 1, stride - 1, stride, stride + 1]

function silhouette() {
  const mask = new Uint8Array(stride * (height + 2))
  return {
    mask,
    save() {},
    restore() {},
    translate(x, y) {
      assert.ok(x === 0 && y === 0, 'Cached land must be drawn at the world origin')
    },
    fillRect(x, y, w, h) {
      // Translucent glows and reflections cannot hold up a building.
      if (this.fillStyle.length === 9 && !this.fillStyle.endsWith('ff')) return
      const left = Math.max(0, x)
      const right = Math.min(width, x + w)
      if (left >= right) return
      for (let row = Math.max(0, y); row < Math.min(height, y + h); row++) {
        const start = (row + 1) * stride + 1
        mask.fill(1, start + left, start + right)
      }
    },
  }
}

function support(zone, x) {
  // The terrain painter skips the crossing. Viaduct piers descend into
  // the canyon, while the wreck sits in the bay behind the near waterline.
  if (crossing(zone) && x >= 400 && x <= 1030) return zone.ride === 'boat' ? 177 : height
  return Math.round(zone.ground(x))
}

// Walk diagonals too, so a chain, slanted brace or cable can carry a load.
// Flood each component once and report its first pixel for easy inspection.
function detached(mask, zone) {
  const floor = Array.from({ length: width }, (_, x) => support(zone, x))
  const queue = new Int32Array(mask.length)
  const floating = []
  for (let first = 0; first < mask.length; first++) {
    if (!mask[first]) continue
    let anchored = false
    let size = 1
    queue[0] = first
    mask[first] = 0
    for (let i = 0; i < size; i++) {
      const p = queue[i]
      const x = (p % stride) - 1
      const y = Math.floor(p / stride) - 1
      if (y + 1 >= floor[x] || (zone.id === 'root' && y === 0)) anchored = true
      for (const delta of neighbors) {
        const next = p + delta
        if (!mask[next]) continue
        mask[next] = 0
        queue[size++] = next
      }
    }
    // Leave room for individual flecks of pollen and windblown leaves.
    if (!anchored && size >= 8) {
      floating.push({ x: (first % stride) - 1, y: Math.floor(first / stride) - 1, size })
    }
  }
  return floating
}

for (const zone of routes) {
  test(`${zone.name} scenery stays attached before and after restoration`, () => {
    for (const restored of [false, true]) {
      for (const night of [false, true]) {
        const ctx = silhouette()
        const frame = {
          id: zone.id,
          ground: zone.ground,
          layer: 'land',
          W: width,
          H: height,
          ox: 0,
          t: 0,
          season: night ? 'winter' : 'summer',
          night,
          restored,
        }
        // Each region painter handles only its own routes.
        for (const paint of [coast, highlands, valleys]) paint(ctx, frame)
        assert.ok(ctx.mask.includes(1), 'Missing land layer')
        assert.deepEqual(
          detached(ctx.mask, zone),
          [],
          `Detached scenery (restored=${restored}, night=${night})`,
        )
      }
    }
  })
}
