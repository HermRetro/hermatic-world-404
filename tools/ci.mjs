// One schedule per workflow run. A worker never has to restore the same cache as its neighbours.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { check, kindOf, testFiles, testParts } from './test-part.mjs'

const workers = { 'ubuntu-latest': 4, 'macos-latest': 3 }
const journeys = new Set([
  'tests/frontier/browser.test.mjs',
  'tests/page/dropped.test.mjs',
  'tests/page/journeys.test.mjs',
  'tests/page/rides.test.mjs',
  'tests/tools/play.test.mjs',
])

// A whole walk stays local. When only some tests walk the land, those use
// playtest() and the other cases in the file run in the ordinary rooms job.
export function checkKind(path) {
  if (journeys.has(path)) return 'local'
  const kind = kindOf(path)
  if (kind !== 'walks') return kind
  return readFileSync(path, 'utf8').includes('../helpers/playtest.mjs') ? 'rooms' : 'local'
}

const browserOnly = new Set([
  'src/page/world.css',
  'src/page/field-notes.css',
  'tests/helpers/site.mjs',
  'tests/helpers/game-page.mjs',
])
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })

// Compare the whole merge tree to a successful run. Keep file names and modes, including those
// of browser tests. An added, deleted, renamed or reclassified test needs a full run.
export function gameInputs(tree, pages) {
  const hash = createHash('sha256')
  // Changing a shared helper can move even an untouched test into or out of the browser job.
  hash.update(JSON.stringify([...pages].sort()) + '\0')
  for (const entry of tree.split('\0')) {
    const path = entry.slice(entry.indexOf('\t') + 1)
    const browser = browserOnly.has(path) || (path.startsWith('tests/page/') && pages.has(path))
    hash.update(browser && entry.startsWith('100644 blob ') ? 'page\t' + path : entry)
    hash.update('\0')
  }
  return hash.digest('hex')
}

function revision(files) {
  const pages = new Set(files.filter((path) => checkKind(path) === 'pages'))
  return {
    tree: git('rev-parse', 'HEAD^{tree}').trim(),
    inputs: gameInputs(git('ls-tree', '-r', '-z', 'HEAD'), pages),
  }
}

const valid = (n) => Number.isFinite(n) && n > 0 && n < 24 * 3600

// Even a full set of durations is only evidence for the exact game inputs it was collected on.
export function canReuse(profile, current, files, sameRepoPR) {
  if (
    !sameRepoPR ||
    !/^[0-9a-f]{40}$/.test(profile?.tree) ||
    profile.tree === current.tree ||
    profile.inputs !== current.inputs
  )
    return false
  return files.every(
    (path) => checkKind(path) !== 'rooms' || valid(profile.times?.['ubuntu-latest']?.[path]),
  )
}

function pageTests(paths) {
  const first = new Set(paths)
  for (const path of paths) {
    const page = /^src\/page\/([\w-]+)\.(?:css|js)$/.exec(path)
    if (page) first.add('tests/page/' + page[1] + '.test.mjs')
  }
  return first
}

// Checkouts of a PR normally have a merge commit and both parents. A missing parent should
// only cost us the start order, never prevent the tests from running.
function diff(a, b) {
  try {
    return git('diff', '--name-only', '-z', '--no-renames', a, b).split('\0')
  } catch {
    console.warn('No diff available for ' + a + ' and ' + b + '. Using timing order.')
    return []
  }
}

export function schedule(files, profile, pagesOnly = false, changed = [], latest = []) {
  const recent = pageTests(latest)
  const touched = pageTests(changed)
  const priority = (path) => (recent.has(path) ? 2 : touched.has(path) ? 1 : 0)
  const include = []
  const { pages = [], rooms = [] } = Object.groupBy(files, checkKind)
  for (const [os, cores] of Object.entries(workers)) {
    const times = Object.fromEntries(
      Object.entries(profile?.times?.[os] ?? {}).filter(([, n]) => valid(n)),
    )
    const assigned = !pagesOnly && os === 'ubuntu-latest' ? [...pages, ...rooms] : pages
    const parts = testParts(assigned, checkKind, { workers: cores, times, ci: true })
    for (const [part, group] of Object.entries(parts)) {
      if (!group.files.length) continue
      if (part === 'pages') group.files.sort((a, b) => priority(b) - priority(a))
      include.push({ os, part, files: group.files })
    }
  }
  return { include }
}

