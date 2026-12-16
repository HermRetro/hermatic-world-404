import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { enginePin } from '../../tools/engine-package.mjs'
import { platformJobs, release } from './publish.mjs'
import { digest } from './upstream.mjs'

export function packGame(out, version, revision, engine) {
  const manifest = JSON.parse(readFileSync('dist/manifest.json'))
  if (
    manifest.id !== 'world-404' ||
    manifest.entry !== '404.html' ||
    manifest.revision !== revision ||
    manifest.engineRevision !== engine.revision ||
    !manifest.files['404.html']
  )
    throw Error('Expected the tested web export for the current game and engine')
  const paths = Object.keys(manifest.files)
  for (const path of paths) {
    if (path !== manifest.entry && !/^assets\/world-404\/[\w-]+\.(js|css|png|ttf|woff2)$/.test(path))
      throw Error('Unexpected game asset ' + path)
    if (digest(readFileSync(join('dist', path))) !== manifest.files[path])
      throw Error('Changed asset ' + path)
  }
  const bundle = join(out, 'world-404-web.tar.gz')
  const pin = join(out, 'manifest.json')
  execFileSync('tar', ['-czf', bundle, ...paths], {
    cwd: 'dist',
    env: { ...process.env, COPYFILE_DISABLE: '1' },
  })
  writeFileSync(
    pin,
    JSON.stringify(
      {
        ...manifest,
        version,
        engineVersion: engine.version,
        archiveSha256: digest(readFileSync(bundle)),
      },
      null,
      2,
    ) + '\n',
  )
  return {
    assets: [bundle, pin],
    notes:
      'World 4-04 ' +
      version +
      ' from ' +
      revision +
      '\n\nHermatic Engine ' +
      engine.version +
      ' at ' +
      engine.revision,
  }
}

if (import.meta.main) {
  let engine
  release({
    repo: 'hermatic-world-404',
    title: 'World 4-04',
    jobs: platformJobs,
    prepare(write) {
      const pin = enginePin(write)
      if (pin && engine && pin.revision !== engine.revision)
        throw Error('Engine release changed during preparation')
      engine = pin
      return !!pin
    },
    build: (out, version, revision) => packGame(out, version, revision, engine),
  })
}
