import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { relative, join } from 'node:path'
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import manifest from '../dist/manifest.json' with { type: 'json' }
import project from '../package.json' with { type: 'json' }

test('The web export identifies the exact engine and contains only runtime files', () => {
  const dependency = project.dependencies['@hermretro/hermatic-engine']
  assert.equal(dependency, 'file:vendor/hermatic-engine-' + manifest.engineRevision + '.tgz')
  const archive = gunzipSync(readFileSync(dependency.slice(5)))
  assert.ok(archive.subarray(0, 1024).includes('comment=' + manifest.engineRevision + '\n'))
  assert.equal(manifest.entry, '404.html')
  const actual = readdirSync('dist', { recursive: true, withFileTypes: true })
    .filter((file) => file.isFile())
    .map((file) => relative('dist', join(file.parentPath, file.name)))
    .sort()
  assert.deepEqual(actual, [...Object.keys(manifest.files), 'manifest.json'].sort())
  for (const [name, hash] of Object.entries(manifest.files)) {
    assert.match(name, /^(404\.html|assets\/world-404\/[\w.-]+\.(js|css|png|ttf|woff2))$/)
    assert.equal(
      createHash('sha256')
        .update(readFileSync('dist/' + name))
        .digest('hex'),
      hash,
    )
  }
})
