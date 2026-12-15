import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const [revision, checkout = '../hermatic-engine'] = process.argv.slice(2)
if (!/^[a-f0-9]{40}$/.test(revision ?? '')) {
  throw Error('Usage: npm run pin-engine -- <full commit ID> [engine checkout]')
}

const root = fileURLToPath(new URL('../', import.meta.url))
const git = (...args) =>
  execFileSync('git', ['-C', resolve(checkout), ...args], { cwd: root, maxBuffer: 32 * 1024 * 1024 })
const name = '@hermretro/hermatic-engine'
const manifest = JSON.parse(git('show', revision + ':package.json'))
if (manifest.name !== name || git('cat-file', '-t', revision).toString().trim() !== 'commit') {
  throw Error('Expected a Hermatic Engine commit')
}

// Package a tested commit without requiring a token or a second checkout during CI.
const archive = git(
  'archive',
  '--format=tar.gz',
  '--prefix=package/',
  revision,
  '--',
  'package.json',
  'engine',
  'editor',
  'tools',
)
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json')))
const previous = pkg.dependencies?.[name]
const file = 'vendor/hermatic-engine-' + revision + '.tgz'
mkdirSync(resolve(root, 'vendor'), { recursive: true })
writeFileSync(resolve(root, file), archive)
execFileSync('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', 'file:' + file], {
  cwd: root,
  stdio: 'inherit',
})
if (previous !== 'file:' + file && /^file:vendor\/hermatic-engine-[a-f0-9]{40}\.tgz$/.test(previous)) {
  unlinkSync(resolve(root, previous.slice(5)))
}
