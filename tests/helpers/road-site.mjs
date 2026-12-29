// The old road is still editable. Its inventory, journal, interactions and
// touch controls are exercised in isolation, never added to the desktop build.
import { after } from 'node:test'
import { copyFileSync, mkdtempSync, readdirSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { buildPage } from '../../tools/export-web.mjs'
import { serve as servePage } from './site.mjs'

const root = mkdtempSync(join(tmpdir(), 'world-404-road-'))
const sources = ['src', 'assets', 'node_modules']
after(() => {
  const files = readdirSync(root)
  if (files.every((f) => [...sources, '404.html', 'dist'].includes(f))) rmSync(root, { recursive: true })
})
for (const dir of sources) symlinkSync(resolve(dir), join(root, dir), 'junction')
copyFileSync('editor/road.html.txt', join(root, '404.html'))
export const manifest = await buildPage('web', { root, logLevel: 'error' })
export const roadBuild = join(root, 'dist')
export const serve = (page, pass) => servePage(page, pass, roadBuild)
export { arrive, holdClock, patience, revisit, visit } from './site.mjs'
