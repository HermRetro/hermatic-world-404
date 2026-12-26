// node tools/test-part.mjs lists the parts. Give it a name to run one. npm test runs everything.
import { globSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { join } from 'node:path'
import { run } from 'node:test'
import { spec } from 'node:test/reporters'

// Cold-start seconds. Mixed files have a separate estimate for the full local run.
const weights = JSON.parse(readFileSync(new URL('test-weights.json', import.meta.url), 'utf8'))
const kinds = {
  pages: { parts: 1, usual: 20 },
  // At four workers per Linux runner, thirteen jobs reach the duration of the
  // longest room file. More jobs would add setup time without finishing sooner.
  rooms: { parts: 4, hosted: 13, usual: 5 },
  walks: { parts: 8, usual: 300 },
}
const lands = globSync('src/lands/*/index.js').map((path) => path.split(/[\\/]/).at(-2))
const ofLand = RegExp(`^tests/lands/(${lands.join('|')})(-.+)?\\.test\\.mjs$`)
const walk = /tools\/lands\/(explore|through)\.mjs/
const page = /['"]playwright-core['"]|\bdist\//
const imports = /(?:from|import)\s*\(?\s*['"](\.[^'"]+\.m?js)['"]/g

export const testFiles = () =>
  globSync('tests/**/*.test.mjs')
    .map((path) => path.replaceAll('\\', '/'))
    .sort()

// A test may get its browser or its explorer through a helper. Some tests hold an import
// as text, which leads nowhere. The game itself never asks for either one.
function uses(pattern) {
  const known = new Map()
  function visit(path, source) {
    if (known.has(path)) return known.get(path)
    if (path.startsWith('src/') || (source === undefined && !existsSync(path))) return false
    known.set(path, false)
    source ??= readFileSync(path, 'utf8')
    const needs =
      pattern.test(source) ||
      [...source.matchAll(imports)].some(([, to]) => visit(join(path, '..', to).replaceAll('\\', '/')))
    known.set(path, needs)
    return needs
  }
  return visit
}

const opensPage = uses(page)
const explores = uses(walk)
export function kindOf(path, source) {
  if (ofLand.test(path) && explores(path, source)) return 'walks'
  return opensPage(path, source) ? 'pages' : 'rooms'
}

/** Deal to the worker that will be free first, spreading equal workers across the jobs. */
export function share(files, count, workers = 1) {
  const parts = Array.from({ length: count }, () => ({ seconds: 0, files: [] }))
  const slots = Array.from({ length: count * workers }, (_, i) => ({ part: parts[i % count], end: 0 }))
  for (const file of files.toSorted((a, b) => b.seconds - a.seconds)) {
    const slot = slots.reduce((first, one) => (one.end < first.end ? one : first))
    slot.end += file.seconds
    slot.part.seconds += file.seconds
    slot.part.files.push(file.path)
  }
  return parts
}

export function testParts(
  files = testFiles(),
  kind = kindOf,
  { times = {}, workers = 4, ci = false } = {},
) {
  const parts = {}
  const groups = Map.groupBy(files, (path) => kind(path))
  for (const [name, { parts: total, hosted, usual }] of Object.entries(kinds)) {
    const count = ci ? (hosted ?? total) : total
    const own = (groups.get(name) ?? []).map((path) => {
      const weight = weights[path]
      const estimate = typeof weight === 'number' ? weight : weight?.[ci ? 'ci' : 'local']
      return { path, seconds: times[path] ?? estimate ?? usual }
    })
    share(own, count, workers).forEach(
      (part, n) => (parts[count > 1 ? `${name}-${n + 1}` : name] = part),
    )
    groups.delete(name)
  }
  if (groups.size) throw Error('Unassigned tests: ' + [...groups.values()].flat().join(', '))
  return parts
}

// The CLI sorts its file arguments by name. run() starts them in the order we give it.
// A file's complete event includes starting the process and loading the game, even for short tests.
export async function check(files, report) {
  if (!files.length) throw Error('Empty test list')
  const times = {}
  const stream = run({ files, concurrency: availableParallelism() })
  stream.on('test:complete', ({ name, details }) => {
    if (!files.includes(name)) return
    times[name] = details.duration_ms / 1000
    console.log(`${details.passed ? 'Completed' : 'Failed'} ${name} (${times[name].toFixed(1)} s)`)
  })
  stream.on('test:summary', ({ success }) => {
    if (!success) process.exitCode = 1
  })
  for await (const line of stream.compose(spec)) process.stdout.write(line)
  if (process.exitCode) return
  if (report) {
    if (Object.keys(times).length !== files.length) throw Error('Missing file timings')
    writeFileSync(report, JSON.stringify(times))
  }
}

if (import.meta.main) {
  const parts = testParts()
  const name = process.argv[2]
  if (!name) {
    for (const [name, { seconds, files }] of Object.entries(parts))
      console.log(
        `${name}: ${files.length} files, about ${Math.round(seconds)} s\n  ${files.join('\n  ')}`,
      )
  } else {
    if (!parts[name]) throw Error('No part ' + name + ', only ' + Object.keys(parts).join(', '))
    await check(parts[name].files)
  }
}
