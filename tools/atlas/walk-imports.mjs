import { createHash } from 'node:crypto'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseAst } from 'vite'

const hash = (code) => createHash('sha256').update(code).digest('hex')
const link = (path) => pathToFileURL(realpathSync(path)).href

// Both Vite and the loader must agree which direct leaves can be edited.
export const reachFile = (name) => /^(?!index\.js$)[^/\\?#%]+\.js$/.test(name)

// Keep the import boundary small. A reach edit changes the key of the leaf,
// its index and routes.js. Ordinary imports, including those in the player
// and independent tests, must still resolve to their original modules.
export function reachInputs({ root, track }) {
  const folder = 'src/explore/reaches/'
  const index = join(root, folder, 'index.js')
  const files = []
  track?.(index)
  const code = existsSync(index) ? readFileSync(index, 'utf8') : ''
  if (code) {
    const imports = new Set()
    for (const node of parseAst(code).body) {
      if (node.type !== 'ImportDeclaration') continue
      const name = node.source.value
      if (!name.startsWith('./') || !reachFile(name.slice(2)) || imports.has(name)) continue
      imports.add(name)
      const source = folder + name.slice(2)
      const path = join(root, source)
      track?.(path, { content: true })
      const text = readFileSync(path, 'utf8')
      files.push({ source, url: link(path), code: text, revision: hash(text) })
    }
  }
  return { index: code ? link(index) : pathToFileURL(index).href, files, tableCode: code }
}

export async function importRoutes(path, code, { index, files, tableCode }) {
  const entry = link(path) + '?atlas=' + hash(code)
  if (!files.length) return { routes: await import(entry), files }
  const keys = new Map(files.map(({ url, revision }) => [url, url + '?atlas=' + revision]))
  const revision = hash(JSON.stringify([tableCode, ...keys.values()]))
  const routes = entry + '&parts=' + revision
  const table = index + '?atlas=' + revision
  const hook = registerHooks({
    resolve(name, context, next) {
      const resolved = next(name, context)
      const parent = context.parentURL
      if (parent === routes && resolved.url === index) return { ...resolved, url: table }
      if (parent === table && keys.has(resolved.url)) return { ...resolved, url: keys.get(resolved.url) }
      return resolved
    },
  })
  try {
    const world = await import(routes)
    // Verify the exact profile object used by the constructor. A second
    // spread, a copied profile or a re-export can shadow an identical row.
    const loaded = []
    if (world.districts && [...world.districts.values()].some((site) => site.reach)) {
      for (const file of files) {
        const table = (await import(keys.get(file.url))).default
        loaded.push({ ...file, table })
      }
    }
    return { routes: world, files: loaded }
  } finally {
    hook.deregister()
  }
}

// One worker owns one set of ESM imports. Budget twelve new route graphs
// beyond the initial one. Reopening the exact same set of source bytes
// reuses a graph, so undo and redo do not consume additional slots.
const histories = new WeakMap()

export function routeHistory(host = {}) {
  // Both index modes receive the same document tracker in this worker.
  const owner = host.track ?? host
  if (!histories.has(owner)) histories.set(owner, createHistory())
  return histories.get(owner)
}

function createHistory() {
  const known = new Set()
  const key = (inputs) => hash(JSON.stringify([...inputs]))
  let latest
  return {
    declarations: new Map(),
    record(path, code, { index, files, tableCode }) {
      latest = new Map([
        [link(path), hash(code)],
        [index, hash(tableCode)],
      ])
      for (const { url, revision } of files) latest.set(url, revision)
      known.add(key(latest))
    },
    allows({ path, after }) {
      if (known.size <= 12) return true
      const next = new Map(latest)
      next.set(link(path), hash(after))
      return known.has(key(next))
    },
  }
}
