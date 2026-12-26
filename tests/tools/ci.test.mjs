import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { canReuse, collect, gameInputs, schedule } from '../../tools/ci.mjs'
import { kindOf, testFiles } from '../../tools/test-part.mjs'

const files = testFiles()
const all = schedule(files)
const linux = 'ubuntu-latest'
const mac = 'macos-latest'
const notes = 'tests/page/field-notes.test.mjs'
const room = 'tests/lands/kit/sky.test.mjs'
const walk = 'tests/lands/marsh-tools.test.mjs'

test('The full matrix covers each file once per system, with whole walks on Linux alone', () => {
  for (const os of [linux, mac]) {
    const jobs = all.include.filter((job) => job.os === os)
    const expected = files.filter((file) => os === linux || kindOf(file) !== 'walks')
    for (const job of jobs) {
      assert.ok(job.files.length)
      for (const path of job.files) assert.equal(kindOf(path), job.part.split('-')[0])
    }
    assert.deepEqual(jobs.flatMap((job) => job.files).sort(), expected)
  }
})

test('Timings belong to one platform and a changed page goes first even on a short run', () => {
  const profile = { times: { [linux]: { [room]: 2000, [walk]: -1 }, [mac]: { [room]: null } } }
  const full = schedule(files, profile).include
  const firstRoom = (os) => full.find((job) => job.os === os && job.part === 'rooms-1').files[0]
  assert.equal(firstRoom(linux), room)
  assert.notEqual(firstRoom(mac), room)
  const latest = schedule(
    files,
    profile,
    false,
    ['tests/page/browser.test.mjs', notes],
    ['src/page/field-notes.css'],
  )
  for (const job of latest.include.filter(({ part }) => part === 'pages'))
    assert.deepEqual(job.files.slice(0, 2), [notes, 'tests/page/browser.test.mjs'])
  const pages = files.filter((path) => kindOf(path) === 'pages')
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
  profile.times[linux][walk] = -1
  assert.ok(!canReuse(profile, current, files, true))
  profile.times[linux][walk] = 5
  delete profile.times[mac][room]
  assert.ok(!canReuse(profile, current, files, true))
  assert.throws(() => collect({ include: [...reports, reports[0]] }, read), /duplicate/)
  assert.throws(() => collect(all, () => undefined), /Missing/)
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
