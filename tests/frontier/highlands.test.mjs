import assert from 'node:assert/strict'
import { test } from 'node:test'
import { highlands } from '../../src/frontier/art/highlands.js'
import { valleys } from '../../src/frontier/art/valleys.js'
import { vehicles } from '../../src/frontier/art/actors/vehicles.js'
import { brush } from '../../src/art/brush.js'
import { byId, width } from '../../src/frontier/routes.js'

// Record visible spans in world coordinates so the same detail can be checked
// in a wide scene and at either edge of a moving camera.
function study(frame, left, right) {
  const spans = []
  let offset = 0
  const paint = frame.id === 'silent' ? valleys : highlands
  paint(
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

for (const id of ['rail', 'silent']) {
  const { name, ground } = byId.get(id)
  test(name + ' keeps time after repairs, even with motion paused', () => {
    const frame = { id, ground, W: width, H: 370, ox: 0, t: 0 }
    const face = (hour, restored, layer) => study({ ...frame, layer, restored, hour }, 1098, 1142)
    for (const restored of [false, true]) {
      assert.deepEqual(face(8, restored, 'land'), face(21, restored, 'land'))
    }
    assert.deepEqual(face(8, false, 'live'), face(21, false, 'live'))
    assert.notDeepEqual(face(8, true, 'live'), face(21, true, 'live'))
    assert.notDeepEqual(face(8, true, 'live'), face(8.5, true, 'live'))
    assert.deepEqual(face(8, true, 'live'), face(20, true, 'live'))
  })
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
    for (const ox of [0, 300, 540, 843, 882, 1099]) {
      const W = 304
      const camera = { ...wide, W, ox }
      assert.deepEqual(study(camera, ox, ox + W), study(wide, ox, ox + W))
    }
    const west = study({ ...wide, W: 304 }, 0, width)
    assert.ok(west.length < whole.length)
  })
}

test('Cloudreach water falls from the rock face into a level pool between the banks', () => {
  const { id, ground } = byId.get('cloud')
  const frame = { id, ground, W: width, H: 370, ox: 0, t: 0, restored: false, layer: 'land' }
  const land = study(frame, 0, width)
  const pool = land.filter(([color]) => color === '#28516c')
  const falls = land.filter(([color]) => color === '#61afbf')
  assert.ok(pool.length && falls.length)
  const [, left, level] = pool[0]
  const right = pool.at(-1)[1]
  assert.ok(Math.round(ground(left - 1)) <= level && Math.round(ground(right + 1)) <= level)
  for (const [, x, y, , h] of pool) {
    assert.equal(y, level)
    assert.equal(y + h - 1, Math.round(ground(x)))
  }
  for (const [, x, y, , h] of falls) {
    assert.ok(x > left && x < right)
    assert.equal(y + h, level)
    assert.ok(land.some(([, u, top, w, depth]) => u <= x && x < u + w && top < y && top + depth >= y))
  }
})

test('The train runs on distance. Its wheels stop even while the chimney is smoking', () => {
  function wheels(distance, t) {
    const spans = []
    vehicles.train(
      brush({
        fillRect(x, y, w, h) {
          if (y >= 0) spans.push([this.fillStyle, x, y, w, h])
        },
      }),
      t,
      distance,
    )
    return spans
  }
  assert.deepEqual(wheels(12, 0), wheels(12, 0.7))
  assert.notDeepEqual(wheels(12, 0), wheels(24, 0))
  // Three turns on the driving wheels and four on the little leading wheel.
  assert.deepEqual(wheels(2, 0), wheels(2 + 48 * Math.PI, 0))
})

test('The viaduct carries the rail bed across the entire gap', () => {
  const { id, ground } = byId.get('rail')
  const spans = study({ id, ground, W: width, H: 370, ox: 0, layer: 'land' }, 400, 1031)
  for (let x = 400; x <= 1030; x++) {
    const y = ground(x)
    assert.ok(spans.some(([, left, top, w, h]) => left <= x && x < left + w && top <= y && y < top + h))
  }
})
