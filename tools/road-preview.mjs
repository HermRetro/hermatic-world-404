import {
  copyFileSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

// Build the editor road separately so checks can exercise its streaming and
// traversal code without overwriting the playable game's export.
export function roadFixture() {
  // Vite resolves the project root. Use the same path for its output so
  // a second bundle clears the first even when macOS aliases the temp dir.
  const root = mkdtempSync(join(realpathSync(tmpdir()), 'world-404-road-'))
  const sources = ['src', 'assets', 'node_modules']
  function dispose() {
    const files = readdirSync(root)
    if (files.every((f) => [...sources, '404.html', 'dist'].includes(f)))
      rmSync(root, { recursive: true })
  }
  for (const dir of sources) symlinkSync(resolve(dir), join(root, dir), 'junction')
  copyFileSync('editor/road.html.txt', join(root, '404.html'))
  return { root, dist: join(root, 'dist'), dispose }
}

// The terrain editor and its atlas have their own instruments and draft map.
// Keep that development surface out of the desktop game and its web export.
export const roadPreview = {
  name: 'road-preview',
  transformIndexHtml: {
    order: 'pre',
    handler() {
      return readFileSync(new URL('../editor/road.html.txt', import.meta.url), 'utf8')
    },
  },
}
