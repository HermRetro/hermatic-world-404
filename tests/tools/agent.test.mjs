import assert from 'node:assert/strict'
import { test } from 'node:test'
import { playtest } from '../helpers/playtest.mjs'
import { mkdtempSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { mapStore, register } from '../../tools/agent.mjs'

// The MCP host supplies Zod. Exercise the handlers without adding an SDK dependency here.
function tools(readOnly = true) {
  const fields = new Proxy({}, { get: () => () => fields })
  const handlers = {}
  register(
    (id, _, shape, run, mode = 'read') => {
      if (readOnly) assert.equal(mode, 'read')
      handlers[id] = run
    },
    { z: fields, readOnly },
  )
  return handlers
}

test('World adapter inspects the editor map and rejects invalid drafts in read-only mode', () => {
  const api = tools()
  assert.equal(api.world404_write, undefined)
  assert.equal(typeof tools(false).world404_write, 'function')
  const { document, revision, start } = api.world404_inspect()
  assert.match(revision, /^[a-f0-9]{64}$/)
  const { points } = api.world404_query({ x: 55, radius: 0 })
  assert.equal(points.length, 1)
  assert.equal(points[0].key, start)
  assert.equal(points[0].editable.camp, false)
  document.points[start] = { camp: false }
  assert.throws(() => api.world404_validate({ document }), /Reserved camp/)
  assert.equal(api.world404_inspect().revision, revision)
})

test('World adapter validates before replacement, checks revisions and refuses linked maps', (t) => {
  const folder = mkdtempSync(join(realpathSync(tmpdir()), 'world404-'))
  const file = join(folder, 'design.json')
  const { document } = tools().world404_inspect()
  writeFileSync(file, JSON.stringify(document))
  t.after(() => {
    const files = readdirSync(folder)
    assert.ok(files.every((name) => ['design.json', 'link.json'].includes(name)))
    rmSync(folder, { recursive: true })
  })
  const store = mapStore(file)
  const original = store.read()
  const invalid = { ...document, vines: { roots: 20 } }
  assert.throws(() => store.replace({ ...original, document: invalid }), /Vine outside/)
  assert.deepEqual(store.read(), original)
  const draft = { ...document, vines: { ...document.vines, roots: 387 } }
  const { revision } = store.replace({ ...original, document: draft })
  assert.deepEqual(store.read(), { revision, document: draft })
  assert.throws(() => store.replace(original), /Map changed/)
  assert.equal(store.read().revision, revision)
  const link = join(folder, 'link.json')
  symlinkSync(file, link)
  assert.throws(() => mapStore(link).read(), /local map/)
})

const route = [{ ticks: 190, right: true }, { ticks: 10 }, { ticks: 260, down: true }]

playtest('Playtest follows real inputs through the roots and isolates draft changes', async () => {
  const api = tools()
  const { document, revision } = api.world404_inspect()
  document.points['main:2'] = { camp: true }
  const run = await api.world404_playtest({ document, route })
  assert.equal(run.final.camp, 'main:2')
  assert.ok(!('totalCoins' in run) && !('coins' in run.final))
  assert.equal(run.checkpoints[2].action, 'Down')
  assert.equal(run.final.trail, 'Lantern Hollow')
  assert.equal(run.final.tick, 460)
  assert.ok(run.events.some(({ tick, event }) => tick === 201 && event === 'climb'))
  assert.equal((await api.world404_playtest({ route })).final.camp, 'main:0')
  assert.equal(api.world404_inspect().revision, revision)
  await assert.rejects(api.world404_playtest({ route: [{ ticks: 43200 }, { ticks: 1 }] }), /43200/)
})

playtest('Capture renders a phone PNG from a playtest in memory', async () => {
  const { png } = await tools().world404_capture({ route, phone: true, hour: 23 })
  const data = Buffer.from(png, 'base64')
  assert.equal(data.toString('hex', 0, 8), '89504e470d0a1a0a')
  assert.equal(data.readUInt32BE(16), 390)
  assert.equal(data.readUInt32BE(20), 844)
})

test('Read-only agents can inspect connections and render a landscape', async () => {
  const api = tools()
  const { regions } = api.world404_routes()
  assert.equal(regions.length, 12)
  const { png } = await api.world404_landscape_capture({ id: 'rail', x: 720, hour: 21, restored: true })
  assert.equal(Buffer.from(png, 'base64').readUInt32BE(16), 1280)
})

playtest('Read-only agents can find the jetty, inspect connections and verify a crossing', async () => {
  const api = tools()
  const { entrance } = api.world404_routes()
  const route = [
    ...entrance,
    { ticks: 205, right: true },
    { ticks: 1, use: true },
    { ticks: 510, right: true },
    { ticks: 1, use: true },
  ]
  const { final } = await api.world404_playtest({ route })
  assert.equal(final.region, 'coast')
  assert.equal(final.ride, null)
  assert.equal(final.x, 1036)
})

test('District queries locate the next errand and its prerequisite on the edited terrain', () => {
  const api = tools()
  const { document } = api.world404_inspect()
  const { errands } = api.world404_query({ document, x: 1070, radius: 1 })
  assert.equal(errands.length, 1)
  assert.equal(errands[0].id, 'lake-skiff')
  assert.equal(errands[0].requires, 'lake-reeds')
  assert.ok(Number.isFinite(errands[0].y))
})
