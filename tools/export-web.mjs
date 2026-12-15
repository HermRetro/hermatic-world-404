import { execFileSync } from 'node:child_process'
import { exportWeb } from '@hermretro/hermatic-engine/export/web'
import project from '../package.json' with { type: 'json' }

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const pin = project.dependencies['@hermretro/hermatic-engine']
const [, engineRevision] = /^file:vendor\/hermatic-engine-([0-9a-f]{40})\.tgz$/.exec(pin)
const revision = git('status', '--porcelain') ? null : git('rev-parse', 'HEAD')
await exportWeb({ id: 'world-404', entry: '404.html', revision, engineRevision })
