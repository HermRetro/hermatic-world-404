import assert from 'node:assert/strict'
import test from 'node:test'
import { fogfield } from '../../../src/lands/kit/screen/effects.js'
import { fogs } from '../../../src/lands/kit/screen/fog.js'

const [W, H] = [640, 360]

/** Everything that is cut out of the sheet altogether, as rectangles. */
function cuts(one) {
  const all = []
  const canvasOf = () => {
    const image = { width: 0, height: 0 }
    const state = { globalAlpha: 1, globalCompositeOperation: 'source-over', canvas: image }
    const fillRect = (...box) => {
      if (state.globalCompositeOperation === 'destination-out' && state.globalAlpha === 1) all.push(box)
    }
    const ctx = new Proxy(state, {
      get: (own, name) => (name === 'fillRect' ? fillRect : (own[name] ?? (() => {}))),
    })
    return Object.assign(image, { getContext: () => ctx })
  }
  const before = globalThis.document
  globalThis.document = { createElement: canvasOf }
  try {
    const scene = { w: { lights: [], shifted: 0 }, g: { hero: { x: -999, y: -999 } }, t: 0, level: 1 }
    const box = { x: 0, y: 0, w: W, h: H }
    fogs()({ width: W, height: H }, one, { ox: 0, oy: 0, W, H }, { ...scene, box })
  } finally {
    globalThis.document = before
  }
  return (x, y) => all.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h)
}

test('A bank of fog ends before its sides and its foot, and is whole in the middle', () => {
  const area = { left: 100, top: 0, right: 540, bottom: 260 }
  const free = cuts(fogfield({ area, edge: 80, foot: 60 }))
  for (let y = 0; y < H; y += 4) assert.ok(free(90, y) && free(545, y), 'open beside it at ' + y)
  for (let x = 0; x < W; x += 8) assert.ok(free(x, 262), 'open below it at ' + x)
  assert.equal(free(320, 100), false)
  assert.equal(cuts(fogfield({ area, edge: 80 }))(320, 262), false)
})

test('Fog that lies on the ground ends a little below it, wherever the ground is', () => {
  const area = { left: -400, top: 0, right: 1000, bottom: 900 }
  const free = cuts(fogfield({ area, foot: 24, ground: (x) => (x < 320 ? 120 : 200) }))
  for (const [x, y] of [
    [160, 120],
    [480, 200],
  ]) {
    assert.equal(free(x, y - 8), false, 'fog over the ground at ' + x)
    assert.ok(free(x, y + 26), 'none in the rock at ' + x)
  }
})
