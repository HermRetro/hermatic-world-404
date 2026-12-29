import assert from 'node:assert/strict'
import { test } from 'node:test'
import { equip } from '../../src/game/inventory.js'
import { heroSize } from '@hermretro/hermatic-engine/physics/collision'
import { advance, action, newGame, respawn, percent } from '../../src/game/index.js'
import { loadProgress, saveProgress } from '../../src/game/progress.js'
import { spawnX, start } from '../../src/trails/atlas.js'
import {
  hollow,
  wharf,
  bridge,
  lift,
  basin,
  plate,
  boards,
  lamp,
  relic,
} from '../../src/trails/regions/lantern-hollow.js'

function run(g, frames, input = {}) {
  const events = []
  for (let i = 0; i < frames; i++) {
    const event = advance(g, input)
    if (event) events.push(event)
  }
  return events
}
function walk(g, x, opts = {}) {
  const h = g.hero
  const right = h.x < x
  const events = []
  for (let i = 0; i < 1200 && Math.abs(x - h.x) > 3; i++) {
    const event = advance(g, { left: !right, right, ...opts, jump: !!opts.held && i === 0 })
    if (event) events.push(event)
    assert.ok(Number.isFinite(h.x + h.y) && h.y <= 810)
  }
  events.push(...run(g, 10, { down: opts.down }))
  assert.ok(Math.abs(h.x - x) < 4, 'Expected x=' + x + ', got ' + h.x + ' at y=' + h.y)
  return events
}
function use(g, label, input = { use: true }) {
  assert.equal(action(g), label)
  const event = advance(g, input)
  assert.ok(['operate', 'climb'].includes(event))
  if (event === 'climb') {
    const dest = g.hero.climbing.y
    const y = g.hero.y
    run(g, 36)
    assert.ok(Math.min(dest, y) < g.hero.y && g.hero.y < Math.max(dest, y))
    run(g, 210)
    assert.equal(g.hero.y, dest)
  }
}
function descend() {
  const g = newGame()
  walk(g, 386)
  use(g, 'Down', { drop: true })
  assert.equal(g.trail, hollow)
  return g
}

test('The thread catches the boards, and cold light cannot pass the shut sluice', () => {
  const g = descend()
  walk(g,634)
  assert.equal(advance(g,{tool:true}),'operate')
  assert.ok(g.discoveries.has(boards.id))
  walk(g,-365)
  g.wild.found.add('gear:umbrella')
  assert.ok(equip(g.wild,'umbrella'))
  advance(g,{tool:true})
  run(g,75)
  assert.ok(g.machines.counterweight.x < -438)
  for(let i=0;i<2;i++) {
    walk(g,g.machines.counterweight.x+48)
    advance(g,{tool:true})
    run(g,75)
  }
  assert.ok(g.discoveries.has(plate.id))
  const shut = descend()
  walk(shut,-370)
  shut.wild.found.add('item:lens')
  assert.ok(equip(shut.wild,'lens'))
  // Jump over the weight, without touching its plate.
  walk(shut,-471,{held:true})
  run(shut,120)
  walk(shut,-536)
  assert.ok(!shut.discoveries.has(plate.id))
  advance(shut,{tool:true})
  assert.ok(!shut.discoveries.has(lamp.id))
  assert.ok(shut.wild.gear.tools.pocket.last.x >= -574)
  g.wild.found.add('item:lens')
  assert.ok(equip(g.wild,'lens'))
  walk(g,-536,{held:true})
  run(g,120)
  advance(g,{tool:true})
  assert.ok(g.discoveries.has(lamp.id))
})

test('Bridge, waterfall and Sunken Wharf connect through the hollow without warps or stray rewards', () => {
  const g = descend()
  const before = new Set(g.carts)
  walk(g, 697)
  run(g, 60, { right: true })
  assert.equal(g.hero.x, boards.left - heroSize.half)
  use(g, 'Break')
  walk(g, 825)
  assert.deepEqual(g.carts, before)
  use(g, 'Down')
  assert.equal(g.trail, wharf)
  use(g, 'Climb', { upTap: true })
  walk(g, 1146)
  use(g, 'Climb')
  assert.equal(g.trail, '')
  assert.equal(g.warp, 0)
  assert.equal(g.checkpoint, start)
  use(g, 'Down')
  walk(g, 386)
  use(g, 'Climb')
  assert.equal(g.trail, '')
  assert.equal(g.warp, 0)
})

test('Walking across both bridge seams, riding the lift, pushing a crate and saving the lit works', () => {
  const g = descend()
  const oldPercent = percent(g)
  walk(g, -300)
  assert.equal(g.hero.ground.name, lift.id)
  use(g, 'Ride')
  run(g, 80)
  assert.ok(Math.abs(g.hero.y - g.machines[lift.id].y) < 1)
  assert.ok(g.hero.y > lift.top && g.hero.y < lift.bottom)
  run(g, 190)
  use(g, 'Ride')
  run(g, 260)
  walk(g, -491)
  assert.ok(g.discoveries.has(plate.id))
  walk(g, -626, { held: true })
  run(g, 130)
  use(g, 'Light')
  assert.ok(g.discoveries.has(lamp.id))
  walk(g, -300, { held: true })
  walk(g, 0)
  assert.equal(g.hero.ground, bridge)
  walk(g, 386)
  assert.equal(g.hero.y, 477)
  assert.ok(percent(g) > oldPercent)
  use(g, 'Climb')
  assert.ok(walk(g, 55).includes('camp'))
  let data
  const storage = {
    setItem: (_, value) => {
      data = value
    },
    getItem: () => data,
  }
  assert.ok(saveProgress(g, storage))
  const restored = loadProgress(storage)
  assert.equal(restored.hero.x, spawnX)
  assert.deepEqual(restored.discoveries, g.discoveries)
  assert.equal(restored.machines.counterweight.x, (plate.left + plate.right) / 2)
  assert.deepEqual(restored.machines[lift.id], newGame().machines[lift.id])
  assert.deepEqual(restored.machines.driftwood, newGame().machines.driftwood)
  assert.equal(restored.trail, '')
})

test('Drop to the pier, dive for the pearl, swim out and climb back to the upper trail', () => {
  const g = descend()
  walk(g, 0)
  use(g, 'Drop')
  run(g, 110)
  assert.equal(g.hero.ground.id, 'keel')
  walk(g, -106)
  run(g, 120)
  assert.ok(g.hero.swimming)
  run(g, 120, { down: true })
  const events = walk(g, 0, { down: true })
  assert.ok(events.includes('relic') && g.discoveries.has(relic.id))
  run(g, 110, { held: true })
  assert.equal(Math.round(g.hero.y), 720 + heroSize.height)
  walk(g, 188)
  walk(g, 239, { held: true })
  run(g, 110)
  use(g, 'Climb')
  assert.equal(g.hero.y, 452)
  respawn(g)
  assert.equal(g.hero.ground, start)
  assert.ok(!g.hero.swimming)
})

test('A rising swimmer cannot tunnel through the bank or wedge under a floating crate', () => {
  const g = descend()
  walk(g, 239)
  use(g, 'Down')
  walk(g, 145)
  run(g, 120)
  assert.ok(g.machines.driftwood.y > 688 && g.machines.driftwood.y < 704)
  for (let j = 0; j < 500; j++) {
    advance(g, { left: j % 160 < 70, right: j % 160 >= 70, down: j % 70 < 35 })
    assert.ok(g.hero.y <= basin.surface(g.hero.x) + 0.001)
  }
})
