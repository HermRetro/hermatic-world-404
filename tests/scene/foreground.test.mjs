import assert from 'node:assert/strict'
import test from 'node:test'
import { foreground, foregroundPines } from '../../src/lighting/foreground.js'
import { places } from '../../src/lands/road/blocks/places.js'
import { left } from '../../src/trails/atlas.js'

function strokes(ox) {
  let count = 0
  const ctx = new Proxy(
    { canvas: { dispose: true } },
    {
      get: (own, name) => own[name] ?? (() => void (name === 'fillRect' && count++)),
      set: () => true,
    },
  )
  ctx.canvas.dispose = null
  const zone = { wind: 0 }
  const g = { world: { zones: new Array(40).fill(zone), animals: new Array(40).fill([]) } }
  foreground(ctx, { ox, oy: -60, W: 640, H: 360, t: 0, hero: null, g })
  return count
}

test('The ferns before the old road end where the road ends', () => {
  assert.ok(strokes(left + 100) > 0)
  assert.equal(strokes(left - 900), 0)
})

test('No foreground trunk cuts across the thread to a detour', () => {
  for (const {
    round: [a, b],
  } of Object.values(places))
    for (const [x] of foregroundPines)
      assert.ok(x < Math.min(a, b) - 12 || x > Math.max(a, b) + 12, 'Pine at ' + x)
})
