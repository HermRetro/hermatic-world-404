// Exercise the actual exported game rather than an SDK fixture.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const manifest = JSON.parse(readFileSync('dist/manifest.json', 'utf8'))
assert.equal(manifest.platform, process.platform)
for (const path of Object.keys(manifest.files)) {
  const output = readFileSync(join('dist', path))
  for (const local of [homedir(), resolve('.')])
    assert.equal(output.includes(local), false, 'private build path in ' + path)
}
const route = []
const hold = (frames, keys = 0) => route.push({ frames, keys })
const use = () => hold(1, 32)
hold(366, 2)
hold(3)
use()
hold(2)
hold(64, 2)
hold(2)
use()
hold(31, 2)
use()
// Haul at the three buoys. Passing the channel without doing so locks the lamp.
for (const frames of [55, 60, 64]) {
  hold(frames, 2)
  use()
}
hold(95, 2)
use()
hold(26, 2)
use()
hold(90, 2)
use()
for (const region of [
  'drowned',
  'shore',
  'amber',
  'ember',
  'root',
  'rail',
  'frost',
  'cloud',
  'glass',
  'silent',
  'basin',
]) {
  if (region === 'rail') {
    hold(108, 2)
    use()
    hold(275, 2)
    use()
    hold(118, 2)
  } else if (region === 'drowned') hold(683, 18)
  else hold(418, 2)
  use()
}
hold(2, 128)
const scratch = mkdtempSync(join(tmpdir(), 'world404-replay-'))
try {
  const file = join(scratch, 'route.json')
  function replay(steps) {
    writeFileSync(file, JSON.stringify(steps))
    return JSON.parse(
      execFileSync(resolve('dist', manifest.entry), ['--replay', file], { timeout: 240000 }),
    )
  }
  // The reed bed, the stone form and the little pier are three stops before the ferry.
  const jobs = []
  const stops = []
  for (const frames of [288, 16, 46]) {
    jobs.push({ keys: 2, frames }, { frames: 5 })
    stops.push(jobs.length - 1)
    jobs.push({ keys: 32, frames: 1 }, { frames: 1 })
  }
  const lake = replay([...jobs, { keys: 2, frames: 16 }, { frames: 5 }]).checkpoints
  assert.deepEqual(
    stops.map((i) => lake[i].action),
    ['Cut reeds', 'Bind reeds', 'Set sail'],
  )
  assert.equal(lake.at(-1).errands, 3)
  assert.equal(lake.at(-1).action, 'Voyage')
  const cabin = replay([{ keys: 1, frames: 54 }, { frames: 4 }, { keys: 32, frames: 1 }, { frames: 30 }])
  assert.equal(cabin.checkpoints.at(-1).room, 'cabin')
  // Hold right until the very end of the road. The bell calls her down
  // without asking her to take a step back to find the bucket.
  const rocks = replay([
    { keys: 2, frames: 496 },
    { frames: 2 },
    { keys: 32, frames: 1 },
    { frames: 240 },
  ])
  assert.equal(rocks.checkpoints[1].action, 'Down')
  assert.equal(rocks.checkpoints.at(-1).trail, 'Sunken Wharf')
  assert.ok(rocks.checkpoints.every((step) => !('coins' in step)))
  const report = replay(route)
  const { checkpoints, ...stats } = report
  const last = checkpoints.at(-1)
  assert.equal(last.visited, 12)
  assert.equal(last.region, 'coast')
  assert.equal(last.phase, 'map')
  assert.ok(last.star && last.story.restored)
  assert.ok(checkpoints.some((c) => c.ride === 'train'))
  assert.ok(checkpoints.some((c) => c.ride === 'boat'))
  assert.ok(report.surfaceBytes < 96 * 1024 * 1024)
  console.log({ ...stats, last })
} finally {
  if (readdirSync(scratch).every((f) => f === 'route.json')) rmSync(scratch, { recursive: true })
}
