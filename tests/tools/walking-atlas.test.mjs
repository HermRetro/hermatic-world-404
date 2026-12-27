import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { checkpoint, references, restore } from '../../tools/atlas/walk-state.mjs'
import { walkSession } from '../../tools/atlas/walk-session.mjs'
import { walkArea, walkFrame } from '../../tools/atlas/walk.mjs'
import { changeWalk } from '../../tools/atlas/walk-patch.mjs'

const root = fileURLToPath(new URL('../..', import.meta.url))
const area = await walkArea({ root })

test('The walking bridge works as an optional layer over the old road', async () => {
  const { studioAtlas } = await import('../../tools/agent.mjs')
  const first = await studioAtlas({ root })
  if (!area) return assert.equal(first, undefined)
  assert.equal(first.groups[0].views.length, area.views.length)
  for (const spot of area.views) {
    assert.equal(first.frame(spot).walk, spot.walk)
    assert.equal(first.frame(spot).ascent, spot.ascent)
  }
  const ids = new Set([...area.views, ...area.objects].map(({ id }) => id))
  assert.equal(ids.size, area.views.length + area.objects.length)
  for (const entry of [...area.views, ...area.objects])
    for (const id of entry.links ?? []) assert.ok(ids.has(id), id)
})

if (area) {
  const routes = await import('../../src/explore/routes.js')
  const walk = await import('../../src/explore/walk.js')
  const copy = (v) => JSON.parse(JSON.stringify(v))
  const body = (ground) => ({
    ...walk.wander().hero,
    ground,
    x: ground.left ?? 0,
    y: ground.top ?? 0,
  })
  test('Picked terrain uses the complete collision contour and each climbing line has its own space', () => {
    for (const site of routes.districts.values()) {
      const floor = area.objects.find((o) => o.id === 'walk/' + site.id + '/floor')
      assert.deepEqual(floor.hitLine, site.floor.points)
      assert.deepEqual(floor.profile, site.heights.slice(1, -1))
      assert.equal(floor.scope, 'walk/' + site.id)
    }
    for (const route of routes.ascents ?? []) {
      const id = 'walk/' + route.bottom.site.id + '/climb'
      const line = area.objects.find((o) => o.id === id + '/line')
      assert.equal(line.scope, id)
      assert.deepEqual(line.hitLine, [
        [route.bottom.x, route.bottom.y],
        [route.bottom.x, route.cap.top],
      ])
    }
  })

  test('Terrain invalidation follows road seams and both ends of every climb', () => {
    for (const site of routes.districts.values()) {
      const item = area.views.find((view) => view.id === 'walk/' + site.id)
      const [first, next] = item.profile
      const height = first + (first > 0 || (first === 0 && next < 0) ? -1 : 1)
      const edit = changeWalk({ root, ProjectError: Error }, item, { heights: [[1, height]] })
      const affected = new Set([site.id])
      for (const other of site.path.sites)
        if (other.left === site.right || other.right === site.left) affected.add(other.id)
      for (const stop of site.stops) if (stop.climb) affected.add(stop.to.site.id)
      assert.equal(edit.onlyGroup, 'walk')
      assert.ok(edit.retain({ group: 'inside' }))
      assert.ok(area.views.some((view) => edit.retain(walkFrame(view))))
      for (const view of area.views)
        if (affected.has(view.walk)) assert.equal(edit.retain(walkFrame(view)), false, view.id)
    }
  })

  test('Every road and climbing surface round-trips through JSON with its object identity', () => {
    const { names } = references(routes)
    for (const path of routes.roads)
      for (const ground of path.geometry) assert.ok(names.has(ground), ground.id)
    const session = walk.wander()
    for (const route of routes.ascents ?? []) {
      for (const ground of [...route.geometry, route.line]) assert.ok(names.has(ground), ground.id)
    }
    for (const ground of names.keys()) {
      if (!ground.site) continue
      const game = {
        ...session,
        hero: body(ground),
        site: ground.site,
        checkpoint: body(ground),
        climb: ground.climb,
        landing: { site: ground.site, x: 5, at: 0 },
      }
      if (ground.id === 'slope') game.hero.takeoff = ground
      const state = checkpoint(routes, game, {})
      assert.ok(JSON.stringify(state).length < 2000)
      const result = restore(routes, copy(state))
      assert.ok(result.hero.ground === ground)
      assert.ok(result.hero.takeoff === game.hero.takeoff)
      assert.ok(result.checkpoint.ground === ground)
      assert.ok(result.climb === (game.climb ?? null))
      assert.ok(result.landing.site === ground.site)
    }
    const state = checkpoint(routes, session, {})
    state.hero.ground = 'unknown'
    assert.throws(() => restore(routes, state), /changed/)
  })

  test('Every camera starts, jumps, records, reloads and reproduces the exact next 240 ticks', () => {
    for (const spot of area.views) {
      const session = walkSession(routes, walk, spot, spot)
      if (spot.ascent) {
        assert.equal(session.game.climb?.name, spot.ascent)
        assert.ok(session.location().at.startsWith(spot.scope))
      }
      const go = (i) => session.step({ right: i % 120 < 90, jump: i % 103 === 0, up: !!spot.ascent })
      for (let i = 0; i < 100; i++) go(i)
      const state = copy(session.save())
      const run = () => {
        for (let i = 100; i < 340; i++) go(i)
        return copy(session.save())
      }
      const expected = run()
      session.load(state)
      assert.deepEqual(run(), expected, spot.id)
    }
  })

  test('Rise, descend and resume on every climbing line, including stops in midair', () => {
    for (const route of routes.ascents ?? []) {
      for (const up of [true, false]) {
        const start = up ? route.bottom : route.top
        const session = walkSession(routes, walk, start, { walk: start.site.id })
        assert.equal(walk.contact(session.game)?.climb?.name, route.name)
        const hold = () => session.step({ up, down: !up })
        for (let i = 0; i < 200; i++) hold()
        assert.equal(session.game.climb?.name, route.name)
        const saved = copy(session.save())
        for (let i = 0; i < 90; i++) hold()
        session.load(saved)
        for (let i = 0; i < 60; i++) session.step({})
        assert.equal(session.location().y, saved.hero.y)
        for (let i = 0; i < 2500 && session.game.climb; i++) hold()
        assert.equal(session.game.climb, null)
        assert.equal(session.game.site.id, start.to.site.id)
      }
    }
  })
}
