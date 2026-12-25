import assert from 'node:assert/strict'
import test from 'node:test'
import { poolLevel } from '../../src/trails/scenery/runoff.js'
import { lake } from '../../src/trails/scenery/lake.js'
import { buildCliff } from '../../src/trails/scenery/waterfall.js'
import { floorAt, lakeFloor, ledges } from '../../src/trails/atlas.js'
import { east, hollow } from '../../src/trails/regions/lantern-hollow.js'
import { entrances } from '../../src/interiors/places.js'
import { thresholds } from '../../src/nature/secrets.js'
import { buildExterior, exterior } from '../../src/interiors/exteriors.js'

// Record only the opaque facade. A forest, an unrelated shaft, or a tuft of
// foreground grass must never qualify as support for a hovering gate.
class Mask {
  constructor(width, height) {
    this.pixels = new Uint8Array(width * height)
    let ox = 0,
      oy = 0
    const rect = (value) => (x, y, w, h) => {
      const start = Math.max(0, x + ox),
        end = Math.min(width, x + ox + w)
      if (start >= end) return
      for (let j = Math.max(0, y + oy); j < Math.min(height, y + oy + h); j++)
        this.pixels.fill(value, j * width + start, j * width + end)
    }
    this.ctx = {
      save() {},
      restore() {},
      translate(x, y) {
        ox += x
        oy += y
      },
      fillRect: rect(1),
      clearRect: rect(0),
    }
    this.has = (x, y) => this.pixels[(y + oy) * width + x + ox] === 1
  }
  getContext() {
    return this.ctx
  }
}

function useMask(t) {
  const original = globalThis.OffscreenCanvas
  globalThis.OffscreenCanvas = Mask
  t.after(() => {
    if (original) globalThis.OffscreenCanvas = original
    else delete globalThis.OffscreenCanvas
  })
}

test('Trail fixture anchors agree with the height used to paint their surfaces', () => {
  for (const site of ledges) if (!site.shaft) assert.equal(site.y, floorAt(site.x, site.trail), site.key)
})

test('Waterfalls run down solid cliffs to the actual ground of each passage', (t) => {
  useMask(t)
  const sites = ledges.filter((p) => p.door !== null)
  assert.ok(sites.length > 1)
  for (const site of sites) {
    const { image, depths, height } = buildCliff(site)
    const lip = height - poolLevel(site)
    assert.ok(lip > 100)
    for (let x = -42; x <= 42; x++) {
      const floor = floorAt(site.x + x, site.trail) - site.y
      assert.ok(image.has(x, floor - 1))
      assert.ok(!image.has(x, floor))
      if (x < -20 || x >= 20) continue
      if (x % 2 === 0) assert.equal(depths[(x + 20) / 2], lip + floor)
      for (let row = -lip; row < floor; row++) assert.ok(image.has(x, row))
    }
  }
})

test('Nothing crosses either cut end of the lake panorama', (t) => {
  useMask(t)
  let panorama
  const Panorama = class extends Mask {
    constructor(width, height) {
      super(width, height)
      if (width === 2480) panorama = this
    }
  }
  globalThis.OffscreenCanvas = Panorama
  lake()
  for (const x of [48, 2476])
    for (let y = 0; y < lakeFloor(x) - 20; y++) assert.ok(!panorama.has(x, y), 'cut at ' + x + ', ' + y)
})

test('Exterior silhouettes meet the path across their bases without covering the uphill trail', (t) => {
  useMask(t)
  const bounds = new Map([
    [1996, [-42, 33]],
    [2585, [-49, 49]],
    [-1855, [-52, 52]],
    [-1100, [-52, 52]],
    [3410, [-43, 43]],
    [5060, [-52, 52]],
    [4125, [-42, 42]],
    [5115, [-42, 42]],
    [9539, [-33, 34]],
  ])
  for (const gate of [...entrances, ...thresholds]) {
    if (gate.place.id === 'cabin' || gate.place.kind === 'tide') continue
    const { image } = buildExterior(gate)
    // A mouth on a side trail is drawn around its own site.
    const [ox, oy] = gate.site ? [gate.outside, gate.altitude] : [0, 0]
    const painted = (x, y) => image.has(x - ox, y - oy)
    const ground =
      gate.trail === hollow ? (x) => Math.round(east.surface(x)) : (x) => floorAt(x, gate.trail)
    function check(origin, [a, b]) {
      for (let x = origin + a; x <= origin + b; x++) {
        const y = ground(x)
        assert.ok(painted(x, y - 1), gate.place.id + ' floats at ' + x)
        assert.ok(!painted(x, y), gate.place.id + ' buries the path at ' + x)
        const sill = ground(origin) - (gate.place.id === 'ruins' ? 4 : 0)
        for (let row = sill - 1; row < y; row++)
          assert.ok(painted(x, row), 'Gap under ' + gate.place.id + ' at ' + x + ',' + row)
        // A decorative border along the ground cannot support a detached facade.
        if (Math.abs(x - origin) < 18)
          for (let row = Math.min(sill, y) - 10; row < y; row++)
            assert.ok(
              painted(x, row),
              'Disconnected entrance for ' + gate.place.id + ' at ' + x + ',' + row,
            )
      }
    }
    check(gate.outside, gate.place.kind ? [-25, 25] : bounds.get(gate.outside))
    if (gate.outside === -1100) check(-1198, [-27, 59])
    const calls = []
    const ctx = {
      drawImage(...args) {
        calls.push(args)
      },
    }
    exterior(ctx, gate, 0, 0)
    exterior(ctx, gate, 12, -50)
    assert.equal(calls[0][0], calls[1][0])
    assert.equal(calls[0][1] - 12, calls[1][1])
    assert.equal(calls[0][2] + 50, calls[1][2])
  }
})
