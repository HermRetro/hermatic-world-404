// The old road is still editable. Its inventory, journal, interactions and
// touch controls are exercised in isolation, never added to the desktop build.
import { after } from 'node:test'
import { roadFixture } from '../../tools/road-preview.mjs'
import { buildPage } from '../../tools/export-web.mjs'
import { serve as servePage } from './site.mjs'

const { root, dist, dispose } = roadFixture()
after(dispose)
export const manifest = await buildPage('web', { root, logLevel: 'error' })
export const roadBuild = dist
export const serve = (page, pass) => servePage(page, pass, roadBuild)
export { arrive, holdClock, patience, revisit, visit } from './site.mjs'
