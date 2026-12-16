import { execFileSync } from 'node:child_process'
import { readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { asset, digest, latest, preparePin } from '../scripts/release/upstream.mjs'

const name = '@hermretro/hermatic-engine'
const fileFor = (revision) => 'vendor/hermatic-engine-' + revision + '.tgz'
const dependency = () => JSON.parse(readFileSync('package.json')).dependencies[name].slice(5)

export function verifyEngine(bytes, release) {
  const pkg = JSON.parse(execFileSync('tar', ['-xOzf', '-', 'package/package.json'], { input: bytes }))
  if (pkg.name !== name || pkg.version !== release.version || pkg.hermaticRevision !== release.revision)
    throw Error('Engine package does not match the release tag and commit')
  return pkg
}

export function installEngine(release, bytes) {
  verifyEngine(bytes, release)
  const previous = dependency()
  const file = fileFor(release.revision)
  if (file === previous) {
    if (digest(readFileSync(file)) !== digest(bytes))
      throw Error('The pinned engine archive has changed')
    return false
  }
  writeFileSync(file, bytes, { flag: 'wx' })
  execFileSync('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', 'file:' + file], {
    stdio: 'inherit',
  })
  if (dependency() !== file) throw Error('Failed to update engine dependency')
  if (/^vendor\/hermatic-engine-[a-f0-9]{40}\.tgz$/.test(previous)) {
    readFileSync(previous)
    unlinkSync(previous)
  }
  return true
}

export function enginePin(write, commit = true) {
  const release = latest('HermRetro/hermatic-engine')
  if (!release) {
    const message = 'Waiting for the first stable Hermatic Engine release'
    if (write) throw Error(message)
    console.log(message)
    return null
  }
  const { version, revision } = release
  const message = 'Use Hermatic Engine ' + version
  console.log(message, revision)
  if (write) {
    const bytes = asset(release, 'hermatic-engine.tgz', 32 * 1024 * 1024)
    if (installEngine(release, bytes) && commit) {
      preparePin(message, ['vendor', 'package.json', 'package-lock.json'])
      return null
    }
  }
  return release
}
