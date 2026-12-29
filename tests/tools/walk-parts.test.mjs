import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync, symlinkSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { reachInputs, importRoutes, routeHistory } from '../../tools/atlas/walk-imports.mjs'
import { changeWalk, walkPreview } from '../../tools/atlas/walk-patch.mjs'
import { districtProfile, terrainPick, terrainProfile } from '../../tools/atlas/walk-profile.mjs'
import { reachProfiles, surveyParts } from '../../tools/atlas/walk-parts.mjs'
import { inspectWalk } from '../../tools/atlas/walking-atlas.mjs'
import { platforms } from '../../tools/atlas/walk-views.mjs'

const road = 'road(1, 1, 0, district("cape", "Cape", [[100,20], [220,-10], [340,-35]]))'
const east =
  "export default { cape: { name: 'Dock', profile: [[123, 18], /* plank */ [256, -5], [360,0]] } }"
const source = 'src/explore/reaches/cove.js'

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'atlas-sections-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  mkdirSync(join(root, 'src/explore/reaches'), { recursive: true })
  const route = join(root, 'src/explore/routes.js')
  const reach = join(root, source)
  writeFileSync(route, road)
  writeFileSync(join(root, 'src/explore/reaches/index.js'), "import area from './cove.js'")
  writeFileSync(reach, east)
  const tracked = new Map()
  const host = { root, ProjectError: Error, track: (path, options) => tracked.set(path, options) }
  const ground = new Map([
    [0, 0],
    [100, 20],
    [220, -10],
    [340, -35],
    [463, -17],
    [596, -40],
    [700, -35],
    [800, 0],
    [900, -35],
  ])
  const site = {
    id: 'cape',
    left: -800,
    floor: { surface: (x) => ground.get(x + 800) },
    walks: [],
    profile: [...ground].slice(1),
    reach: {
      left: 340,
      y: -35,
      profile: [
        [123, 18],
        [256, -5],
        [360, 0],
      ],
    },
    hall: { at: 830 },
  }
  const read = () => {
    const inputs = reachInputs(host)
    for (const file of inputs.files) if (file.source === source) file.table = { cape: site.reach }
    const parts = surveyParts(inputs, road, new Map([[site.id, site]]))(site)
    return { id: 'walk/cape', walk: site.id, x: -204, y: -40, parts, ...terrainProfile(site) }
  }
  return { host, site, tracked, read, reach, route }
}

test('Both documents keep their own endpoints and one set of world indices', (t) => {
  const { host, site, read, tracked, reach, route } = fixture(t)
  const item = read()
  assert.deepEqual(tracked.get(reach), { content: true })
  assert.deepEqual(item.parts, { base: 3, end: 6, source })
  const info = inspectWalk({ objects: [] }, item).join('\n')
  assert.match(info, /Editable 1–2 road · 4–5 src\/explore\/reaches\/cove.js/)
  assert.ok(info.includes('596:-40'))
  assert.deepEqual(terrainPick(site, -204, -33), { heights: [[5, -33]] })
  for (const x of [340, 700, 800]) assert.equal(terrainPick(site, x + site.left, 10), undefined)
  const edit = (heights) => changeWalk(host, item, { heights })
  const main = edit([[2, -14]])
  assert.equal(main.source.after, road.replace('220,-10', '220,-14'))
  assert.deepEqual(main.draft.walk.heights, [
    [100, 20],
    [220, -14],
    [340, -35],
  ])
  const change = edit([
    [5, -33],
    [4, -20],
  ])
  assert.equal(change.source.path, reach)
  assert.equal(change.source.after, east.replace('123, 18', '123, 15').replace('256, -5', '256, 2'))
  assert.deepEqual(change.draft.walk, {
    site: 'cape',
    reach: true,
    heights: [
      [123, 15],
      [256, 2],
      [360, 0],
    ],
  })
  assert.equal(readFileSync(route, 'utf8'), road)
  assert.equal(readFileSync(reach, 'utf8'), east)
  assert.throws(
    () =>
      edit([
        [1, 10],
        [5, -33],
      ]),
    /one source/,
  )
  for (const i of [3, 6, 7]) assert.throws(() => edit([[i, -33]]), /seam|generated/)
  assert.throws(() => edit([[4, 220]]), /grade/)
  writeFileSync(reach, change.source.after)
  assert.throws(() => edit([[5, -32]]), /changed/)
  site.profile[3][1] = -20
  site.profile[4][1] = -33
  site.reach.profile = change.draft.walk.heights
  const undo = changeWalk(host, read(), change.reverse.patch)
  assert.equal(undo.source.after, east)
  assert.deepEqual(undo.reverse.before, change.reverse.after)
  assert.deepEqual(undo.reverse.after, change.reverse.before)
})

