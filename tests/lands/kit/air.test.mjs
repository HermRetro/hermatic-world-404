import assert from 'node:assert/strict'
import test from 'node:test'
import { atmosphere, motes } from '../../../src/lighting/air.js'

/** Counts what the air of the old road paints around a place in its western woods. */
function painted(look, ox = -10000) {
  let strokes = 0
  const stroke = () => strokes++
  const land = { look, left: -12240, right: -8400, top: -316, bottom: 324 }
  const scene = { t: 1, ox, oy: -50, W: 640, H: 360, g: { wild: { lands: new Map([['here', land]]) } } }
  for (const paint of [atmosphere, motes]) paint({ glow: stroke, rect: stroke }, scene, [])
  return strokes
}

test('A land may have air of its own, and then the beams and motes of the old road stay out of it', () => {
  assert.ok(painted({}) > 100)
  assert.equal(painted({ air: false }), 0)
  // What its look paints past its end belongs to it.
  assert.equal(painted({ air: false, beyond: { right: 2000 } }, -8000), 0)
  // Beside the land everything is as it was.
  assert.equal(painted({ air: false }, -7000), painted({}, -7000))
})
