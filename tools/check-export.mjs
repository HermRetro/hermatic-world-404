// Inspect the finished package without launching a browser or the native player.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { accessSync, constants, readFileSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, relative, resolve, sep } from 'node:path'

export function checkExport(target, dir = 'dist') {
  const read = (path) => readFileSync(join(dir, path))
  const manifest = JSON.parse(read('manifest.json'))
  const { id, entry, files } = manifest
  assert.equal(manifest.format, 1)
  assert.equal(id, 'world-404')
  const actual = readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((file) => !file.isDirectory())
    .map((file) => {
      assert.ok(file.isFile(), 'Unexpected link or special file: ' + file.name)
      return relative(dir, join(file.parentPath, file.name)).replaceAll(sep, '/')
    })
  assert.deepEqual(actual.sort(), [...Object.keys(files), 'manifest.json'].sort())
  assert.ok(Object.hasOwn(files, entry), 'Missing entry ' + entry)
  for (const [path, hash] of Object.entries(files)) {
    const bytes = read(path)
    assert.ok(bytes.length, 'Empty file: ' + path)
    assert.equal(createHash('sha256').update(bytes).digest('hex'), hash, path)
    if (target === 'native') {
      for (const local of [homedir(), resolve('.')])
        assert.equal(bytes.includes(local), false, 'Private build path in ' + path)
    }
  }

  if (target === 'native') {
    assert.equal(manifest.platform, process.platform)
    const app = process.platform === 'darwin' ? id + '.app/Contents/' : ''
    const resources = app ? app + 'Resources/' : ''
    assert.equal(entry, app ? app + 'MacOS/' + id : id + (process.platform === 'win32' ? '.exe' : ''))
    accessSync(join(dir, entry), constants.X_OK)
    const expected = [entry, resources + 'game.hpk', resources + 'LICENSES.txt']
    if (app) expected.push(app + 'Info.plist')
    assert.deepEqual(Object.keys(files).sort(), expected.sort())
    return manifest
  }

  assert.equal(entry, '404.html')
  assert.match(manifest.engineRevision, /^[0-9a-f]{40}$/)
  const html = read(entry).toString()
  switch (target) {
    case 'portable':
      assert.deepEqual(Object.keys(files), [entry])
      assert.ok(html.includes('data:text/javascript;base64,'))
      break
    case 'pwa': {
      const app = JSON.parse(read('game.webmanifest'))
      assert.equal(app.start_url, './' + entry)
      for (const path of ['sw.js', 'register.js', ...app.icons.map((icon) => icon.src)])
        assert.ok(Object.hasOwn(files, path), path)
      assert.ok(html.includes('href="./game.webmanifest"') && html.includes('src="./register.js"'))
      break
    }
    case 'webview':
      assert.match(html, /src="\.\/assets\/world-404\//)
      assert.doesNotMatch(html, /(?:href|src)="\/assets\//)
      break
    case 'wasm':
      assert.equal(manifest.wasm, true)
      break
    case 'web':
      assert.match(html, /src="\/assets\/world-404\//)
      break
    default:
      throw Error('Unknown export: ' + target)
  }
  return manifest
}

if (import.meta.main) checkExport(process.argv[2])
