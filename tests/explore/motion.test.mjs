import assert from 'node:assert/strict'
import { test } from 'node:test'
import { brush } from '../../src/art/brush.js'
import { palette } from '../../src/explore/scenery/palettes.js'
import { swimming, whales } from '../../src/explore/scenery/whales.js'
import { crossings, lake } from '../../src/explore/routes.js'
import { upward } from '../../src/explore/walk.js'
import { slow } from '../helpers/slow.mjs'

test('A breach turns from the shoulders, with a delayed tail stroke and a submerged finish', () => {
  const pose = (u) => swimming(u, 36, u * 7.1 * 2.1)
  const top = pose(0.51)
  assert.ok(top.spine[0].y < -35)
  assert.ok(pose(0.22).spine[0].y > top.spine[0].y)
  assert.ok(pose(0.51).fin - pose(0.84).fin > 0.5)
  const turn = pose(0.6).spine
  assert.ok(turn[0].a < 0 && turn.at(-1).a > 0)
  const dive = pose(0.81).spine
  assert.ok(dive[0].y > 0 && dive.at(-1).y < 0)
  assert.ok(pose(1).spine.every((p) => p.y > 18))
  for (let i = 0; i <= 240; i++) {
    const { spine } = pose(i / 240)
    for (let j = 1; j < spine.length; j++) {
      const a = spine[j - 1],
        b = spine[j]
      assert.ok(Math.abs(Math.hypot(b.x - a.x, b.y - a.y) - 11) < 1e-6)
    }
  }
})

test('The pod surfaces in both directions. Only the visible slice is mirrored below the waterline', (t) => {
  const { screen, copies, end } = slow()
  t.after(end)
  const b = brush(screen.getContext('2d'))
  const mirror = document.createElement('canvas').getContext('2d')
  const W = 640,
    level = 160
  function frame(sec, dir) {
    copies.length = 0
    whales(b, mirror, palette(lake, false), W, level, sec, dir)
    return copies.filter(([, , , , h]) => h > 2)
  }
  for (const dir of [-1, 1]) {
    assert.equal(frame(3, dir).length, 0)
    assert.equal(frame(6.8, dir).length, 2)
    const [[, , , w, h, x, y]] = frame(12.5, dir)
    assert.ok((x + w / 2 - W / 2) * dir > 100)
    assert.ok(y + h > level)
    for (const [, , sy, , height, , dy] of copies.slice(1)) {
      assert.ok(sy + height <= h)
      assert.ok(dy >= y + h)
    }
    assert.equal(frame(17, dir).length, 0)
  }
})

test('Vertical lifts connect different elevations and the lower tide pier keeps the return shortcut', () => {
  for (const [a, b] of crossings) {
    if (a.kind === 'lift') {
      assert.notEqual(a.site.path.row, b.site.path.row)
      assert.notEqual(upward(a), upward(b))
    }
    if (a.vista === 'wreck') {
      assert.equal(a.site.path.row, 0)
      assert.equal(b.site.path.row, 0)
      assert.equal(upward(b), true)
      assert.equal(upward(a), false)
    }
  }
})
