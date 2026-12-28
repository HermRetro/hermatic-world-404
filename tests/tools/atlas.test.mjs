import assert from 'node:assert/strict'
import { test, before } from 'node:test'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createAtlas } from '../../tools/agent.mjs'
import { profiles } from '../../tools/atlas/walk-source.mjs'
import { sources } from '../../tools/atlas/sources.mjs'
import { changeTiles } from '../../tools/atlas/tiles.mjs'
import { lands } from '../../src/lands/places.js'
import { rowsOf } from '../../src/lands/kit/tiles.js'
import { plansOf } from '../../tools/lands/read.mjs'
import { playtest } from '../helpers/playtest.mjs'

const root = fileURLToPath(new URL('../..', import.meta.url))
let model
before(async () => {
  model = await createAtlas({ root, ProjectError: Error })
  for (const area of model.groups)
    for (const point of [...area.views, ...(area.objects ?? [])]) point.group = area.id
})
const group = (id) => model.groups.find((area) => area.id === id)
const find = (id) =>
  model.groups.flatMap((a) => [...a.views, ...(a.objects ?? [])]).find((item) => item.id === id)

test('Studio centers each interior and voyage without changing the normal camera', () => {
  for (const area of model.groups)
    for (const item of area.views) {
      const frame = model.frame(item)
      const local = model.studioFrame(item)
      if (area.id === 'inside' || area.id === 'voyage') {
        assert.deepEqual(local, { ...frame, local: true, panorama: false })
        assert.deepEqual(model.frame(item), frame)
      } else assert.equal(local, undefined)
    }
})

test('Free cameras use the painted room, crossing and walking bounds for pixel picks', () => {
  const attic = find('inside/attic')
  const { bounds } = model.point(group('inside'), attic, 230, -146)
  assert.equal(bounds.left, attic.bounds.left)
  assert.equal(bounds.top, -306)
  for (const area of [group('inside'), group('voyage')])
    for (const item of area.objects) {
      const { left, right, top, bottom } = item.bounds
      assert.deepEqual([right - left, bottom - top], [640, 320])
      assert.ok(left <= item.x && item.x < right && top <= item.y && item.y < bottom, item.id)
    }
  const coast = find('voyage/coast')
  for (const [x, left] of [
    [80, 0],
    [412, 124],
    [729, 409],
    [1355, 800],
  ]) {
    const point = model.point(group('voyage'), coast, x, 175)
    assert.deepEqual(point.bounds, { left, right: left + 640, top: 0, bottom: 320 })
  }
  assert.equal(coast.bounds.right, 1440)
  if (group('walk')) {
    const start = find('walk/sunset-lake')
    const target = model.point(group('walk'), start, start.x + 10, start.y - 7)
    assert.equal(target.bounds, undefined)
    const { x, y, width, height } = model.frame(target)
    assert.deepEqual([x, y, width, height], [start.x + 10, start.y - 7, 640, 320])
  }
})

test('A renderer-free atlas keeps all target positions and reconstructs old-road outcomes', async () => {
  const light = await createAtlas({ root, ProjectError: Error, testing: true })
  const positions = ({ groups }) =>
    groups.flatMap((g) => [
      g.id,
      ...[...g.views, ...(g.objects ?? [])].map(({ id, x, y, scope }) => [id, x, y, scope]),
    ])
  assert.deepEqual(positions(light), positions(model))
  for (const id of ['spawn', 'waterworks/4,2', 'inside/attic', 'voyage/coast']) {
    const item = find(id)
    const start = { at: id, x: item.x, y: item.y, hour: 12 }
    const settings = { items: ['lens'], flags: [], mode: 'here' }
    const session = await light.session(item, start, settings)
    const first = session.save()
    assert.ok(first.result.found.includes('item:lens'), id)
    for (let i = 0; i < 56; i++) session.step({ right: i < 40, jump: i === 2, held: i < 24 })
    const snap = JSON.parse(JSON.stringify(session.save()))
    const location = session.location()
    assert.ok(Number.isFinite(location.x) && Number.isFinite(location.y))
    session.load(first)
    assert.deepEqual(session.save(), first)
    session.load(snap)
    assert.deepEqual(session.location(), location)
    assert.deepEqual(session.save(), snap)
    for (const runs of [[0, 1], [1], [1, -1], [1, 999999], [432001, 0], [1.5, 0]])
      assert.throws(() => session.load({ runs }), /Invalid route/)
    assert.deepEqual(session.save(), snap)
  }
})