// Keep passing room timings even when a browser job needs a fix.
export function collect(matrix, read) {
  const times = {}
  for (const { os, part, files } of matrix.include) {
    const report = read(os, part)
    if (!report && part === 'pages') continue
    if (!report || Object.keys(report).length !== files.length)
      throw Error('Missing results for ' + os + ' ' + part)
    const seen = (times[os] ??= {})
    for (const path of files) {
      if (!valid(report[path]) || path in seen) throw Error('Missing or duplicate result for ' + path)
      seen[path] = report[path]
    }
  }
  return times
}

function cached(path) {
  if (!existsSync(path)) return
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch {
    console.warn('Unreadable timing cache. Running all tests.')
  }
}

if (import.meta.main) {
  const env = process.env
  const files = testFiles()
  const profilePath = join(env.RUNNER_TEMP, 'game-times.json')
  const output = (name, value) =>
    appendFileSync(env.GITHUB_OUTPUT, name + '=' + JSON.stringify(value) + '\n')
  switch (process.argv[2]) {
    case 'plan': {
      const profile = cached(profilePath)
      const pr = env.GITHUB_EVENT_NAME === 'pull_request'
      const sameRepo = pr && env.HEAD_REPO === env.GITHUB_REPOSITORY
      const pagesOnly = canReuse(profile, revision(files), files, sameRepo)
      // On a PR the checkout is the merge, with the base first and the PR head second.
      // Diffing is only for start order. It never decides what can be left out.
      const matrix = schedule(
        files,
        profile,
        pagesOnly,
        pr ? diff('HEAD^1', 'HEAD') : [],
        pr ? diff('HEAD^2^1', 'HEAD^2') : [],
      )
      console.log(
        pagesOnly ? 'Only browser inputs changed since the rooms passed.' : 'Running all CI checks.',
      )
      for (const { os, part, files } of matrix.include) console.log(os, part, files.length, files[0])
      // Matrix fields stay scalar. Pass the file list as data, never as shell arguments.
      output('matrix', {
        include: matrix.include.map(({ os, part, files }) => ({
          os,
          part,
          files: JSON.stringify(files),
        })),
      })
      output('full', !pagesOnly)
      break
    }
    case 'test': {
      const { os, part, files: list } = JSON.parse(env.ASSIGNMENT)
      const assigned = JSON.parse(list)
      if (
        !Array.isArray(assigned) ||
        new Set(assigned).size !== assigned.length ||
        !Object.hasOwn(workers, os) ||
        !(part === 'pages' || (os === 'ubuntu-latest' && /^rooms-\d+$/.test(part))) ||
        !assigned.every((path) => files.includes(path) && checkKind(path) === part.split('-')[0])
      )
        throw Error('Unexpected test assignment for ' + part)
      env.WORLD_404_CHECKS = '1'
      await check(assigned, join(env.RUNNER_TEMP, os + '-' + part + '.json'))
      break
    }
    case 'record': {
      const matrix = JSON.parse(env.SCHEDULE)
      for (const job of matrix.include) job.files = JSON.parse(job.files)
      const times = collect(matrix, (os, part) =>
        cached(join(env.RUNNER_TEMP, 'times', os + '-' + part + '.json')),
      )
      const current = revision(files)
      const profile = { ...current, times }
      writeFileSync(profilePath, JSON.stringify(profile))
      break
    }
    default:
      throw Error('Expected plan, test or record')
  }
}