test('Unsupported and duplicate definitions never select an arbitrary file', (t) => {
  const { host, reach, read } = fixture(t)
  for (const values of ['[point]', '[[20, height]]', '[[5+6,3]]', '[[5, ]]', '[...bank]', '[[5,3,1]]']) {
    assert.equal(reachProfiles('export default {cape:{profile:' + values + '}}').size, 0)
  }
  for (const code of [
    'export default {...extra,cape:{profile:[[1,2]]}}',
    'export default {cape:{profile:[[1,2]]},cape:{profile:[[3,4]]}}',
  ])
    assert.equal(reachProfiles(code).size, 0)
  writeFileSync(join(reach, '..', 'other.js'), east)
  assert.equal(read().parts.source, source)
  writeFileSync(join(reach, '..', 'index.js'), "import a from './cove.js';import b from './other.js'")
  const item = read()
  assert.equal(item.parts.source, undefined)
  assert.throws(() => changeWalk(host, item, { heights: [[4, -20]] }), /source only/)
  assert.ok(changeWalk(host, item, { heights: [[2, -20]] }).source.after.includes('220,-20'))
})

test('The two frame overrides stay distinct when the route constructor extends the array', (t) => {
  const { site, route, reach } = fixture(t)
  assert.deepEqual(districtProfile(site), site.profile.slice(0, 3))
  assert.deepEqual(districtProfile(site, true), site.reach.profile)
  const a = walkPreview.transform(road, route)
  const b = walkPreview.transform(east, reach)
  assert.ok(a.includes('["cape"]?.slice()'))
  assert.ok(b.includes('["reach/cape"]?.slice()'))
  assert.equal(walkPreview.transform(east, '/src/other/cove.js'), undefined)
})

test('Indoor surfaces are selectable without a second copy of the ground floor', () => {
  const floor = {
    left: 20,
    right: 32,
    points: [
      [20, 4],
      [32, 4],
    ],
    surface: () => 4,
  }
  const hall = { id: 'mill', name: 'Mill', floors: [{}, floor] }
  const site = { id: 'bay', buildings: [hall], walks: [], stops: [], floor: {} }
  const items = platforms(site, { walk: 'bay', scope: 'walk/bay' })
  const ledges = items.filter((item) => item.id.startsWith('walk/bay/hall/'))
  assert.equal(ledges.length, 1)
  assert.equal(ledges[0].id, 'walk/bay/hall/mill/1')
  assert.deepEqual(ledges[0].hitLine, floor.points)
  assert.deepEqual([ledges[0].x, ledges[0].y], [26, 4])
})

test('A worker can change one reach and undo it without changing ordinary imports', async (t) => {
  const { host, route, reach } = fixture(t)
  const entry = "import row from './reaches/index.js'\nexport default row.cape.profile"
  const table = "import row from './cove.js'\nexport default row"
  writeFileSync(join(host.root, 'package.json'), '{"type":"module"}')
  writeFileSync(route, entry)
  const index = join(reach, '..', 'index.js')
  writeFileSync(index, table)
  const load = async () => (await importRoutes(route, entry, reachInputs(host))).routes.default
  const plain = async () => (await import(pathToFileURL(route))).default
  const first = await plain()
  assert.deepEqual(await load(), first)
  writeFileSync(reach, east.replace('256, -5', '256, 7'))
  const after = await load()
  assert.equal(after[1][1], 7)
  assert.equal((await plain())[1][1], -5)
  assert.equal(await load(), after)
  writeFileSync(
    index,
    "import row from './cove.js'\nexport default {cape:{profile:row.cape.profile.slice(1)}}",
  )
  assert.deepEqual(await load(), after.slice(1))
  writeFileSync(index, table)
  writeFileSync(reach, east)
  assert.deepEqual(await load(), first)
  assert.equal(await plain(), first)
})

