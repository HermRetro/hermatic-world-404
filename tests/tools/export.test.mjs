import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { verifyEngine } from '../../tools/engine-package.mjs'
import { stable } from '../../scripts/release/upstream.mjs'
import { checkExport } from '../../tools/check-export.mjs'
import project from '../../package.json' with { type: 'json' }

test('The web export identifies the exact engine and contains only runtime files', () => {
  const manifest = checkExport('web', 'dist/')
  const dependency = project.dependencies['@hermretro/hermatic-engine']
  assert.equal(dependency, 'file:vendor/hermatic-engine-' + manifest.engineRevision + '.tgz')
  const bytes = readFileSync(dependency.slice(5))
  const engine = JSON.parse(readFileSync('node_modules/@hermretro/hermatic-engine/package.json'))
  assert.match(engine.version, stable)
  assert.deepEqual(
    verifyEngine(bytes, { version: engine.version, revision: manifest.engineRevision }),
    engine,
  )
  const lock = JSON.parse(readFileSync('package-lock.json')).packages[
    'node_modules/@hermretro/hermatic-engine'
  ]
  assert.equal(lock.version, engine.version)
  assert.equal(lock.resolved, dependency)
  assert.equal(lock.integrity, 'sha512-' + createHash('sha512').update(bytes).digest('base64'))
  for (const name of Object.keys(manifest.files))
    assert.match(name, /^(404\.html|assets\/world-404\/[\w.-]+\.(js|css|png|ttf|woff2))$/)
})

test('Package checks catch a changed file, an extra file and the wrong edition without launching it', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'world-package-'))
  const entry = '404.html'
  const html = '<script src="data:text/javascript;base64,YWJj"></script>'
  const files = { [entry]: createHash('sha256').update(html).digest('hex') }
  const manifest = { id: 'world-404', format: 1, entry, files, engineRevision: 'a'.repeat(40) }
  t.after(() => {
    const written = readdirSync(dir)
    assert.ok(written.every((name) => [entry, 'manifest.json', 'extra.js'].includes(name)))
    rmSync(dir, { recursive: true })
  })
  writeFileSync(join(dir, entry), html)
  writeFileSync(join(dir, 'manifest.json'), JSON.stringify(manifest))
  const check = () => checkExport('portable', dir)
  assert.deepEqual(check(), manifest)
  assert.throws(() => checkExport('wasm', dir), assert.AssertionError)
  writeFileSync(join(dir, entry), 'changed')
  assert.throws(check, /404\.html/)
  writeFileSync(join(dir, entry), html)
  writeFileSync(join(dir, 'extra.js'), 'extra')
  assert.throws(check, /extra\.js/)
})
