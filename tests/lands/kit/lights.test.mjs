import assert from 'node:assert/strict'
import test from 'node:test'
import { darkness } from '../../../src/lands/kit/paint/dark.js'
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

test('The dark is black unless a land gives it another colour', () => {
  const filled = []
  const ctx = new Proxy(
    { canvas: { width: 64, height: 36 } },
    {
      get: (own, name) => own[name] ?? (() => {}),
      set: (own, name, value) => (name === 'fillStyle' && filled.push(value), true),
    },
  )
  const before = globalThis.document
  globalThis.document = { createElement: () => ({ width: 64, height: 36, getContext: () => ctx }) }
  try {
    const night = darkness()
    night(ctx, [], 0.5)
    night(ctx, [], 0.5, '#1a2350')
    assert.deepEqual(filled, ['#060917', '#1a2350'])
  } finally {
    globalThis.document = before
  }
})