test('Only private walking sources allow a refresh to skip the old road', async () => {
  const imageArea = await model.imageInputs()
  const id = group('walk')?.id
  assert.equal(imageArea('src/explore/routes.js'), id)
  assert.equal(imageArea('src/explore/scenery/near/woodland.js'), id)
  for (const path of ['src/scene/layout.js', 'tools/atlas/index.mjs', 'src/explored.js', '404.html'])
    assert.equal(imageArea(path), undefined)
})

test('Atlas covers every authored screen, road, trail, interior and voyage with unique usable targets', () => {
  const ids = new Set()
  const lines = new Map()
  for (const area of model.groups) {
    assert.ok(area.views.length > 0)
    for (const item of [area, ...area.views, ...(area.objects ?? [])]) {
      assert.ok(!ids.has(item.id), item.id)
      ids.add(item.id)
      if (item === area) continue
      assert.ok(Number.isFinite(item.x) && Number.isFinite(item.y), item.id)
      const [path, line] = item.source.split(':')
      assert.ok(path.startsWith('src/'), item.id)
      if (!lines.has(path)) lines.set(path, readFileSync(join(root, path), 'utf8').split('\n').length)
      if (line) assert.ok(Number(line) >= 1 && Number(line) <= lines.get(path), item.source)
    }
  }
  for (const { id } of lands) {
    const area = group(id)
    const cells = plansOf(area.def).reduce((total, p) => total + (p.cols * p.rows) / 800, 0)
    assert.equal(area.views.length, cells, id)
  }
  const pump = find('waterworks/4,2')
  assert.equal(pump.name, 'Pump House')
  assert.deepEqual([pump.x, pump.y], [2160, 1764])
  assert.match(pump.source, /waterworks\/rooms\/water.js:\d+$/)
  assert.match(model.grid(pump), /\b19 \+#########/)
  assert.match(model.inspect(pump).join('\n'), /waterworks\/pump\b/)
  const pipe = find('waterworks/pipe-pump')
  assert.notDeepEqual([pipe.x, pipe.y], [0, 0])
  assert.ok(find('waterworks/house').unplaced)
  assert.ok(find('main:2').roomId)
  assert.equal(find('inside/attic').scope, 'cabin')
  assert.equal(find('voyage/coast').bounds.right, 1440)
  assert.ok(model.point(group('inside'), find('inside/attic'), 230, -146).local)
  assert.equal(model.point(group('waterworks'), pump, 2160, 1764).source, pump.source)
  for (const id of ['spawn', 'main:2', 'hollow:roots', 'inside/attic', 'voyage/coast'])
    assert.ok(ids.has(id))
  assert.ok(model.overview().subarray(1, 4).equals(Buffer.from('PNG')))
})

test('Every editable screen maps a one-tile preview back to exactly one cell of its room', () => {
  for (const area of model.groups) {
    for (const view of area.views) {
      if (!view.hasGrid) continue
      const patch = (x, y, mark) => model.edit(view, { tiles: [[x, y, mark]] })
      if (!view.literal) {
        assert.throws(() => patch(0, 0, '#'), /literal grid/)
        continue
      }
      const { plan, dx, dy } = view
      const rows = plan.map.slice(dy, dy + 20).map((row) => row.slice(dx, dx + 40))
      const cell = rows.join('').search(/[.#=+~:-]/)
      if (cell < 0) continue
      const x = cell % 40,
        y = Math.floor(cell / 40)
      const next = rows[y][x] === '#' ? '.' : '#'
      const { draft, reverse } = patch(x, y, next)
      assert.deepEqual(reverse.patch, { tiles: [[x, y, rows[y][x]]] })
      const expected = plan.map.slice()
      const line = expected[dy + y]
      expected[dy + y] = line.slice(0, dx + x) + next + line.slice(dx + x + 1)
      assert.equal(draft.index, plan.order, view.id)
      assert.deepEqual(rowsOf(draft.map), expected, view.id)
    }
  }
})

test('A tile draft touches one unambiguous map, including repeated rooms and multi-screen offsets', (t) => {
  const dir = mkdtempSync(join(realpathSync(tmpdir()), 'atlas-tiles-'))
  const folder = join(dir, 'src/lands/test')
  mkdirSync(folder, { recursive: true })
  const path = join(folder, 'rooms.js')
  t.after(() => {
    assert.deepEqual(readdirSync(folder), ['rooms.js'])
    rmSync(dir, { recursive: true })
  })
  const map = '\n' + '  ' + ('A' + '.'.repeat(79) + '\n  ').repeat(20)
  const def = {
    id: 'test',
    at: [0, 4],
    rooms: [
      { at: [0, 0], map },
      { at: [2, 0], map },
    ],
  }
  const code =
    'export const rooms = [' +
    def.rooms.map((r) => '{ at: [' + r.at + '], map: `' + map + '` }').join(',\n') +
    ']'
  writeFileSync(path, code)
  const loaded = { def, files: [{ name: 'rooms.js', file: path, code }] }
  const plan = plansOf(def)[1]
  const target = { ...sources(loaded).room(plan), plan, dx: 40, dy: 0 }
  const patch = (tiles, item = target) =>
    changeTiles({ root: dir, ProjectError: Error }, { def, id: def.id, loaded }, item, { tiles })
  for (const tiles of [
    [[0, 0, '`']],
    [[39, 0, '##']],
    [[1, 1, 'g']],
    [[-1, 0, '#']],
    [[0, 20, '#']],
    [[0, 0, '$' + '{']],
  ])
    assert.throws(() => patch(tiles), /columns/)
  assert.throws(() => patch([[0, 0, '.']], { ...target, dx: 0 }), /marker/)
  const change = patch([[1, 1, '##']])
  const layered = patch([
    [1, 1, '##'],
    [2, 1, '+#'],
  ])
  assert.deepEqual(layered.reverse.patch, {
    tiles: [
      [2, 1, '#.'],
      [1, 1, '..'],
    ],
  })
  assert.deepEqual(layered.reverse.before, [
    [41, '.'],
    [42, '.'],
    [43, '.'],
  ])
  assert.deepEqual(layered.reverse.after, [
    [41, '#'],
    [42, '+'],
    [43, '#'],
  ])
  assert.equal(readFileSync(path, 'utf8'), code)
  const expected = code.lastIndexOf(map) + map.indexOf('A') + 83 + 41
  assert.deepEqual(change.source, {
    path,
    before: code,
    after: code.slice(0, expected) + '##' + code.slice(expected + 2),
  })
})

test('Only literal named placements move, within their own screen and onto unoccupied terrain', () => {
  const pot = find('waterworks/pot-pump')
  const change = model.edit(pot, { by: [1, 0] })
  assert.deepEqual(change.reverse, { patch: { by: [-1, 0] }, before: [164, 51], after: [165, 51] })
  assert.equal(change.view, find('waterworks/4,2'))
  assert.deepEqual(change.draft.move.to, [165, 51])
  assert.match(pot.source, /waterworks\/puzzles\/upstream.js:/)
  assert.equal(change.source.after, change.source.before.replace('at(164, 51', 'at(165, 51'))
  assert.match(model.inspect(pot).join('\n'), /move/)
  const pump = find('waterworks/pump')
  assert.match(pump.source, /waterworks\/puzzles\/works.js:/)
  assert.match(pump.definition, /waterworks\/parts\/stroke.js:/)
  assert.throws(() => model.edit(pump, { by: [1, 0] }), /unique/)
  for (const by of [
    [0, 0],
    [45, 0],
    [1.1, 0],
    ['x', 0],
  ])
    assert.throws(() => model.edit(pot, { by }))
  assert.throws(() => model.edit(find('waterworks/jar-of-pump'), { by: [-1, 0] }), /empty/)
})

playtest(
  'The offline camera visits all scene families and paints isolated terrain and road previews',
  async (t) => {
    const desk = await model.open()
    t.after(() => desk.close())
    const shot = async (item, draft, hour = 12) =>
      desk.page.evaluate(
        async ([frame, draft, hour]) => {
          const canvas = await window.studio.draw(frame, hour, draft)
          return [canvas.width, canvas.height, canvas.toDataURL()]
        },
        [model.frame(item), draft, hour],
      )
    // The hill has two versions of the house. A paused jump must not reuse
    // the paint of a nearer or more distant building from the last frame.
    const jetty = find('thumbnail/5,0')
    const first = (await shot(jetty))[2]
    for (let col = 0; col < 5; col++) await shot(find('thumbnail/' + col + ',0'))
    assert.ok((await shot(jetty))[2] === first, 'Jetty colors depend on camera order')
    // Clouds can change color within one twenty-minute backdrop interval.
    const clouds = find('thumbnail/5,2')
    await shot(clouds, undefined, 20.78)
    const dusk = (await shot(clouds, undefined, 20.6))[2]
    await shot(clouds)
    assert.ok(
      (await shot(clouds, undefined, 20.6))[2] === dusk,
      'Cloud colors depend on the previous hour',
    )
    const room = find('waterworks/4,2')
    const commit = (draft) => desk.page.evaluate((data) => window.studio.commit(data), draft)
    const point = find('main:2')
    const before = await shot(room)
    const move = model.edit(find('waterworks/pot-pump'), { by: [1, 0] })
    const moved = (await shot(move.view, move.draft))[2]
    assert.notEqual(moved, before[2])
    const preview = model.edit(room, { tiles: [[11, 10, '###']] })
    assert.notEqual((await shot(room, preview.draft))[2], before[2])
    const road = await shot(point)
    const camp = model.edit(point, { camp: true })
    assert.deepEqual(camp.reverse.patch, { camp: null })
    const lit = (await shot(point, camp.draft))[2]
    assert.notEqual(lit, road[2])
    assert.equal((await shot(point))[2], road[2])
    assert.throws(() => model.edit(find('main:0'), { camp: false }), /Reserved camp/)
    for (const id of ['hollow:roots', 'inside/attic', 'voyage/coast']) {
      const [width, height, png] = await shot(find(id))
      assert.deepEqual([width, height], [id === 'voyage/coast' ? 1440 : 640, 320])
      assert.ok(png.length > 5000)
    }
    for (const [id, x, y] of [
      ['inside/attic', 160, -125],
      ['voyage/coast', 412, 175],
    ]) {
      const item = find(id)
      const point = model.point(group(item.group), item, x, y)
      const { left, top } = point.bounds
      const actual = await desk.page.evaluate(async (frame) => {
        const { canvas, center } = await window.studio.explore(frame, 12)
        return { center, png: canvas.toDataURL() }
      }, model.frame(point))
      assert.deepEqual(actual.center, { x: left + 320, y: top + 160 })
      assert.equal(actual.png, (await shot(point))[2])
    }
    // Each camera must return a final, stationary image. A still view has
    // no crossfade from the last room or player reflected in its water.
    const seam = find('undercroft/2,4')
    const exact = (await shot(seam))[2]
    const identical = { group: seam.group, index: seam.plan.order, map: seam.plan.room.map }
    await shot(find('undercroft/1,4'), identical)
    assert.ok((await shot(seam))[2] === exact, 'A draft changed the border of an unchanged map')
    const circuit = [
      'overflow/2,1',
      'overflow/0,3',
      'edge/0,0',
      'edge/2,3',
      'samehill/2,1',
      'samehill/3,1',
      'samehill/4,0',
      'thumbnail/0,0',
      'thumbnail/2,3',
      'inside/lake',
      'voyage/coast',
    ]
    const still = new Map()
    for (const id of circuit) still.set(id, (await shot(find(id)))[2])
    for (const id of circuit.toReversed())
      assert.ok((await shot(find(id)))[2] === still.get(id), 'Camera depends on visit order at ' + id)
    assert.ok((await shot(room))[2] === before[2])
    assert.equal(preview.retain(model.frame(room)), false)
    assert.equal(preview.retain(model.frame(find('undercroft/0,0'))), false)
    assert.equal(preview.retain(model.frame(find('inside/attic'))), true)
    assert.equal(preview.retain(model.frame(find('thumbnail/2,3'))), true)
    const walking = group('walk')
    if (walking) {
      const start = find('walk/sunset-lake')
      for (const point of walking.objects) for (const to of point.links) assert.ok(find(to), to)
      const [width, height, png] = await shot(start)
      assert.deepEqual([width, height], [640, 320])
      assert.ok(png.length > 5000)
      const change = model.edit(start, { heights: [[6, -30]] })
      assert.equal(change.retain(model.frame(start)), false)
      assert.equal(change.retain(model.frame(room)), true)
      assert.equal(preview.retain(model.frame(start)), true)
      assert.deepEqual(change.reverse.patch, { heights: [[6, start.profile[5]]] })
      const applied = change.draft.walk.heights[5]
      assert.deepEqual(applied, start.knots ? [start.knots[6][0], -30] : -30)
      // The author can annotate a long profile between any two points.
      // Exactly one height token changes. Preserve comments and spacing.
      const { before, after, path } = change.source
      const control = profiles(before).get(start.walk).elements[5]
      const token = start.knots ? control.elements[1] : control
      assert.equal(Number(before.slice(token.start, token.end)), start.profile[5])
      assert.equal(after, before.slice(0, token.start) + '-30' + before.slice(token.end))
      assert.equal(before, readFileSync(path, 'utf8'))
      const original = (await shot(change.view))[2]
      assert.notEqual((await shot(change.view, change.draft))[2], original)
      assert.equal((await shot(change.view))[2], original)
      for (const heights of [
        [[6, -1000]],
        [
          [1, 2],
          [1, 1],
        ],
        [[0, 1]],
        [[3, '4']],
      ])
        assert.throws(() => model.edit(start, { heights }))
      const shifted = model.point(walking, start, start.x + 100, start.y)
      assert.notEqual((await shot(shifted))[2], png)
      const shafts = walking.views.filter((v) => v.ascent)
      const photos = new Set()
      for (const spot of shafts) {
        const [w, h, image] = await shot(spot)
        assert.deepEqual([w, h], [640, 320])
        assert.ok(image.length > 5000)
        photos.add(image)
      }
      assert.equal(photos.size, shafts.length)
      assert.ok((await shot(start))[2] === png)
    }
    // Promote only camera revisions in this test. No source files are written.
    await commit(move.draft)
    await shot(point, camp.draft)
    await commit(camp.draft)
    assert.ok((await shot(point))[2] === lit)
    assert.ok((await shot(room))[2] === moved)
    if (walking) {
      const home = find('walk/sunset-lake')
      const { draft, view } = model.edit(home, { heights: [[6, -30]] })
      const raised = (await shot(view, draft))[2]
      await commit(draft)
      assert.ok((await shot(view))[2] === raised)
      assert.ok((await shot(point))[2] === lit)
      assert.ok((await shot(room))[2] === moved)
    }
    assert.equal(await desk.page.locator('iframe').count(), 1)
    const size = await desk.page.locator('iframe').evaluate((camera) => {
      const { innerWidth, innerHeight } = camera.contentWindow
      return [innerWidth, innerHeight]
    })
    assert.deepEqual(size, [640, 320])
    assert.deepEqual(desk.problems, [])
  },
)
