// Runs one part of all the tests, as the jobs on GitHub share them: node tools/test-part.mjs rooms-2
// Without a name it lists what belongs to which part. `npm test` runs everything at once.
import { spawnSync } from 'node:child_process'
import { existsSync, globSync, readFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { join } from 'node:path'

// Seconds of processor each long file took. It only decides who goes with whom, so it may be out of date.
const weights = JSON.parse(readFileSync(new URL('test-weights.json', import.meta.url), 'utf8'))
// Pages need the finished build and a browser. Walks go through whole lands with nothing but the rules of the
// game: no picture, no sound, no browser. One system is enough for them. Everything else is a room, a thing or a
// tool, and runs on both.
const kinds = {
  pages: { parts: 1, usual: 20 },
  rooms: { parts: 3, usual: 5 },
  walks: { parts: 8, usual: 300 },
}
const lands = globSync('src/lands/*/index.js').map((path) => path.split(/[\\/]/).at(-2))
const ofLand = RegExp(`^tests/lands/(${lands.join('|')})(-.+)?\\.test\\.mjs$`)
const walk = /tools\/lands\/(explore|through)\.mjs/
const page = /'playwright-core'|\bdist\//
const imports = /(?:from|import)\s*\(?\s*'(\.[^']+\.m?js)'/g

export const testFiles = () =>
  globSync('tests/**/*.test.mjs')
    .map((path) => path.replaceAll('\\', '/'))
    .sort()

// Most tests get their browser from a tool, and that from another one. The game itself never asks for one.
const known = new Map()
function opensPage(path, source) {
  // Some tests hold an import as a text, which leads nowhere.
  if (path.startsWith('src/') || (!source && !existsSync(path))) return false
  if (known.has(path)) return known.get(path)
  known.set(path, false)
  source ??= readFileSync(path, 'utf8')
  const needs =
    page.test(source) || [...source.matchAll(imports)].some(([, to]) => opensPage(join(path, '..', to)))
  known.set(path, needs)
  return needs
}

export function kindOf(path, source = readFileSync(path, 'utf8')) {
  if (ofLand.test(path) && walk.test(source)) return 'walks'
  return opensPage(path, source) ? 'pages' : 'rooms'
}

/** The heaviest file first, each to the part that has least to do. */
export function share(files, count) {
  const parts = Array.from({ length: count }, () => ({ seconds: 0, files: [] }))
  for (const file of files.toSorted((a, b) => b.seconds - a.seconds)) {
    const part = parts.reduce((least, one) => (one.seconds < least.seconds ? one : least))
    part.seconds += file.seconds
    part.files.push(file.path)
  }
  return parts
}

/** Every part by its name: `{ seconds, files }`. */
export function testParts(files = testFiles(), kind = kindOf) {
  const parts = {}
  for (const [name, { parts: count, usual }] of Object.entries(kinds)) {
    const own = files
      .filter((path) => kind(path) === name)
      .map((path) => ({ path, seconds: weights[path] ?? usual }))
    share(own, count).forEach((part, n) => (parts[count > 1 ? `${name}-${n + 1}` : name] = part))
  }
  return parts
}

if (import.meta.main) {
  const parts = testParts()
  const name = process.argv[2]
  if (!name)
    for (const [name, { seconds, files }] of Object.entries(parts))
      console.log(
        `${name}: ${files.length} files, about ${Math.round(seconds)} s\n  ${files.join('\n  ')}`,
      )
  else if (!parts[name]) throw Error('No part ' + name + ', only ' + Object.keys(parts).join(', '))
  // Without a file node would run every test there is.
  else if (parts[name].files.length) {
    const args = ['--test', '--test-concurrency=' + availableParallelism(), ...parts[name].files]
    process.exitCode = spawnSync(process.execPath, args, { stdio: 'inherit' }).status ?? 1
  }
}
