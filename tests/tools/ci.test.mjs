import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { canReuse, checkKind, collect, gameInputs, schedule } from '../../tools/ci.mjs'
import { kindOf, testFiles } from '../../tools/test-part.mjs'

const files = testFiles()
const all = schedule(files)
const linux = 'ubuntu-latest'
const mac = 'macos-latest'
const notes = 'tests/page/field-notes.test.mjs'
const room = 'tests/lands/kit/sky.test.mjs'
const walk = 'tests/lands/marsh-walks.test.mjs'
const mixed = 'tests/lands/burrows.test.mjs'

test('CI covers every short suite, with portable rooms once and pages on both systems', () => {
  const local = [
    'frontier/browser',
    'lands/blank-walks',
    'lands/harbour-ways',
    'lands/marsh-walks',
    'lands/mines-walks',
    'lands/mines-ways-back',
    'lands/mines-ways-in',
    'lands/seam-ways',
    'lands/undercroft-walks',
    'lands/waterworks-marks',
    'lands/waterworks-ways',
    'page/dropped',
    'page/journeys',
    'page/rides',
    'tools/play',
  ].map((path) => 'tests/' + path + '.test.mjs')
  assert.deepEqual(
    files.filter((path) => checkKind(path) === 'local'),
    local,
  )
  assert.equal(checkKind(mixed), 'rooms')
  assert.equal(checkKind('tests/tools/export.test.mjs'), 'pages')
  for (const os of [linux, mac]) {
    const jobs = all.include.filter((job) => job.os === os)
    const expected = files.filter(
      (file) => !local.includes(file) && (os === linux || kindOf(file) === 'pages'),
    )
    for (const job of jobs) {
      assert.match(job.part, /^(pages|rooms-\d+)$/)
      assert.ok(job.files.length)
      for (const path of job.files) assert.equal(checkKind(path), job.part.split('-')[0])
    }
    assert.deepEqual(jobs.flatMap((job) => job.files).sort(), expected)
  }
})

test('Timings belong to one platform and a changed page goes first even on a short run', () => {
  const profile = { times: { [linux]: { [room]: 2000, [mixed]: -1, [notes]: 2000 } } }
  const full = schedule(files, profile).include
  const first = (os, part) => full.find((job) => job.os === os && job.part === part).files[0]
  assert.equal(first(linux, 'rooms-1'), room)
  assert.equal(first(linux, 'pages'), notes)
  assert.notEqual(first(mac, 'pages'), notes)
  const latest = schedule(
    files,
    profile,
    false,
    ['tests/page/browser.test.mjs', notes],
    ['src/page/field-notes.css'],
  )
  for (const job of latest.include.filter(({ part }) => part === 'pages'))
    assert.deepEqual(job.files.slice(0, 2), [notes, 'tests/page/browser.test.mjs'])
  const pages = files.filter((path) => checkKind(path) === 'pages')
  for (const changed of [notes, 'src/page/field-notes.css']) {
    const short = schedule(files, profile, true, [changed]).include
    assert.deepEqual(
      short.map(({ os }) => os),
      [linux, mac],
    )
    for (const job of short) {
      assert.equal(job.part, 'pages')
      assert.equal(job.files[0], notes)
      assert.deepEqual(job.files.toSorted(), pages)
    }
  }
})

test('Only existing browser files can change without invalidating the game inputs', () => {
  const pages = new Set([notes])
  const entry = (path, version, mode = '100644') => mode + ' blob ' + version + '\t' + path + '\0'
  for (const path of [
    notes,
    'src/page/world.css',
    'src/page/field-notes.css',
    'tests/helpers/site.mjs',
  ]) {
    const input = gameInputs(entry(path, 'a'), pages)
    assert.equal(gameInputs(entry(path, 'b'), pages), input)
    assert.notEqual(gameInputs('', pages), input)
    assert.notEqual(gameInputs(entry(path, 'a', '120000'), pages), input)
  }
  assert.notEqual(gameInputs(entry(notes, 'a'), pages), gameInputs(entry(notes, 'a'), new Set()))
  const editor = 'tests/tools/editor.test.mjs'
  const tree = entry(editor, 'a') + entry('tests/helpers/site.mjs', 'b')
  assert.notEqual(gameInputs(tree, new Set([editor])), gameInputs(tree, new Set()))
  for (const path of [
    room,
    walk,
    'tests/page/aloud.test.mjs',
    'src/page/world-chart.js',
    'src/game/index.js',
    'vendor/engine.tgz',
    '.github/workflows/checks.yml',
    'package-lock.json',
    'docs/map.md',
    'unknown',
  ]) {
    assert.notEqual(gameInputs(entry(path, 'a'), pages), gameInputs(entry(path, 'b'), pages), path)
  }
})

