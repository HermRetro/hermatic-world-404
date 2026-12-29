import assert from 'node:assert/strict'
import { test } from 'node:test'
import { existsSync } from 'node:fs'
import { floorCameras, previewPoint } from '../../tools/atlas/walk-cameras.mjs'
import { inspectWalk, walkPoint } from '../../tools/atlas/walking-atlas.mjs'

function covered(site) {
  const views = floorCameras(site)
  const { left, right, floor } = site
  const keys = new Set(views.map((v) => v.key))
  assert.equal(keys.size, views.length)
  for (const k of ['', 'west', 'east']) assert.ok(keys.has(k))
  assert.equal(views.find((v) => !v.key).x, (left + right) / 2)
  for (let x = left; x < right; x++) {
    const y = floor.surface(x)
    const ok = views.some((v) => x >= v.x - 320 && x < v.x + 320 && y >= v.y - 120 && y <= v.y + 144)
    if (!ok) assert.fail('Missing ground or player at ' + x + ',' + y + ' in ' + site.id)
  }
  return views
}

test('Atlas covers long roads, uneven spans, deep valleys and old three-screen districts', () => {
  for (const n of [480, 640, 850, 1771, 1920, 1921, 2608, 5760, 19120]) {
    const left = -1980,
      right = left + n
    const floor = {
      surface: () => -75,
      points: [
        [left, -75],
        [right, -75],
      ],
    }
    const flat = covered({ id: 'plain', left, right, floor })
    if (n === 1920 || n === 5760) assert.equal(flat.length, n / 640)
    const surface = (x) => Math.abs(((x - left) % 960) - 480) * 0.9 - 140
    const points = []
    for (let x = left; x < right; x += 480) points.push([x, surface(x)])
    points.push([right, surface(right)])
    covered({ id: 'hills', left, right, floor: { surface, points } })
  }
})

test('A long profile can be inspected and edited from either end with bounded replies', () => {
  const area = { objects: [] }
  const knots = Array.from({ length: 101 }, (_, i) => [i * 100, i])
  const item = {
    walk: 'cape',
    scope: 'walk/cape',
    origin: -1000,
    knots,
    profile: knots.slice(1, -1).map(([, y]) => y),
    x: 4000,
    y: -14,
  }
  const west = walkPoint(Error, item, -900, 0)
  const east = walkPoint(Error, item, 8900, 0)
  assert.throws(() => walkPoint(Error, item, 9200, 0), /nearby/)
  const [first] = inspectWalk(area, west),
    [last] = inspectWalk(area, east)
  assert.match(first, /1–16 of 99 .*100:1 /)
  assert.match(last, /84–99 of 99 .*9900:99 /)
  assert.ok(first.length < 300 && last.length < 300)
  const focus = previewPoint(
    east,
    new Map([
      [99, 99],
      [1, -19],
    ]),
  )
  assert.deepEqual([focus.x, focus.y], [-900, -9])
  assert.equal(previewPoint(west, new Map([[1, -19]])), west)
})

const url = new URL('../../src/explore/routes.js', import.meta.url)
if (existsSync(url))
  test('Every floor column in a playable walking district fits together with the traveller', async () => {
    const { districts } = await import(url)
    for (const site of districts.values()) covered(site)
  })
