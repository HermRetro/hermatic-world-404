import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ascents, crossings, districts, lake } from '../../src/explore/routes.js'
import { chart, marker, onChart, beside } from '../../src/explore/map.js'

function at(s) {
  return marker({ site: s.site, hero: s })
}

test('Every district can be pointed at and its neighbours follow the same road', () => {
  for (const site of districts.values()) {
    const middle = (site.left + site.right) / 2
    for (const x of [site.left, middle, site.right - 1]) {
      const pos = at({ site, x, y: site.floor.surface(x) })
      assert.equal(onChart(pos.x, pos.y)?.id, site.id)
    }
    for (const stop of site.stops) {
      const pos = at(stop)
      assert.equal(onChart(pos.x, pos.y)?.id, site.id)
    }
    const index = site.path.sites.indexOf(site)
    for (const [dir, d] of [
      ['left', -1],
      ['right', 1],
    ]) {
      const next = site.path.sites[index + d] ?? site
      assert.equal(beside(site, dir).id, next.id)
    }
  }
})

test('The relief follows the shoreline all the way to the eastern boundary', () => {
  const ground = (x) => at({ site: lake, x, y: lake.floor.surface(x) })
  const first = ground(lake.left)
  const last = ground(lake.right - 1)
  const columns = last.x - first.x + 1
  const dots = new Set()
  const ctx = {
    canvas: { width: 546, height: 220 },
    fillRect(x, y, w, h) {
      if (w === 1 && h === 1) dots.add(x + ',' + y)
    },
  }
  const hero = { x: lake.left, y: lake.floor.surface(lake.left) }
  chart(ctx, { site: lake, hero, seen: new Set([lake.id]) })
  for (let i = 0; i < columns; i++) {
    const x = lake.left + (i * (lake.right - lake.left)) / columns
    if (lake.obstacles.some((o) => x >= o.left && x <= o.right)) continue
    const pos = ground(x)
    assert.equal(pos.x, first.x + i)
    assert.ok(dots.has(pos.x + ',' + pos.y), 'No shoreline at ' + x)
  }
})

test('A pin follows the continuous road into each hall and up its platforms', () => {
  for (const site of districts.values()) {
    for (const hall of site.buildings) {
      const [floor, ...platforms] = hall.floors
      const position = (x, ground = floor) => at({ site, x, y: ground.surface(x) })
      const start = position(hall.left)
      let prev = start
      for (let x = hall.left + 1; x <= hall.right; x += 32) {
        const point = position(x)
        assert.ok(point.x >= prev.x && point.x <= prev.x + 1, hall.name)
        assert.ok(onChart(point.x, point.y) === site, hall.name)
        prev = point
      }
      assert.ok(prev.x > start.x, hall.name)
      if (!platforms.length) continue
      const top = platforms.reduce((a, b) => (a.top < b.top ? a : b))
      const x = (top.left + top.right) / 2
      const upper = position(x, top)
      assert.equal(upper.x, position(x).x)
      assert.ok(upper.y < position(x).y, hall.name)
      assert.ok(onChart(upper.x, upper.y) === site)
    }
  }
})

test('Finding a lookout adds a mark only at that place on the chart', () => {
  const seen = new Set(districts.keys())
  const width = 546
  const height = 223
  const draw = (finds) => {
    const dots = new Array(width * height)
    const ctx = {
      canvas: { width, height },
      fillRect(x, y, w, h) {
        for (let row = Math.max(0, y); row < Math.min(y + h, height); row++) {
          const start = row * width
          dots.fill(this.fillStyle, start + Math.max(0, x), start + Math.min(width, x + w))
        }
      },
    }
    const hero = { x: lake.left, y: lake.floor.surface(lake.left) }
    chart(ctx, { site: lake, hero, seen, finds })
    return dots
  }
  const undiscovered = draw(new Set())
  for (const site of districts.values()) {
    const r = site.reach
    if (!r?.discovery) continue
    const x = site.left + r.left + r.focus
    const surface = r.trail ? site.walks.find((w) => w.trail === r.trail) : site.floor
    const pin = at({ site, x, y: surface.surface(x) })
    const after = draw(new Set([site.id]))
    let changed = 0
    for (let i = 0; i < after.length; i++) {
      if (undiscovered[i] === after[i]) continue
      const dx = (i % width) - pin.x
      const dy = pin.y - Math.floor(i / width)
      assert.ok(Math.abs(dx) <= 3 && dy > 0 && dy <= 10, site.name)
      changed++
    }
    assert.ok(changed > 0, site.name)
  }
})

test('Climbing moves vertically on the map and each lookout branches off at its own height', () => {
  for (const r of ascents) {
    const start = at(r.bottom)
    const end = at(r.top)
    assert.equal(beside(r.bottom.site, 'up').id, r.top.site.id, r.name)
    assert.equal(beside(r.top.site, 'down').id, r.bottom.site.id, r.name)
    assert.equal(start.x, end.x, r.name)
    assert.ok(start.y > end.y, r.name)
    const { lookout } = r
    const plot = (x, y, ground) => marker({ site: r.bottom.site, hero: { x, y, ground }, climb: r })
    const shelf = plot(r.bottom.x, lookout.resting.top, lookout.resting)
    const perch = plot(lookout.end, lookout.surface(lookout.end), lookout)
    assert.equal(shelf.x, start.x)
    assert.ok(shelf.y > end.y && shelf.y < start.y)
    assert.equal(perch.y, shelf.y)
    assert.equal(Math.sign(perch.x - shelf.x), lookout.side)
  }
})

test('The island is across open sea at the surface and the keyboard reaches both shores', () => {
  const west = districts.get('crystal-caverns')
  const east = districts.get('shore')
  const a = at({ site: west, x: west.right - 1, y: 0 })
  const b = at({ site: east, x: east.left, y: 0 })
  assert.equal(a.y, b.y)
  assert.ok(b.x > a.x + 1)
  assert.equal(onChart((a.x + b.x) / 2, a.y), undefined)
  for (const origin of [east, west]) {
    const reached = new Set([origin])
    for (const site of reached) {
      for (const key of ['up', 'down', 'left', 'right']) reached.add(beside(site, key))
    }
    assert.equal(reached.size, districts.size, origin.id)
  }
})

test('A paused ride follows the same itinerary both ways, avoiding unrelated stops', () => {
  const journeys = crossings.filter(([a, b]) => a.site !== b.site)
  const stops = [...journeys.flat(), ...ascents.flatMap((r) => [r.bottom, r.top])]
  const ride = (from, progress) => marker({ site: from.site, hero: from, trip: { from, progress } })
  for (const [a, b] of journeys) {
    const others = stops.filter((s) => s.site !== a.site && s.site !== b.site).map(at)
    assert.deepEqual(ride(a, 1), at(b))
    assert.deepEqual(ride(b, 1), at(a))
    let last = at(a)
    for (let i = 1; i <= 128; i++) {
      const p = ride(a, i / 128)
      assert.deepEqual(p, ride(b, 1 - i / 128), a.vista)
      assert.ok(Math.hypot(p.x - last.x, p.y - last.y) < 4, a.vista)
      for (const other of others) assert.ok(Math.hypot(p.x - other.x, p.y - other.y) > 6, a.vista)
      last = p
    }
  }
})
