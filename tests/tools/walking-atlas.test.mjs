import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  existsSync,
  unlinkSync,
  rmdirSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkpoint, references, restore } from '../../tools/atlas/walk-state.mjs'
import { walkSession } from '../../tools/atlas/walk-session.mjs'
import { walkArea, walkFrame } from '../../tools/atlas/walk.mjs'
import { inspectWalk, testWalk } from '../../tools/atlas/walking-atlas.mjs'
import { origins } from '../../tools/atlas/walk-source.mjs'
import {
  controlPoints,
  districtProfile,
  heightAt,
  terrainProfile,
} from '../../tools/atlas/walk-profile.mjs'
import { changeWalk } from '../../tools/atlas/walk-patch.mjs'

const root = fileURLToPath(new URL('../..', import.meta.url))
const tracked = new Map()
const area = await walkArea({ root, track: (file, options) => tracked.set(file, options) })

test('The walking profile opts into exact content checks even before the first route exists', () => {
  assert.deepEqual(tracked.get(join(root, 'src/explore/routes.js')), { content: true })
})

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

test('A returning cable handle refers to its route without embedding the district', () => {
  const site = { id: 'post', floor: {}, stops: [], walks: [] }
  site.cable = { site }
  const routes = { districts: new Map([[site.id, site]]) }
  const game = {
    site,
    hero: { ground: null },
    checkpoint: { ground: site.floor },
    seen: new Set([site.id]),
    reel: { line: site.cable, x: 87, y: 19, at: 5, duration: 0.4 },
  }
  const saved = JSON.parse(JSON.stringify(checkpoint(routes, game, {})))
  assert.equal(saved.reel.line, 'post/cable')
  assert.deepEqual(restore(routes, saved).reel, game.reel)
  saved.reel.line = 'gone/cable'
  assert.throws(() => restore(routes, saved), /changed/)
  delete saved.reel
  assert.equal(restore(routes, saved).reel, undefined)
})

test('Multiline route names point to their declarations, including duplicates on other roads', () => {
  const source = 'src/explore/routes.js'
  const origin = origins(
    [
      'road(-1, 2, district("bay", "Bay", [2,3]))',
      '// walk("bay", "Pier", 7)',
      'walk("river", "Pier", 5)',
      'walk(',
      '  "bay",',
      '  "Pier", 10)',
      'ascent("haul", "Cliff")',
      'gallerySteps(walk("mines", "Stone", 3), 7, [])',
      'const quayWalk = quay("falls", "Dock", 4)',
    ].join('\n'),
    source,
  )
  assert.equal(origin('district', 'bay'), source + ':1')
  assert.equal(origin('walk', 'river', 'Pier'), source + ':3')
  assert.equal(origin('walk', 'bay', 'Pier'), source + ':4')
  assert.equal(origin('ascent', 'Cliff'), source + ':7')
  assert.equal(origin('walk', 'mines', 'Stone'), source + ':8')
  assert.equal(origin('walk', 'falls', 'Dock'), source + ':9')
  assert.equal(origin('walk', 'bay', 'Grove'), source)
})