test('Only a same-repository PR with complete, matching game results can reuse them', () => {
  const reports = all.include.filter((job) => job.part !== 'pages')
  const read = (os, part) => {
    const job = reports.find((one) => one.os === os && one.part === part)
    return job && Object.fromEntries(job.files.map((path) => [path, 5]))
  }
  const profile = { times: collect(all, read), tree: 'a'.repeat(40), inputs: 'unchanged' }
  const current = { tree: 'new', inputs: 'unchanged' }
  assert.ok(canReuse(profile, current, files, true))
  assert.ok(!canReuse(profile, current, files, false))
  assert.ok(!canReuse(undefined, current, files, true))
  assert.ok(!canReuse(profile, profile, files, true))
  assert.ok(!canReuse(profile, { ...current, inputs: 'changed' }, files, true))
  profile.times[linux][mixed] = -1
  assert.ok(!canReuse(profile, current, files, true))
  profile.times[linux][mixed] = 5
  delete profile.times[linux][room]
  assert.ok(!canReuse(profile, current, files, true))
  assert.throws(() => collect({ include: [...reports, reports[0]] }, read), /duplicate/)
  assert.throws(() => collect(all, () => undefined), /Missing/)
})

test('Every packaged edition gets a static check and the desktop jobs need no browser', () => {
  const workflow = readFileSync('.github/workflows/checks.yml', 'utf8')
  const desktop = workflow.split('\n  desktop:')[1]
  const checks = [...desktop.matchAll(/node tools\/check-export\.mjs (\w+)/g)].map((match) => match[1])
  assert.deepEqual(checks.sort(), ['native', 'portable', 'pwa', 'wasm', 'webview'])
  assert.doesNotMatch(desktop, /playwright|chromium/i)
  assert.doesNotMatch(
    workflow,
    /npm (test|run (test:native|check:web))|check-(web|native)\.mjs|--replay/,
  )
})

test('Only the CI runner opts out of playtests in mixed files', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'mixed-tests-'))
  const file = 'tests/mixed.test.mjs'
  mkdirSync(join(dir, 'tests'))
  const helper = new URL('../helpers/playtest.mjs', import.meta.url)
  writeFileSync(
    join(dir, file),
    `import test from 'node:test'
     import { playtest } from '${helper}'
     test('short movement', () => {})
     playtest('whole land', () => { throw Error('long walk ran') })`,
  )
  const part = 'rooms-1'
  const os = linux
  const report = os + '-' + part + '.json'
  t.after(() => {
    const paths = readdirSync(dir, { recursive: true }).map((name) => name.replaceAll('\\', '/'))
    assert.deepEqual(paths.sort(), ['tests', file, report])
    rmSync(dir, { recursive: true })
  })
  const env = { ...process.env, RUNNER_TEMP: dir, CI: 'true' }
  delete env.NODE_TEST_CONTEXT
  delete env.WORLD_404_CHECKS
  const run = (...args) => spawnSync(process.execPath, args, { cwd: dir, encoding: 'utf8', env })
  const local = run('--test', file)
  assert.equal(local.status, 1, local.stderr)
  assert.match(local.stdout, /long walk ran/)
  const runner = fileURLToPath(new URL('../../tools/ci.mjs', import.meta.url))
  env.ASSIGNMENT = JSON.stringify({ os, part, files: JSON.stringify([file]) })
  const automatic = run(runner, 'test')
  assert.equal(automatic.status, 0, automatic.stderr + automatic.stdout)
  assert.match(automatic.stdout, /✔ short movement/)
  assert.match(automatic.stdout, /whole land .*# SKIP/)
  assert.deepEqual(Object.keys(JSON.parse(readFileSync(join(dir, report)))), [file])
})

test('The runner keeps file order, times complete files and propagates failures', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'game-tests-'))
  const report = join(dir, 'times.json')
  const runner = join(dir, 'run.mjs')
  const module = new URL('../../tools/test-part.mjs', import.meta.url)
  writeFileSync(
    runner,
    "import { check } from '" + module + "'\nawait check(process.argv.slice(2), 'times.json')\n",
  )
  const fixture = (name, body) =>
    writeFileSync(
      join(dir, name),
      "import test from 'node:test'\ntest('" + name + "', () => {" + body + '})',
    )
  fixture('a.mjs', '')
  fixture('z.mjs', '')
  fixture('bad.mjs', "throw Error('example failure')")
  t.after(() => {
    assert.deepEqual(readdirSync(dir).sort(), ['a.mjs', 'bad.mjs', 'run.mjs', 'times.json', 'z.mjs'])
    rmSync(dir, { recursive: true })
  })
  const env = { ...process.env }
  delete env.NODE_TEST_CONTEXT
  const run = (...files) =>
    spawnSync(process.execPath, [runner, ...files], { cwd: dir, encoding: 'utf8', env })
  const bad = run('bad.mjs')
  assert.equal(bad.status, 1, bad.stderr)
  assert.match(bad.stdout, /example failure/)
  assert.equal(existsSync(report), false)
  const ok = run('z.mjs', 'a.mjs')
  assert.equal(ok.status, 0, ok.stderr)
  assert.match(ok.stdout, /✔ z\.mjs[\s\S]*✔ a\.mjs/)
  const times = JSON.parse(readFileSync(report, 'utf8'))
  assert.deepEqual(Object.keys(times).sort(), ['a.mjs', 'z.mjs'])
  assert.ok(Object.values(times).every((seconds) => seconds > 0))
})
