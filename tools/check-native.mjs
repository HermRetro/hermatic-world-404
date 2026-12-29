// Replay the exported game in its sandboxed player. No personal save is read.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { checkExport } from './check-export.mjs'
import { circuit, climbInputs, jumpInputs, walkInputs } from './walk-world.mjs'
import { ascents, crossings, districts, lake, spawn } from '../src/explore/routes.js'
import { rideSeconds, upward, wander } from '../src/explore/walk.js'

const manifest = checkExport('native')
const route = []
const stops = []
const climbed = []
const world = process.argv.includes('--world')
const hold = (frames, keys = 0) => route.push({ frames, keys })
// Plan the keystrokes at each landing. The native replay receives only
// the key stream and starts from a fresh game, without any staged saves.
let rehearsal = wander()
function walk(to) {
  route.push(...walkInputs(rehearsal, to))
}
function landing(s) {
  const state = { id: s.site.id, x: s.x - s.site.left, trail: s.ground.trail }
  rehearsal = wander({ getItem: () => JSON.stringify(state) })
  rehearsal.storage = null
}

function board(s, use = true) {
  const i = route.length - 1
  hold(1, use || (s.vista && !upward(s)) ? 32 : upward(s) ? 8 : 16)
  hold(Math.ceil((rideSeconds[s.kind] ?? 3.3) * 60) + 14)
  stops.push({ i, s })
  landing(s.to)
}

function jump(a, entering) {
  route.push(...jumpInputs(rehearsal, a, entering))
}

function climb(r) {
  const i = route.length - 1
  const up = climbInputs(rehearsal, r, true, true)
  route.push(...up.actions)
  const peak = route.length - 1
  const down = climbInputs(rehearsal, r, false)
  route.push(...down.actions)
  climbed.push({ i, r, up, peak, down })
}

hold(1)
if (world) {
  assert.equal(circuit(walk, board, climb, jump), crossings.length * 2)
  assert.equal(climbed.length, ascents.length)
} else {
  // The lower walk and ferry, then the balloon and the lift out of the
  // harbour. Finish at the lake with an ordinary jump and open the map.
  function visit(from, destination) {
    const s = districts.get(from).stops.find((s) => s.name === destination)
    walk(s.x)
    board(s)
    return s.to
  }
  function back(s) {
    walk(s.x)
    board(s, false)
  }
  const wharf = visit(lake.id, 'Sunken Wharf')
  back(visit(lake.id, 'Forgotten Coast'))
  back(wharf)
  const harbour = visit(lake.id, 'The Harbour')
  const dock = districts.get('harbour').steps.find((f) => f.deck.trail === 'High Dock')
  const { left, right } = dock.steps.at(-1)
  const approach = { deck: dock.deck, steps: [...dock.steps].reverse(), end: dock.deck.right - 17 }
  walk((left + right) / 2)
  jump(approach, true)
  back(visit('harbour', 'Dead Air'))
  walk(approach.end)
  jump(approach, false)
  back(harbour)
  walk(spawn)
}
hold(30, 4)
hold(28)
hold(1, 512)
hold(2, 128)

const scratch = mkdtempSync(join(tmpdir(), 'world404-replay-'))
try {
  const file = join(scratch, 'route.json')
  writeFileSync(file, JSON.stringify(route))
  const { checkpoints, ...stats } = JSON.parse(
    execFileSync(resolve('dist', manifest.entry), ['--replay', file], {
      timeout: world ? 720000 : 420000,
    }),
  )
  for (const { i, s } of stops) {
    const desc = s.site.name + ' to ' + s.name + ' at step ' + i
    const before = checkpoints[i],
      after = checkpoints[i + 2]
    assert.equal(before.action, s.name, desc)
    assert.equal(checkpoints[i + 1].ride, s.kind, desc)
    assert.equal(after.region, s.to.site.id, desc)
    assert.equal(after.trail, s.to.ground.trail ?? '', desc)
    assert.equal(after.action, s.to.name, desc)
    assert.ok(Math.abs(after.x - s.to.x) < 0.01, desc)
    assert.ok(Math.abs(after.y - s.to.y) < 0.01, desc)
    assert.equal(after.saved, true, desc)
  }
  for (const { i, r, up, peak, down } of climbed) {
    const approach = checkpoints[i]
    const above = checkpoints[peak]
    const back = checkpoints[peak + down.actions.length]
    assert.equal(approach.action, r.top.site.name, r.name)
    assert.ok(up.landings.some((p) => p.ground === r.lookout))
    for (const [start, trip] of [
      [i, up],
      [peak, down],
    ]) {
      for (const { index, ground, x, y } of trip.landings) {
        const point = checkpoints[start + 1 + index]
        const desc = r.name + ' at ' + y
        assert.equal(point.trail, ground.trail ?? '', desc)
        assert.ok(Math.abs(point.x - x) < 0.01, desc)
        assert.ok(Math.abs(point.y - y) < 0.01, desc)
        if (ground === r.lookout) assert.ok(Math.abs(point.x - r.lookout.end) < 12, desc)
      }
    }
    assert.equal(above.region, r.top.site.id)
    assert.equal(above.action, r.bottom.site.name)
    assert.equal(back.region, r.bottom.site.id)
    assert.equal(back.action, r.top.site.name)
    assert.equal(back.trail, r.bottom.ground.trail ?? '')
  }
  const last = checkpoints.at(-1)
  assert.equal(last.visited, world ? districts.size : 4)
  assert.equal(last.region, lake.id)
  assert.equal(last.phase, 'map')
  assert.equal(last.night, true)
  assert.ok(checkpoints.at(-4).y < last.y - 15)
  assert.ok(
    stats.surfaceBytes < 96 * 1024 * 1024,
    'Retained graphics surfaces: ' + stats.surfaceBytes + ' bytes',
  )
  console.log({
    ...stats,
    arrivals: stops.length,
    climbs: climbed.length * 2,
    overlooks: climbed.length,
    last,
  })
} finally {
  if (readdirSync(scratch).every((f) => f === 'route.json')) rmSync(scratch, { recursive: true })
}
