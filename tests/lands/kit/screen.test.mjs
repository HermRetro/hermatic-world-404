import assert from 'node:assert/strict'
import test from 'node:test'
import { look } from '../../helpers/look.js'
import { open } from '../../helpers/land.mjs'
import {
  fogfield,
  fourTones,
  late,
  missing,
  mosaic,
  rush,
  snow,
  swapped,
  trails,
} from '../../../src/lands/kit/screen/effects.js'
import { strips } from '../../../src/lands/kit/screen/strips.js'
import { screens } from '../../../src/lands/kit/screen/index.js'
import { slow } from '../../helpers/slow.mjs'
import { grain } from '../../../src/lands/kit/screen/mosaic.js'

const hero = { x: 1000, y: 1000 }
const lamp = { x: 200, y: 212, radius: 60 }

test('Far from every lamp the world is as coarse as it was asked to be', () => {
  const w = { hero, lights: [lamp] }
  assert.equal(grain(w, 5000, 5000), 16)
  assert.equal(grain(w, 5000, 5000, { coarsest: 32 }), 32)
  assert.equal(grain(w, lamp.x, lamp.y, { coarsest: 32 }), 1)
})

test('She sees by herself, unless she is said to see nothing', () => {
  const w = { hero, lights: [] }
  assert.equal(grain(w, hero.x, hero.y - 18, mosaic({ coarsest: 32 })), 1)
  assert.equal(grain(w, hero.x, hero.y - 18, mosaic({ coarsest: 32, her: 0 })), 32)
})

test('A block of 32 is one block, on the grid it was shifted to', () => {
  const w = { hero: null, lights: [lamp] }
  for (const shift of [
    [0, 0],
    [16, 0],
  ])
    for (let x = 0; x < 640; x += 32)
      for (let y = 4; y < 324; y += 32) {
        const quarters = [0, 16].flatMap((dx) =>
          [0, 16].map((dy) => grain(w, x + shift[0] + dx + 3, y + dy + 3, { coarsest: 32, shift })),
        )
        assert.equal(new Set(quarters).size, 1, x + ',' + y)
      }
})

test('A land can say itself how coarse it is', () => {
  const w = { hero, lights: [] }
  const own = mosaic({ coarsest: 32, grain: (x) => (x < 100 ? 1 : 32) })
  assert.equal(grain(w, 20, 20, own), 1)
  assert.equal(grain(w, 200, 20, own), 32)
})

test('The old stars show in the open air, not indoors, over rock or under the ground', () => {
  const rows = [
    ...Array(9).fill(':'.repeat(80)),
    ...Array(8).fill('.'.repeat(80)),
    ...Array(3).fill('#'.repeat(80)),
  ]
  const rooms = [{ at: [0, 0], name: 'hall', map: rows.join('\n') }]
  const bare = { ...look, backdrop: null }
  const def = { id: 'starry', at: [48000, 6404], look: bare, rooms }
  const floor = { x: 48400, y: 6404 + 17 * 16 }
  const { w, run } = open(def, floor)
  run('', 1)
  assert.ok(w.starry(48400, 6500), 'open air')
  assert.ok(!w.starry(48400, 6404 + 12 * 16), 'indoors')
  assert.ok(!w.starry(48400, 6404 + 18 * 16), 'rock')
  assert.ok(!w.starry(47000, 6500), 'beside the land, under the ground')
  assert.ok(w.starry(47000, -3000), 'above the ground')
  const walled = open({ ...def, look: { ...look, backdrop() {} } }, floor)
  assert.ok(!walled.w.starry(48400, 6500), 'a far place behind the air')
})

test('A picture that rushes past covers every pixel at any speed, and stands where it was in the end', () => {
  const box = { x: 0, y: 0, w: 130, h: 70 }
  for (const [by, speed] of [
    [37, 100],
    [-900, 1300],
    [5000, 2600],
  ]) {
    const seen = new Uint8Array(box.w * box.h)
    for (const [x, y, w, h, toX, toY, toW, toH] of strips.rush(rush({ by, speed }), box)) {
      assert.ok(x >= 0 && y >= 0 && x + w <= box.w && y + h <= box.h)
      for (let v = toY; v < toY + toH; v++) for (let u = toX; u < toX + toW; u++) seen[v * box.w + u]++
    }
    assert.ok(seen.every((n) => n === 1))
  }
  assert.equal(strips.rush(rush(), box).length, 0)
})