test('Editing a height preserves irregular distances, seam elevations and the original spacing', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'walking-profile-'))
  const src = join(dir, 'src')
  const folder = join(src, 'explore')
  const path = join(folder, 'routes.js')
  mkdirSync(folder, { recursive: true })
  t.after(() => {
    if (existsSync(path)) unlinkSync(path)
    rmdirSync(folder)
    rmdirSync(src)
    rmdirSync(dir)
  })
  const curved = 'road(0, 1, -290, district("cape", "Cape", [[131,-305], [290, -317], [460,-302],]))'
  const level = 'road(1, 1, district("cape", "Cape", [12, 7, -2]))'
  const host = { root: dir, ProjectError: Error }
  const site = {
    left: -460,
    profile: [
      [131, -305],
      [290, -317],
      [460, -302],
    ],
    floor: { surface: () => -290 },
  }
  const target = { walk: 'cape', ...terrainProfile(site) }
  assert.deepEqual(target.adjusted, [
    [1, -290],
    [2, -290],
  ])
  assert.deepEqual(heightAt(site, -329, -292), { heights: [[1, -307]] })
  assert.ok(inspectWalk({ objects: [] }, target).some((line) => line.includes('1:-290 2:-290')))
  const edit = (heights) => changeWalk(host, target, { heights })
  writeFileSync(path, curved)
  const draft = edit([
    [2, -309],
    [1, -312],
  ])
  const revised = curved.replace('-317', '-309').replace('-305', '-312')
  assert.equal(draft.source.after, revised)
  assert.deepEqual(draft.draft.walk.heights, [
    [131, -312],
    [290, -309],
    [460, -302],
  ])
  assert.deepEqual(draft.reverse.before, [
    [2, 290, -317],
    [1, 131, -305],
  ])
  assert.deepEqual(draft.reverse.after, [
    [2, 290, -309],
    [1, 131, -312],
  ])
  assert.equal(readFileSync(path, 'utf8'), curved)
  assert.throws(() => edit([[3, -306]]), /interior/)
  assert.throws(() => edit([[1, 5]]), /grade/)
  writeFileSync(path, revised)
  const result = changeWalk(
    host,
    { ...target, profile: [-312, -309], knots: [[0, -290], ...draft.draft.walk.heights] },
    draft.reverse.patch,
  )
  assert.equal(result.source.after, curved)
  writeFileSync(path, curved.replace('131', '135'))
  assert.throws(() => edit([[2, -320]]), /changed/)
  writeFileSync(path, curved.replace('-305', '-300 - 5'))
  assert.throws(() => edit([[2, -320]]), /literal/)
  const quay = 'road(0, 1, 0, district("cape", "Cape", [[90,0],[120,35],[240,10],[390,0]]))'
  const bank = (profile) => ({
    walk: 'cape',
    ...terrainProfile({ ...site, profile, floor: { surface: () => 0 } }),
  })
  const steep = bank([
    [90, 0],
    [120, 35],
    [240, 10],
    [390, 0],
  ])
  writeFileSync(path, quay)
  assert.throws(() => changeWalk(host, steep, { heights: [[2, 36]] }), /steep span/)
  assert.throws(() => changeWalk(host, steep, { heights: [[1, 15]] }), /steep span/)
  const shift = changeWalk(host, steep, {
    heights: [
      [1, 4],
      [2, 39],
      [3, 12],
    ],
  })
  writeFileSync(path, shift.source.after)
  assert.equal(changeWalk(host, bank(shift.draft.walk.heights), shift.reverse.patch).source.after, quay)
  writeFileSync(path, quay)
  const local = changeWalk(host, steep, { heights: [[3, 12]] })
  assert.equal(local.source.after, quay.replace('240,10', '240,12'))
  writeFileSync(path, level)
  const legacy = { walk: 'cape', ...terrainProfile({ left: 130, heights: [0, 12, 7, -2, 0] }) }
  const change = changeWalk(host, legacy, { heights: [[2, -12]] })
  assert.equal(change.source.after, level.replace(' 7', ' -12'))
  assert.deepEqual(change.draft.walk.heights, [12, -12, -2])
  assert.deepEqual(change.reverse.before, [[2, 7]])
})

