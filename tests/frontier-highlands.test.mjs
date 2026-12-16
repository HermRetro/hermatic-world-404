import assert from 'node:assert/strict'
import { test } from 'node:test'
import { highlands } from '../src/frontier/art/highlands.js'
import { byId, width } from '../src/frontier/routes.js'

// Record visible spans in world coordinates so the same detail can be checked
// in a wide scene and at either edge of a moving camera.
function study(frame, left, right) {
  const spans = []
  let offset = 0
  highlands(
    {
      save() {},
      restore() {},
      translate(x) {
        offset = x
      },
      fillRect(x, y, w, h) {
        const start = Math.max(x, left)
        const end = Math.min(x + w, right)
        if (end > start && h > 0)
          spans.push([this.fillStyle, start + offset + frame.ox, y, end - start, h])
      },
    },
    frame,
  )
  return spans
}

for (const id of ['rail', 'frost', 'cloud', 'glass']) {
  const { name, ground } = byId.get(id)
  const frame = {
    id,
    ground,
    W: width,
    H: 370,
    night: true,
    season: 'winter',
    restored: true,
    t: 0,
    ox: 0,
    layer: 'land',
  }
  test(name + ' shows the repair with motion paused', () => {
    const still = study(frame, 1090, 1150)
    assert.notDeepEqual(still, study({ ...frame, restored: false }, 1090, 1150))
    assert.deepEqual(still, study({ ...frame, t: 5 }, 1090, 1150))
    const sky = { ...frame, layer: 'back' }
    assert.deepEqual(study(sky, 0, width), study({ ...sky, restored: false, t: 5 }, 0, width))
  })
  test(name + ' keeps live details aligned while culling offscreen work', () => {
    const wide = { ...frame, layer: 'live', t: 1.25 }
    const whole = study(wide, 0, width)
    assert.ok(whole.length)
    for (const ox of [0, 300, 882, 1099]) {
      const W = 304
      const camera = { ...wide, W, ox }
      assert.deepEqual(study(camera, ox, ox + W), study(wide, ox, ox + W))
    }
    const west = study({ ...wide, W: 304 }, 0, width)
    assert.ok(west.length < whole.length)
  })
}
