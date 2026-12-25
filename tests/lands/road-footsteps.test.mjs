import assert from 'node:assert/strict'
import test from 'node:test'
import { setTime } from '../../src/nature/simulation.js'
import { floorAt } from '../../src/trails/atlas.js'
import { patchAt } from '../../src/trails/scenery/grass.js'
import { open } from '../helpers/land.mjs'

function stand(x, kept = {}) {
  const world = open('road', { x, y: floorAt(x) - 2, kept })
  const { run, h } = world
  run('', 30)
  return {
    ...world,
    walk(to) {
      assert.ok(run(h.x < to ? 'right' : 'left', 900, () => Math.abs(h.x - to) < 4))
      run('', 15)
    },
  }
}

test('Separate walks press the grass. A long rest and several short ones in a row count once', () => {
  const { run, walk, land, w } = stand(-472)
  const ground = patchAt(-550)
  run('down', 520)
  run('', 40)
  run('down', 260)
  run('', 15)
  assert.equal(land.kept.stops.length, 1)
  const [x, count] = land.kept.stops[0]
  assert.equal(count, 1)
  assert.equal(land.state.wear[ground], 0)
  walk(-684)
  assert.equal(land.state.wear[ground], 1)
  walk(-472)
  assert.equal(land.state.wear[ground], 2)
  run('down', 260)
  run('', 20)
  const kept = w.memories().kept.road
  assert.deepEqual(kept.stops, [[x, 2]])
  const back = stand(-472, kept)
  assert.equal(back.land.state.wear[ground], 2)
  assert.equal(back.land.state.wear[patchAt(-1300)], 0)
  assert.ok(!back.thing('bench-' + x))
})

test('The first crossing waits for camp. Writes for a changed stretch of grass come together', () => {
  const { run, walk, land, w } = stand(-472)
  walk(-684)
  assert.equal(land.state.writeAt, undefined)
  walk(-472)
  const due = land.state.writeAt
  assert.ok(due > w.time)
  assert.ok(run('', 1500, () => w.time >= due))
  run()
  assert.equal(land.state.writeAt, undefined)
  assert.ok(w.unwritten())
})

test('An overlong path and a repeated visit in an old record cannot fill the road with benches', () => {
  const { land } = stand(-472, {
    paths: 'BA' + '_'.repeat(5000),
    stops: [
      [-472, 3],
      [-472, 3],
      [-472, 1],
    ],
  })
  assert.equal(land.kept.paths, '')
  assert.ok(land.state.wear.every((n) => !n))
  assert.deepEqual(land.kept.stops, [[-472, 3]])
  assert.equal(land.things.filter((it) => it.name === 'bench--472').length, 1)
})

test('The third visit leaves a bench out of sight. She can share it on an evening and get up again', () => {
  const { land, run, walk, h, g, w, thing } = stand(-472)
  for (let i = 0; i < 3; i++) {
    if (i) {
      walk(-684)
      walk(-472)
    }
    run('down', 260)
    run('', 20)
  }
  const [[x, n]] = land.kept.stops
  assert.equal(n, 3)
  const id = 'bench-' + x
  assert.ok(!thing(id))
  walk(-947)
  const seat = thing(id)
  assert.ok(seat)
  assert.ok(!seat.waiting)
  setTime(g.world, { hour: 20 })
  run('', 20)
  walk(seat.x)
  assert.ok(seat.waiting)
  assert.equal(w.target(h)?.it, seat)
  run('use')
  run('', 160)
  assert.equal(h.hold?.thing, seat)
  assert.ok(w.found.has('road/shared-bench'))
  assert.equal(land.state.wear[patchAt(-550)], 4)
  run('right', 22)
  assert.ok(!h.hold)
  assert.ok(h.x > seat.x + 8)
  const morning = stand(x, w.memories().kept.road)
  assert.ok(morning.thing(id))
  assert.ok(!morning.thing(id).waiting)
})

test('Fire, cabin and bridge keep their places. A damaged memory cannot build a bench off the road', () => {
  const { land, run } = stand(18, { stops: [[-90000, 3], [18], 'x', [0, 8]], paths: '???' })
  run('down', 290)
  assert.deepEqual(land.kept.stops, [])
  assert.ok(land.state.wear.every((n) => n === 0))
  for (const x of [-100, 256]) {
    const world = stand(x)
    world.run('down', 290)
    assert.deepEqual(world.land.kept.stops, [])
  }
})
