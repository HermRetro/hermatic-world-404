import { sites } from '../src/trails/districts/play.js'
import { guide } from './agent/frontier.mjs'
import { createHash } from 'node:crypto'
import { readFileSync, realpathSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { Worker } from 'node:worker_threads'
import { limit, writeMap } from '@hermretro/hermatic-engine/editor/server'
import { canShape, compile, pathOf, sizes, styles } from '../editor/model.js'
import { regions } from '../src/trails/regions/index.js'

const filename = fileURLToPath(new URL('../src/trails/design.json', import.meta.url))
const revisionOf = (doc) => createHash('sha256').update(JSON.stringify(doc)).digest('hex')

function validate(doc) {
  if (Buffer.byteLength(JSON.stringify(doc, null, 2) + '\n') > limit) throw Error('Map too large')
  return compile(doc)
}

function summary(map) {
  return {
    start: map.start.key,
    summit: map.summit.key,
    camps: map.camps.map((p) => p.key),
    points: map.ledges.length,
    paths: Array.from(map.surfaces.values(), ({ id, trail, left, right }) => ({
      id,
      trail,
      left,
      right,
    })),
  }
}

// Only the host supplies a filename. No MCP input is interpreted as a path.
export function mapStore(file) {
  function read() {
    const info = statSync(file)
    if (realpathSync(file) !== file || !info.isFile()) throw Error('Expected a local map file')
    if (info.size > limit) throw Error('Map too large')
    const document = JSON.parse(readFileSync(file, 'utf8'))
    return { document, revision: revisionOf(document) }
  }
  function replace({ document, revision }) {
    const current = read()
    if (current.revision !== revision) throw Error('Map changed. Run world404_inspect again.')
    writeMap(file, document, current.document, compile)
    return { revision: revisionOf(document) }
  }
  return { read, replace }
}

function query(doc, { x, radius = 220 }) {
  const map = validate(doc)
  const inside = (p) => Math.abs(p.x - x) <= radius
  return {
    errands: sites.filter(inside).map(({ id, trail, x, label, requires, kind }) => ({
      id,
      trail: trail ?? '',
      x,
      y: map.floorAt(x, trail),
      label,
      requires,
      kind,
    })),
    fires: map.camps.filter((p) => inside(p.fire)).map((p) => ({ key: p.key, ...p.fire })),
    points: map.ledges.filter(inside).map((p) => ({
      key: p.key,
      region: regions[p.region].id,
      path: pathOf(p),
      x: p.x,
      y: p.y,
      camp: p.camp,
      access: p.access || null,
      passage: p.door === null ? null : map.ledges[p.door].key,
      editable: {
        y: canShape(p, map),
        camp: !p.trail && p !== map.start && !p.flag,
      },
    })),
    props: doc.props.filter(inside),
    vines: map.vines.filter(inside),
    machines: Object.fromEntries(Object.entries(map.machines).filter(([, x]) => inside({ x }))),
  }
}

async function playtest({ document, route = [], hour, phone = false }, capture) {
  validate(document)
  if (route.reduce((ticks, segment) => ticks + segment.ticks, 0) > 43200)
    throw Error('Route exceeds 43200 ticks')
  if (capture) {
    const { screenshot } = await import('./agent/capture.mjs')
    return screenshot(document, { route, hour }, phone)
  }
  // The atlas is built at module initialization. Each run needs a fresh module graph.
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./agent/worker.mjs', import.meta.url), {
      workerData: { document, route, hour },
      execArgv: [],
    })
    worker.once('message', resolve)
    worker.once('error', reject)
    worker.once('exit', () => reject(Error('Playtest ended without a result')))
  })
}