test('Every maker hands on what it is given', () => {
  assert.equal(snow({ hush: true }).hush, true)
  assert.equal(snow().clear.length, 0)
  assert.equal(fogfield({ sight: 4 }).full, 17)
})

test('Snow that is asked for nothing more looks as it always did, and takes plots as well as circles', () => {
  const { shade, stays, fray, bond, written, bright } = snow()
  assert.deepEqual(
    { shade, stays, fray, bond, written, bright },
    { shade: 0, stays: 0, fray: 0, bond: false, written: 1, bright: 2 },
  )
  const calm = [
    { x: 0, y: 0, r: 40 },
    { left: 0, top: 0, right: 64, bottom: 64 },
  ]
  assert.deepEqual(snow({ clear: calm, shade: 0.8 }).clear, calm)
})

const view = { ox: 0, oy: 0, W: 320, H: 180 }
/** Shows effects that are there from the start, for so many frames; `each(w, frame)` may move her in between. */
function shown(page, effects, { reduced = false, frames = 1, each = null } = {}) {
  const her = { x: 100, y: 100, dir: 1 }
  const w = { time: 1, reduced, hero: her, lights: [] }
  const zone = { x: 160, y: 180, w: 320, h: 180, kind: { screen: () => effects } }
  const show = screens()
  Object.assign(page.screen, { width: view.W, height: view.H })
  for (let n = 0; n < frames; n++) {
    page.copies.length = 0
    w.time += 1 / 60
    each?.(w, n)
    show(page.screen.getContext(), { wild: w, hero: her }, view, [], [zone])
  }
  return page.copies
}

test('With reduced motion nothing comes late, and a trail is one faint copy of her that stands still', () => {
  const page = slow()
  try {
    assert.ok(shown(page, [late()], { frames: 60 }).length > 0)
    assert.equal(shown(page, [late()], { frames: 60, reduced: true }).length, 0)
    const walk = ({ hero: her }) => (her.x += 2)
    assert.ok(shown(page, [trails()], { frames: 60, each: walk }).length > 1)
    const copies = shown(page, [trails()], { frames: 60, each: walk, reduced: true })
    assert.equal(copies.length, 1)
    assert.equal(copies[0].at(-1), 0.3)
    const still = shown(page, [trails()], { frames: 60, reduced: true })
    assert.equal(still.length, 0)
  } finally {
    page.end()
  }
})

test('Effects that need every pixel go to the graphics card together and come back once', () => {
  const page = slow()
  try {
    const counts = {}
    let plots
    const gl = new Proxy(
      {},
      {
        get: (_, name) =>
          /^[A-Z]/.test(name)
            ? name
            : (...call) => {
                counts[name] = (counts[name] ?? 0) + 1
                if (name === 'uniform4fv') plots = call[1]
                return call.length
              },
      },
    )
    const make = globalThis.document.createElement
    globalThis.document.createElement = (name) => {
      const image = make(name)
      const flat = image.getContext()
      return Object.assign(image, { getContext: (kind) => (kind === 'webgl2' ? gl : flat) })
    }
    const copies = shown(page, [swapped(), missing(), fourTones()])
    assert.equal(copies.length, 1)
    assert.equal(counts.texImage2D, 1)
    assert.equal(counts.drawArrays, 3)
    // Something else in between takes the picture back first.
    const both = shown(page, [snow(), fogfield(), fourTones()])
    assert.ok(both.length >= 3)
    assert.equal(counts.texImage2D, 3)
    // All sixteen plots without snow get there.
    const clear = Array.from({ length: 16 }, (_, n) => ({ left: n, top: 4, right: n + 9, bottom: 13 }))
    shown(page, [snow({ clear })])
    assert.equal(plots.length, 16 * 4)
    assert.deepEqual(plots.slice(-4), [15, 0, 24, 9])
  } finally {
    page.end()
  }
})