test('An exact restore fits in the import budget, a new thirteenth revision does not', (t) => {
  const { host, route, reach } = fixture(t)
  const history = routeHistory(host)
  history.record(route, road, reachInputs(host))
  for (let i = 1; i <= 12; i++) {
    const after = east + ' // ' + i
    assert.equal(history.allows({ path: reach, after }), true)
    writeFileSync(reach, after)
    history.record(route, road, reachInputs(host))
    assert.equal(history.allows({ path: reach, after: east }), true)
    writeFileSync(reach, east)
    history.record(route, road, reachInputs(host))
  }
  const expanded = routeHistory({ ...host, request: { mode: 'find' } })
  assert.equal(expanded, history)
  assert.notEqual(routeHistory({ ...host, track: () => {} }), history)
  assert.equal(expanded.allows({ path: reach, after: east + ' // 13' }), false)
  assert.equal(history.allows({ path: reach, after: east + ' // 3' }), true)
  assert.equal(history.allows({ path: route, after: road + ' // 3' }), false)
})

test('Dotted, duplicated and copied leaves cannot hide the effective source', async (t) => {
  const { host, route, reach } = fixture(t)
  const entry =
    "import leaves from './reaches/index.js'\nexport const districts = new Map([['cape',{ id:'cape',reach:{...leaves.cape,left:340,y:-35},profile:[[100,20],[220,-10],[340,-35]] }]])"
  const index = join(reach, '..', 'index.js')
  const second = join(reach, '..', 'cove.v2.js')
  writeFileSync(join(host.root, 'package.json'), '{"type":"module"}')
  writeFileSync(second, east)
  writeFileSync(route, entry)
  const load = async (code) => {
    writeFileSync(index, code)
    const { routes, files } = await importRoutes(route, entry, reachInputs(host))
    return surveyParts({ files }, road, routes.districts)(routes.districts.get('cape')).source
  }
  const one = "import b from './cove.v2.js';"
  const both = "import a from './cove.js';" + one
  assert.ok(walkPreview.transform(east, second).includes('["reach/cape"]'))
  assert.equal(await load(one + 'export default b'), source.replace('cove.js', 'cove.v2.js'))
  assert.equal(await load(both + 'export default {...a,...b}'), undefined)
  assert.equal(await load(one + 'export default {cape:{profile:b.cape.profile.slice()}}'), undefined)
  writeFileSync(
    second,
    'const points=[[123,18],[256,-5],[360,0]];export default {cape:{profile:points}}',
  )
  assert.equal(await load(both + 'export default {...a,...b}'), undefined)
})

test('A symlinked game reloads the canonical route and leaf on save and undo', async (t) => {
  const { host, route, reach } = fixture(t)
  const entry = "import row from './reaches/index.js'\nexport default row.cape.profile"
  writeFileSync(join(host.root, 'package.json'), '{"type":"module"}')
  writeFileSync(route, entry)
  writeFileSync(join(reach, '..', 'index.js'), "import row from './cove.js'; export default row")
  const root = join(host.root, 'link')
  symlinkSync(host.root, root, 'junction')
  const load = async (root) =>
    (await importRoutes(join(root, 'src/explore/routes.js'), entry, reachInputs({ ...host, root })))
      .routes.default
  const original = await load(root)
  assert.equal(original, await load(host.root))
  writeFileSync(reach, east.replace('256, -5', '256, 8'))
  const changed = await load(root)
  assert.equal(changed[1][1], 8)
  assert.equal(changed, await load(host.root))
  writeFileSync(reach, east)
  assert.equal(original, await load(root))
})

test('An appended street without an intervening reach keeps the original editable road', () => {
  const site = {
    id: 'cape',
    left: -340,
    floor: { surface: () => 0 },
    profile: [
      [100, 20],
      [220, -10],
      [340, -35],
      [412, 0],
      [542, -35],
    ],
    town: { start: 340, extra: 202 },
  }
  const parts = surveyParts({ files: [] }, road, new Map([[site.id, site]]))(site)
  assert.equal(parts.base, 3)
  assert.equal(parts.end, 3)
  assert.deepEqual(districtProfile(site), site.profile.slice(0, 3))
  assert.equal(terrainProfile(site).knots.length, 6)
  assert.equal(terrainPick(site, 72), undefined)
  assert.deepEqual(terrainPick(site, -120), { heights: [[2, -10]] })
})
