import assert from 'node:assert/strict'
import test from 'node:test'
import { foreground } from '../../src/lighting/foreground.js'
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
