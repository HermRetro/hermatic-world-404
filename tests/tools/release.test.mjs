import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { schedule } from '../../tools/ci.mjs'
import { testFiles } from '../../tools/test-part.mjs'
import { nextVersion, checkCandidate, platformJobs } from '../../scripts/release/publish.mjs'

test('Release tags advance numerically and never reuse a version', () => {
  assert.equal(nextVersion([]), '0.0.1')
  const tags = ['0.0.10', '0.0.9', '0.0.11-rc.1', '1.0.0']
  assert.equal(nextVersion(tags), '0.0.11')
  assert.equal(nextVersion(tags, '1.1.0'), '1.1.0')
  assert.throws(() => nextVersion(tags, '1.0.0'), /exists/)
  assert.throws(() => nextVersion(tags, 'v1.0.2'), /stable/)
})

test('Publication needs every requested job from the exact main push', () => {
  const run = { id: 1, head_sha: 'head', conclusion: 'success' }
  const jobs = platformJobs.map((name) => ({ name, conclusion: 'success' }))
  const api = (path) => (path.includes('/jobs?') ? { jobs } : { workflow_runs: [run] })
  const check = () => checkCandidate(api, 'head', platformJobs)
  check()
  jobs[0].conclusion = 'skipped'
  assert.throws(check, /did not pass/)
  run.head_sha = 'other'
  assert.throws(check, /successful checks/)
})

test('Publication waits for exactly the jobs of the workflow', () => {
  const workflow = readFileSync('.github/workflows/checks.yml', 'utf8')
  assert.match(workflow, /matrix: \$\{\{ fromJSON\(needs.plan.outputs.matrix\) \}\}/)
  assert.ok(workflow.includes('name: ${{ matrix.part }} (${{ matrix.os }})'))
  const desktop = workflow.split('\n  desktop:')[1]
  const systems = /os: \[(.+)\]/.exec(desktop)[1].split(', ')
  assert.deepEqual(systems, ['ubuntu-latest', 'macos-latest'])
  const jobs = schedule(testFiles()).include.map(({ part, os }) => part + ' (' + os + ')')
  for (const os of systems) jobs.push('desktop (' + os + ')')
  assert.deepEqual(platformJobs.toSorted(), jobs.sort())
})

import { asset, digest } from '../../scripts/release/upstream.mjs'
import { verifyEngine } from '../../tools/engine-package.mjs'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('Only the release tarball with matching package, commit and tag can be pinned', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'pin-test-'))
  t.after(() => {
    assert.deepEqual(readdirSync(dir), ['package'])
    rmSync(dir, { recursive: true })
  })
  mkdirSync(join(dir, 'package'))
  const pkg = { name: '@hermretro/hermatic-engine', version: '0.0.8', hermaticRevision: 'a'.repeat(40) }
  writeFileSync(join(dir, 'package/package.json'), JSON.stringify(pkg))
  const bytes = execFileSync('tar', ['-czf', '-', 'package/package.json'], { cwd: dir })
  const name = 'hermatic-engine.tgz'
  const item = { name, state: 'uploaded', size: bytes.length, digest: 'sha256:' + digest(bytes) }
  const pin = { version: pkg.version, revision: pkg.hermaticRevision, assets: [item] }
  const read = () => asset(pin, name, 1024 * 1024, () => bytes)
  assert.deepEqual(verifyEngine(read(), pin), pkg)
  assert.throws(() => verifyEngine(bytes, { ...pin, revision: 'b'.repeat(40) }), /does not match/)
  assert.throws(() => verifyEngine(bytes, { ...pin, version: '0.0.9' }), /does not match/)
  item.digest = 'sha256:' + '0'.repeat(64)
  assert.throws(read, /Checksum mismatch/)
  delete item.digest
  assert.throws(read, /invalid release asset/)
})
