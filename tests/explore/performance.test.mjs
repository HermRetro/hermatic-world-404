import { test } from 'node:test'
import assert from 'node:assert/strict'
import { slow } from '../helpers/slow.mjs'
import { districts } from '../../src/explore/routes.js'
import { terrain } from '../../src/explore/terrain.js'
import { wander } from '../../src/explore/walk.js'
import { wilds } from '../../src/explore/wilds/view.js'
import { imageCache, advance } from '../../src/explore/scenery/cache.js'
import { palette } from '../../src/explore/scenery/palettes.js'
import { pinewood } from '../../src/explore/scenery/pinewood.js'
import { vault } from '../../src/explore/scenery/vaults.js'
import { speed } from '../../src/explore/scenery/near/strip.js'

test('Image eviction accounts for pixel area, replacement and backtracking', () => {
  const item = (width) => ({ image: { width, height: 2 } })
  const cache = imageCache(32)
  const a = cache.put('a', item(1))
  cache.put('b', item(2))
  assert.equal(cache.get('a'), a)
  cache.put('c', item(3))
  assert.equal(cache.get('b'), undefined)
  assert.equal(cache.get('a'), a)
  cache.put('c', item(1))
  cache.put('d', item(2))
  cache.put('huge', item(5))
  assert.equal(cache.get('huge'), undefined)
  assert.equal(cache.get('a'), a)
})

test('A prefetch stops at its deadline and a visible request finishes the same work', (t) => {
  const clock = slow({ price: 1 })
  t.after(clock.end)
  function* paint() {
    for (let i = 0; i < 4; i++) yield clock.spend()
    return 'complete'
  }
  const work = paint()
  assert.equal(advance(work, 1.5), undefined)
  assert.equal(clock.now(), 2)
  assert.equal(advance(work), 'complete')
  assert.equal(clock.now(), 4)
})

test('A cold arrival draws contiguous, reusable strips in either direction and palette', (t) => {
  const view = slow()
  t.after(view.end)
  const ctx = view.screen.getContext('2d')
  ctx.canvas.width = 569
  ctx.canvas.height = 320
  const site = districts.get('whispering-pines')
  const x = site.right - 740
  const ground = terrain()
  function paint(ox, night) {
    view.copies.length = 0
    ground.paint(ctx, site.path, ox, -224, ctx.canvas.width, night, 0)
    const tiles = view.copies.filter(([image]) => image.pixels && image.height > 320)
    let end = tiles[0][1]
    assert.ok(end <= 0)
    for (const [image, left] of tiles) {
      assert.ok(image.width <= 512)
      assert.equal(left, end)
      end += image.width
    }
    assert.ok(end >= ctx.canvas.width)
    return tiles.map(([image]) => image)
  }
  const day = paint(x, false)
  const night = paint(x, true)
  assert.notDeepEqual(day[0].pixels, night[0].pixels)
  paint(x + 420, false)
  const back = paint(x, false)
  for (const [i, tile] of day.entries()) assert.equal(back[i], tile)
  const fresh = terrain()
  fresh.prepare({ site, x, y: 0 }, false)
  view.copies.length = 0
  fresh.paint(ctx, site.path, x, -224, ctx.canvas.width, false, 0)
  const rebuilt = view.copies.filter(([image]) => image.pixels && image.height > 320)
  for (const [i, tile] of day.entries()) assert.deepEqual(rebuilt[i][0].pixels, tile.pixels)
})

test('The far end of the forest needs only local moss and no western cave artwork', (t) => {
  const view = slow()
  t.after(view.end)
  const ctx = view.screen.getContext('2d')
  ctx.canvas.width = 569
  ctx.canvas.height = 320
  const site = districts.get('whispering-pines')
  const p = palette(site, false)
  const west = site.walks.find((w) => w.trail === 'Needle Hollow')
  const draw = vault(west, p)
  const made = []
  const create = document.createElement
  document.createElement = () => {
    const image = create()
    made.push(image)
    return image
  }
  draw(ctx, site.right - 740, -224, ctx.canvas.width, 0)
  assert.equal(made.length, 0)
  const forest = pinewood(p, site, speed)
  forest(ctx, -Math.round((site.right - site.left - 740) * speed), 224, 0)
  assert.ok(view.copies.length > 0)
  assert.ok(made.every((image) => image.width <= 512))
  draw(ctx, west.left, Math.floor(west.support.top), ctx.canvas.width, 0)
  assert.ok(made.some((image) => image.width === west.right - west.left + 1))
})

test('The skeleton and root clusters are reused while their lights and wildlife move', (t) => {
  const view = slow()
  t.after(view.end)
  const ctx = view.screen.getContext('2d')
  for (const [id, key] of [
    ['shore', 'whale'],
    ['amber', 'orchard'],
    ['burrows', 'nursery'],
  ]) {
    const site = districts.get(id)
    const cut = site.passages.find((p) => p.id === key)
    const floor = cut.steps.find((w) => w.site === site && w.left + 7 < w.right)
    const x = Math.round((floor.left + floor.right) / 2)
    const save = { id, x: x - site.left, trail: floor.trail, foot: floor.id, finds: ['imprint-' + key] }
    const g = wander({ getItem: () => JSON.stringify(save) })
    assert.equal(g.under, key)
    function frame(time) {
      view.copies.length = 0
      view.screen.calls.length = 0
      wilds(ctx, g, x - 284, Math.round(g.hero.y) - 224, 569, 320, time)
      const images = view.copies.map(([image]) => image).filter((image) => image.pixels)
      return { images, calls: view.screen.calls.slice() }
    }
    const first = frame(0)
    const next = frame(1)
    // These views took 70k–155k calls before caching. Leave room for new details.
    assert.ok(next.calls.length < 20000, cut.name + ' drew ' + next.calls.length + ' operations')
    assert.ok(first.images.length > 0)
    assert.equal(next.images.length, first.images.length)
    for (const [i, image] of next.images.entries()) assert.equal(image, first.images[i])
    assert.notDeepEqual(next.calls, first.calls)
  }
})
