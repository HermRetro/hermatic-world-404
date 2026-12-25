import assert from 'node:assert/strict'
import test from 'node:test'
import { beginLights, emit } from '../../../src/lighting/lights.js'

test('A light has the colour it was given, as a number or written as in a drawing', () => {
  const lights = []
  const ctx = { canvas: { width: 200, height: 200 }, getTransform: () => ({ e: 0, f: 0 }) }
  beginLights(ctx, lights)
  emit(ctx, 50, 50, 30, 0xffcc87)
  emit(ctx, 50, 50, 30, '#ffcc87')
  assert.deepEqual(
    lights.map((light) => light.color),
    [0xffcc87, 0xffcc87],
  )
})
