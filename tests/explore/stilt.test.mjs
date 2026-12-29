import assert from 'node:assert/strict'
import { test } from 'node:test'
import { brush } from '../../src/art/brush.js'
import { palette } from '../../src/explore/scenery/palettes.js'
import { slow } from '../helpers/slow.mjs'
import { stilt, wading } from '../../src/explore/scenery/stilt.js'

test('Stilt plants each foot in the shallows and turns without sliding', () => {
  let previous = wading(0)
  const high = [0, 0]
  for (let frame = 1; frame <= 34 * 120; frame++) {
    const pose = wading(frame / 120)
    assert.ok(pose.feet.some((foot) => foot.lift < 1e-6))
    for (const [i, { x, lift }] of pose.feet.entries()) {
      const before = previous.feet[i]
      if (before.lift < 1e-6 && lift < 1e-6) assert.equal(x, before.x)
      assert.ok(Math.abs(x - before.x) < 1)
      high[i] = Math.max(high[i], lift)
    }
    assert.ok(Math.abs(pose.face - previous.face) < 0.02)
    previous = pose
  }
  assert.deepEqual(previous, wading(0))
  assert.ok(high.every((lift) => lift > 24))
})

test('On either bank the heron stops to fish before she turns', () => {
  for (const start of [0, 17]) {
    const walk = wading(start)
    const wait = wading(start + 10)
    const dive = wading(start + 11.1)
    const turn = wading(start + 16.8)
    assert.ok((wait.x - walk.x) * walk.face > 150)
    assert.equal(wait.dip, 0)
    assert.equal(dive.dip, 1)
    assert.equal(turn.dip, 0)
    assert.deepEqual(wait.feet, dive.feet)
    assert.deepEqual(dive.feet, turn.feet)
    assert.ok(turn.face * walk.face < -0.9)
  }
})

test('A quiet visitor draws a glance. Freezing the scenery clock restores the still pose', (t) => {
  const { screen, end } = slow()
  t.after(end)
  const b = brush(screen.getContext('2d'))
  const p = palette({ id: 'sunset-lake' }, true)
  const poses = []
  stilt(p, (paint) => poses.push(paint))
  const [paint] = poses
  const visitor = { position: 0.5, hero: { ground: true, vx: 0 } }
  const frame = (time, viewer) => {
    screen.calls.length = 0
    paint(b, time, null, viewer)
    return screen.calls.join('|')
  }
  const still = frame(0, null)
  for (let i = 1; i <= 5; i++) frame(i / 4, visitor)
  const watching = frame(1.25, visitor)
  const alone = frame(1.25, null)
  assert.ok(watching !== alone)
  assert.ok(frame(0, null) === still)
})

test('The giant crossing the Marsh alternates feet, plants before turning and waits above the knoll', async (t) => {
  const { giant, stride } = await import('../../src/explore/scenery/giant.js')
  const { wander } = await import('../../src/explore/walk.js')
  const { screen, end } = slow()
  t.after(end)
  const g = wander({ getItem: () => JSON.stringify({ id: 'marsh', x: 675 }) })
  const draw = giant(),
    ctx = screen.getContext('2d')
  const pose = (t) => {
    screen.calls.length = 0
    draw(ctx, g, g.hero.x - 320, -218, t)
    // The head is stamped after the long neck. It is the last sprite
    // before the firefly halos appear.
    return screen.calls.filter((c) => c.startsWith('translate,'))[2]
  }
  let highest = 0
  for (let n = 0; n < 16 * 120; n++) {
    const { feet } = stride(n / 120)
    assert.ok(feet.some((foot) => foot.lift < 1e-6))
    highest = Math.max(highest, ...feet.map((foot) => foot.lift))
  }
  assert.ok(highest > 50)
  assert.deepEqual(stride(0), stride(16))
  const high = pose(1)
  for (let n = 1; n < 20; n++) pose(1 + n / 10)
  const near = pose(3)
  assert.ok(Number(near.split(',').at(-1)) > Number(high.split(',').at(-1)) + 70)
  g.reduced = true
  assert.equal(pose(0), pose(0))
})