export function register(tool, { z, readOnly }) {
  const store = mapStore(filename)
  const document = z
    .record(z.string(), z.unknown())
    .describe('Complete World 4-04 editor map, version 1')
  const draft = document.optional()
  const controls = z.strictObject({
    ticks: z.int().min(1).max(43200),
    left: z.boolean().optional(),
    right: z.boolean().optional(),
    jump: z.boolean().optional(),
    up: z.boolean().optional(),
    down: z.boolean().optional(),
    use: z.boolean().optional(),
  })
  const play = {
    document: draft,
    route: z.array(controls).max(256).optional(),
    hour: z.number().gte(0).lt(24).optional(),
  }
  const run = (args, capture) =>
    playtest({ ...args, document: args.document ?? store.read().document }, capture)

  tool(
    'world404_routes',
    'Inspect the expedition entrance, regional terrain, transport, puzzles and signals.',
    {},
    guide,
  )
  tool(
    'world404_landscape_capture',
    'Preview a hand-painted expedition location. This camera study is separate from a route playtest.',
    {
      id: z.enum(guide().regions.map((zone) => zone.id)),
      x: z.number().min(0).max(1440).optional(),
      hour: z.number().gte(0).lt(24).optional(),
      restored: z.boolean().optional(),
      phone: z.boolean().optional(),
    },
    async ({ hour, phone, ...region }) => {
      const { screenshot } = await import('./agent/capture.mjs')
      return screenshot(store.read().document, { route: [], hour, region }, phone)
    },
  )
  tool('world404_inspect', 'Read the map, revision, progression and available scenery.', {}, () => {
    const current = store.read()
    return {
      ...current,
      ...summary(validate(current.document)),
      regions: regions.map(({ id, name }) => ({ id, name })),
      sizes,
      styles,
    }
  })
  tool(
    'world404_query',
    'Inspect errands, points and props near a horizontal pixel coordinate on disk or in a draft.',
    { document: draft, x: z.number(), radius: z.number().min(0).max(2200).optional() },
    (args) => query(args.document ?? store.read().document, args),
  )
  tool(
    'world404_validate',
    'Check a draft with the World 4-04 editor without saving.',
    { document },
    ({ document }) => summary(validate(document)),
  )
  if (!readOnly)
    tool(
      'world404_write',
      'Validate and atomically replace the map at the inspected revision.',
      { document, revision: z.string().regex(/^[a-f0-9]{64}$/) },
      store.replace,
      'replace',
    )
  tool(
    'world404_playtest',
    'Run from spawn at 120 ticks/s. Each segment presses controls then holds them. Returns checkpoints and events. Limit 43200 ticks.',
    play,
    (args) => run(args, false),
  )
  tool(
    'world404_capture',
    'Capture a PNG at the end of a World 4-04 route, optionally on a phone viewport.',
    { ...play, phone: z.boolean().optional() },
    (args) => run(args, true),
  )
}

// The browser bridge and the legacy painter are development-only.
export const studioEntry = new URL('./atlas/studio.mjs', import.meta.url)
// The walking game can open before indexing the separate older world.
export async function studioAtlas({ root }) {
  const { walkArea } = await import('./atlas/walk.mjs')
  const area = await walkArea({ root })
  if (!area) return
  return {
    title: 'World 4-04',
    start: area.sample.id,
    groups: [area],
    more: 'Load old road, interiors & voyages',
    frame: ({ walk, x, y, group }) => ({ walk, x, y, group }),
  }
}
export async function studioFiles() {
  const { studio } = await import('./lands/shoot.mjs')
  const files = await studio({ entry: '../tools/atlas/legacy.mjs', preview: true, assetsOnly: true })
  const types = {
    js: 'text/javascript',
    css: 'text/css',
    html: 'text/html',
    png: 'image/png',
    woff2: 'font/woff2',
  }
  const result = new Map()
  for (const [path, file] of files) {
    const type = types[path.split('.').at(-1)] ?? 'application/octet-stream'
    result.set(path, [type, file.code ?? file.source])
  }
  return result
}

// Run by the engine in a short-lived build process for an offline camera.
export async function atlasFiles(profile) {
  const { files } = await import('./atlas/offline.mjs')
  return files(profile)
}

// The library only loads the visual index for Atlas requests.
export async function createAtlas(host) {
  const { at, mode } = host.request ?? {}
  if (at && mode !== 'find' && [at].flat().every((id) => id === 'walk' || id.startsWith('walk/'))) {
    const { walkingAtlas } = await import('./atlas/walking-atlas.mjs')
    const model = await walkingAtlas(host)
    if (model) return model
  }
  const { atlas } = await import('./atlas/index.mjs')
  return atlas(host)
}
