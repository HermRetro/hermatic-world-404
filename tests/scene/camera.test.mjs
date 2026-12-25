import assert from 'node:assert/strict'
import test from 'node:test'
import { followLand } from '../../src/scene/camera.js'

const size = { W: 480, H: 270 }
const frame = 1 / 60

test('When she turns over in water the picture stays where it is, and goes over slowly once she is out', () => {
  const hero = { x: 1000, y: 600, vx: 0, ground: null, swimming: true, turned: false, lastFloor: 600 }
  const g = { hero, warp: 0 }
  const view = { x: 0, y: 0, warp: -1 }
  for (let n = 0; n < 60; n++) followLand(view, g, frame, size, false)
  const { y } = view
  Object.assign(hero, { turned: true, y: 566, lastFloor: 566 })
  for (let n = 0; n < 60; n++) followLand(view, g, frame, size, false)
  assert.ok(Math.abs(view.y - y) < 1, String(view.y - y))
  Object.assign(hero, { swimming: false, ground: {} })
  let most = 0
  for (let n = 0; n < 300; n++) {
    const before = view.y
    followLand(view, g, frame, size, false)
    most = Math.max(most, Math.abs(view.y - before))
  }
  assert.ok(most < 0.4, most + ' px in one frame')
  assert.equal(Math.round(hero.y - view.y), Math.round(size.H * 0.4))
})
