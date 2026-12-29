import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { exportWeb } from '@hermretro/hermatic-engine/export/web'
import project from '../package.json' with { type: 'json' }

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const pin = project.dependencies['@hermretro/hermatic-engine']
const [, engineRevision] = /^file:vendor\/hermatic-engine-([0-9a-f]{40})\.tgz$/.exec(pin)
const source = (path) => fileURLToPath(new URL('../src/' + path, import.meta.url))

export function buildPage(
  target,
  { root = process.cwd(), revision = null, wasm = false, logLevel = undefined } = {},
) {
  const streaming = target === 'web' || target === 'webview'
  const alias = [
    { find: /^(?:\.\.?\/)+stream\/(?:library|rules)\.js$/, replacement: source('stream/browser.js') },
  ]
  // Over a network a file can be dropped on its way, which the bundler's own helper does not get over.
  if (target === 'web')
    alias.push({ find: /^\0vite\/preload-helper\.js$/, replacement: source('stream/bring.js') })
  return exportWeb({
    root,
    logLevel,
    target,
    streaming,
    alias: streaming ? alias : undefined,
    wasm,
    id: 'world-404',
    entry: '404.html',
    revision,
    engineRevision,
  })
}

if (import.meta.main) {
  // A downloaded source archive has no repository metadata.
  let revision = null
  if (existsSync(new URL('../.git', import.meta.url)) && !git('status', '--porcelain'))
    revision = git('rev-parse', 'HEAD')
  const { stats } = await buildPage(process.argv[2] ?? 'web', {
    revision,
    wasm: process.argv.includes('--wasm'),
  })
  if (stats) console.log('Startup bytes', stats.startupBytes, 'Deferred bytes', stats.deferredBytes)
}
