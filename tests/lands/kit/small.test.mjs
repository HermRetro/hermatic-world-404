import assert from 'node:assert/strict'
import test from 'node:test'
import { solid } from '../../../src/lands/kit/tiles.js'
import { open } from '../../helpers/land.mjs'
import screen, { left, top } from '../benches/screen.js'

const enter = () => open(screen, { x: left + 5 * 640 + 300, y: top + 256 })

test('She is a point on the picture of the place where she is, and on no other', () => {
  const { h, run, thing } = enter()
  run('', 30)
  const [here, stair] = [thing('5,0/o'), thing('5,0/q')]
  assert.equal(here.points.length, 1)
  assert.equal(stair.points.length, 0)
  const { x } = here.points[0]
  run('right', 80)
  run('', 25)
  assert.ok(here.points[0].x > x)
  assert.equal(here.points[0].x, 2 * Math.floor((h.x - left - 5 * 640) / 16))
})

test('It is painted again when a square has changed, and only then', () => {
  const { land, run, thing } = enter()
  run('', 30)
  const it = thing('5,0/o')
  // Nobody paints here, so the picture is said to be fresh.
  it.stale = false
  run('right', 100)
  assert.equal(it.stale, false)
  land.sheet.bits[12 * land.sheet.cols + 210] |= solid
  run('', 25)
  assert.equal(it.stale, true)
})

test('A land that is not there is shown as it was written down', () => {
  const { run, thing } = enter()
  run('', 30)
  const it = thing('5,0/r')
  assert.equal(it.points.length, 0)
  assert.notEqual(it.seen, null)
})
