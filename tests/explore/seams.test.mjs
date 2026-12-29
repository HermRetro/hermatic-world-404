import { test } from 'node:test'
import assert from 'node:assert/strict'
import { roads, width } from '../../src/explore/routes.js'
import { palette } from '../../src/explore/scenery/palettes.js'
import { daylight, distance, surroundings } from '../../src/explore/scenery/sky.js'

test('Both halves of every ridge and cavern agree at their common world coordinate', () => {
  const half = 192
  function edge(site, neighbour, side, night) {
    const p = palette(site, night)
    const q = palette(neighbour, night)
    const start = side > 0 ? site.right - width : site.left
    const origin = (start / width) * half * 2 + half
    const column = side * half
    const strokes = []
    // Ask each sheet for the same boundary column, including the
    // normally exclusive last pixel of the sheet to the west.
    const pen = (layer) => ({
      d(color, x, y, w, h) {
        strokes.push([layer, x + origin, y, w, h, color])
      },
    })
    distance(
      pen('floor'),
      p,
      side < 0 ? q : p,
      side > 0 ? q : p,
      origin,
      column,
      column + 1,
      half,
      pen('roof'),
    )
    return strokes
  }
  for (const { sites } of roads)
    for (let i = 1; i < sites.length; i++)
      for (const night of [false, true]) {
        const a = sites[i - 1]
        const b = sites[i]
        assert.deepEqual(edge(a, b, 1, night), edge(b, a, -1, night), a.id + ' to ' + b.id)
      }
})

test('The sky reaches half light at the actual edge of each district, including long shores', () => {
  for (const path of roads)
    for (const west of path.sites.slice(0, -1))
      for (const night of [false, true]) {
        const { a, b, u } = surroundings(path, west.right, night)
        assert.equal(a, palette(west, night))
        assert.equal(u, 0.5, a.id + ' to ' + b.id)
        const start = surroundings(path, west.right - width / 2, night)
        assert.equal(start.u, 0)
        assert.equal(start.b, b)
      }
})

test('No surface sun, stars or aurora bleed into the underground roads', () => {
  for (const path of roads.filter((path) => path.row > 0))
    for (const night of [false, true])
      for (let x = path.left; x <= path.right; x += width / 4) {
        const { a, b, u } = surroundings(path, x, night)
        const p = daylight(a, b, u)
        assert.equal(p.clear + p.stars + p.aurora, 0, a.id + ' to ' + b.id)
      }
})