if (area) {
  const routes = await import('../../src/explore/routes.js')
  const walk = await import('../../src/explore/walk.js')
  const traversal = [...routes.districts.values()].some((s) => s.wheel)
    ? await import('../../src/explore/traversal.js')
    : undefined
  const copy = (v) => JSON.parse(JSON.stringify(v))
  const body = (ground) => ({
    ...walk.wander().hero,
    ground,
    x: ground.left ?? 0,
    y: ground.top ?? 0,
  })
  test('Picked terrain uses the complete collision contour and each climb has its own space', () => {
    for (const site of routes.districts.values()) {
      const floor = area.objects.find((o) => o.id === 'walk/' + site.id + '/floor')
      assert.deepEqual(floor.hitLine, site.floor.points)
      const literal = districtProfile(site)
      assert.deepEqual(floor.profile, site.profile ? literal.slice(0, -1).map(([, y]) => y) : literal)
      if (site.reach) {
        assert.deepEqual(literal.at(-1), [site.reach.left, site.reach.y])
        assert.equal(floor.knots.at(-1)[0], site.right - site.left)
      }
      const generated = site.reach?.left ?? (site.town?.start || site.journey?.start || Infinity)
      if (generated < Infinity) assert.equal(literal.at(-1)[0], generated)
      const points = controlPoints(site)
      for (const [i, [offset, height]] of points.entries()) {
        if (!i || i === points.length - 1) continue
        const x = site.left + offset
        const y = site.floor.surface(x)
        if (site.profile) {
          assert.deepEqual(floor.knots[i], [offset, height])
          const actual = floor.adjusted?.find(([index]) => index === i)?.[1] ?? height
          assert.equal(actual, Math.round(y * 100) / 100 || 0)
        }
        if (offset >= generated) assert.equal(heightAt(site, x, y - 2), undefined)
        else assert.deepEqual(heightAt(site, x, y - 2), { heights: [[i, height - 2]] })
      }
      assert.equal(floor.scope, 'walk/' + site.id)
    }
    for (const route of routes.ascents ?? []) {
      const id = 'walk/' + route.bottom.site.id + '/climb'
      const line = area.objects.find((o) => o.id === id + '/line')
      if (!route.line) {
        assert.equal(line, undefined)
        const items = area.objects.filter((o) => o.scope === id)
        for (const [i, step] of route.perches.entries())
          assert.deepEqual(items.find((o) => o.id === id + '/ledge-' + (i + 1)).hitLine, step.points)
        assert.deepEqual(items.find((o) => o.kind === 'lookout').hitLine, route.lookout.points)
        continue
      }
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
      // Use a movable interior point. Some roads start on a fixed
      // cornice whose steep grade cannot change at just one end.
      const index = item.knots.findIndex(
        ([x, y], i, knots) =>
          i > 0 &&
          i <= item.profile.length &&
          [knots[i - 1], knots[i + 1]].every(([u, v]) => Math.abs(y - v) + 1 <= Math.abs(x - u) * 0.75),
      )
      assert.ok(index > 0, site.name)
      const heights = [[index, item.profile[index - 1] + 1]]
      const edit = changeWalk({ root, ProjectError: Error }, item, { heights })
      const draft = edit.draft.walk.heights
      assert.equal(draft.length, districtProfile(site).length)
      assert.deepEqual(draft.at(-1), districtProfile(site).at(-1))
      assert.deepEqual(draft[index - 1], [item.knots[index][0], heights[0][1]])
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
      for (const ground of route.geometry) assert.ok(names.has(ground), ground.id)
      if (route.line) assert.ok(names.has(route.line))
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

  if (existsSync(join(root, 'src/explore/inside/rooms.js')))
    test('Rewind restores the sorting office on the Millrace and the postcard in hand', async () => {
      const office = routes.lake.buildings.find((b) => b.id === 'office')
      const floor = office.floors[0]
      const x = office.left + 525
      const session = await testWalk({ walk: office.site.id }, { x, y: floor.surface(x) })
      session.step({ use: true })
      const saved = copy(session.save())
      assert.ok(JSON.stringify(saved).length < 2000)
      assert.deepEqual(saved.finds, ['card'])
      const run = () => {
        session.step({ use: true })
        session.step({ jump: true, held: true })
        for (let i = 0; i < walk.rate; i++) session.step({ right: true })
        return copy(session.save())
      }
      const expected = run()
      session.load(saved)
      assert.ok(session.game.hero.ground === floor)
      assert.ok(session.game.checkpoint.ground === floor)
      assert.ok(session.game.finds.has('card'))
      assert.equal(session.game.reading, true)
      assert.deepEqual(run(), expected)
      assert.throws(
        () => session.load({ ...saved, hero: { ...saved.hero, ground: 'removed' } }),
        /changed/,
      )
    })

  test('Every camera starts, jumps, records, reloads and reproduces the exact next 240 ticks', () => {
    for (const spot of area.views) {
      const session = walkSession(routes, walk, spot, spot, {}, traversal)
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

  test('Rise, descend and resume on every climb, including stops in midair', async () => {
    for (const route of routes.ascents ?? []) {
      for (const up of [true, false]) {
        const start = up ? route.bottom : route.top
        const session = walkSession(routes, walk, start, { walk: start.site.id })
        assert.equal(walk.contact(session.game)?.climb?.name, route.name)
        if (!route.line) {
          const { climbInputs } = await import('../../tools/walk-world.mjs')
          const rehearsal = walkSession(routes, walk, start, { walk: start.site.id })
          const { actions } = climbInputs(rehearsal.game, route, up, true)
          assert.equal(session.prompt().text, (up ? 'Space' : 'S') + ' · ' + start.name)
          let flags = 0,
            resumed = false
          for (const { keys, frames } of actions)
            for (let i = 0; i < frames * 2; i++) {
              const input = {
                left: !!(keys & 1),
                right: !!(keys & 2),
                jump: !!(keys & 4) && !(flags & 4),
                held: !!(keys & 4),
                down: !!(keys & 16),
              }
              session.step(input)
              flags = keys
              if (resumed || !session.game.climb || session.game.hero.ground) continue
              const saved = copy(session.save())
              for (let j = 0; j < 90; j++) session.step({})
              session.load(saved)
              assert.deepEqual(copy(session.save()), saved)
              resumed = true
            }
          assert.ok(resumed)
          assert.equal(session.game.climb, null)
          assert.equal(session.game.site.id, start.to.site.id)
          continue
        }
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

  if (walk.onCeiling)
    test('Ceiling cameras start on the inverted path and resume a fall back to the ceiling', async () => {
      for (const site of routes.districts.values()) {
        if (!site.ceiling) continue
        const { deck, left, right } = site.ceiling
        const id = 'walk/' + site.id
        const item = area.objects.find((o) => o.id === id + '/ceiling')
        assert.deepEqual(item.hitLine, deck.points)
        const prefix = id + '/trail-' + (site.walks.indexOf(deck) + 1) + '-'
        const views = area.views.filter((v) => v.id.startsWith(prefix))
        assert.ok(views.length)
        for (const spot of views) {
          assert.ok(spot.y > deck.surface(spot.x))
          const session = await testWalk(spot, spot, {})
          assert.ok(session.game.hero.ground === deck)
          const y = session.game.hero.y
          session.step({ jump: true, held: true })
          for (let i = 0; i < 12; i++) session.step({ held: true })
          assert.ok(session.game.hero.y > y)
          const state = copy(session.save())
          const land = () => {
            for (let i = 0; i < walk.rate; i++) session.step({})
            assert.ok(session.game.hero.ground === deck)
            return copy(session.save())
          }
          const expected = land()
          session.load(state)
          assert.deepEqual(land(), expected)
        }
        for (const [x, boundary] of [
          [deck.left, left],
          [deck.right, right],
        ]) {
          const session = await testWalk(item, { x, y: deck.surface(x) }, {})
          assert.equal(session.game.hero.x, boundary)
        }
      }
    })

  if (traversal)
    test('Cables, wheel rides, springs and obstacle starts survive a Studio rewind', async () => {
      const at = async (site, kind, reduced = false) => {
        const item = area.objects.find((o) => o.id === 'walk/' + site.id + '/' + kind)
        assert.ok(item, site.id + ' ' + kind)
        return testWalk(item, item, { reduced })
      }
      const ticks = (session, n, input = {}) => {
        for (let i = 0; i < n; i++) session.step(input)
      }
      const replay = (session) => {
        const frame = copy(session.save())
        assert.ok(JSON.stringify(frame).length < 2000)
        ticks(session, 80)
        const expected = copy(session.save())
        session.load(frame)
        ticks(session, 80)
        assert.deepEqual(copy(session.save()), expected)
        session.load(frame)
      }
      for (const site of routes.districts.values()) {
        for (const [i, ridge] of site.obstacles.entries())
          for (const [j, piece] of ridge.pieces.entries()) {
            const id = 'ridge-' + (i + 1) + '-' + (j + 1)
            const session = await at(site, id)
            assert.ok(session.game.hero.ground === piece, site.id + ' ' + id)
            assert.deepEqual(
              area.objects.find((o) => o.id === 'walk/' + site.id + '/' + id).hitLine,
              piece.points,
            )
            if (piece.solid) {
              const under = walkSession(
                routes,
                walk,
                { x: session.game.hero.x, y: site.floor.surface(session.game.hero.x) },
                { walk: site.id },
              )
              assert.ok(under.game.hero.ground === piece, site.id + ' ' + id)
            }
          }
        if (site.cable) {
          const session = await at(site, 'cable')
          assert.ok(walk.contact(session.game) === site.cable)
          session.step({ use: true })
          // The handle first lifts its passenger at the post. Release
          // during travel, once the empty runner has a distance to reel in.
          const start = site.cable.x
          for (let i = 0; i < walk.rate * 2 && session.game.hero.x < start + 12; i++) session.step({})
          assert.ok(session.game.hero.x >= start + 12, site.id + ' cable never left its post')
          replay(session)
          assert.ok(session.game.cable.line === site.cable)
          if (traversal.runner) {
            const riding = copy(session.save())
            session.step({ jump: true })
            ticks(session, 5)
            const handle = traversal.runner(session.game, site.cable)
            assert.notEqual(handle.x, site.cable.x)
            replay(session)
            assert.ok(session.game.reel.line === site.cable)
            assert.deepEqual(traversal.runner(session.game, site.cable), handle)
            session.load(riding)
          }
          ticks(session, walk.rate * 7)
          assert.ok(session.game.hero.ground === site.cable.to.ground)
          replay(session)
        }
        if (site.spring) {
          const session = await at(site, 'spring')
          session.step({ jump: true, held: true })
          ticks(session, 18, { held: true })
          replay(session)
          assert.ok(session.game.bounce.pad === site.spring)
        }
        if (site.wheel)
          for (const reduced of [false, true]) {
            const session = await at(site, 'wheel', reduced)
            const hero = session.game.hero
            for (let n = 0; n < 6 && hero.ground === site.floor; n++) {
              session.step({ jump: true, held: true })
              for (let j = 0; j < walk.rate * 2 && !hero.ground; j++) session.step({ held: true })
              if (hero.ground === site.floor) ticks(session, 23)
            }
            assert.equal(hero.ground.id, 'bucket', site.id)
            ticks(session, 45)
            const { index } = hero.ground
            replay(session)
            assert.equal(session.game.hero.ground.index, index)
            session.step({ jump: true, held: true })
            const { time } = session.game.checkpoint.ground
            if (time !== undefined) assert.equal(time, session.game.rotation)
            ticks(session, 14, { held: true })
            if (time !== undefined && !reduced) {
              const state = copy(session.save())
              assert.equal(state.checkpoint.ground.time, time)
              assert.ok(state.rotation > time)
              // Earlier games stored the phase on the checkpoint.
              const earlier = copy(state)
              earlier.checkpoint.rotation = time
              delete earlier.checkpoint.ground.time
              session.load(earlier)
              assert.equal(session.game.checkpoint.ground.time, time)
              session.load(state)
            }
            replay(session)
            walk.returnToPath(session.game)
            assert.equal(session.game.hero.ground.id, 'bucket')
            if (time !== undefined) assert.equal(session.game.hero.ground.time, time)
            const changed = copy(session.save())
            changed.hero.ground.index = 7
            assert.throws(() => session.load(changed), /platform/)
          }
      }
    })
}
