import { existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { exportWeb } from '@hermretro/hermatic-engine/export/web'
import project from '../package.json' with { type: 'json' }

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const pin = project.dependencies['@hermretro/hermatic-engine']
const [, engineRevision] = /^file:vendor\/hermatic-engine-([0-9a-f]{40})\.tgz$/.exec(pin)
// A downloaded source archive has no repository metadata.
let revision = null
if (existsSync(new URL('../.git', import.meta.url)) && !git('status', '--porcelain'))
  revision = git('rev-parse', 'HEAD')
await exportWeb({
  target: process.argv[2] ?? 'web',
  wasm: process.argv.includes('--wasm'),
  id: 'world-404',
  entry: '404.html',
  revision,
  engineRevision,
})
