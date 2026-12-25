// The shafts in which a rope, a chain or rungs lead from one land down into the next. She plays each with keys, down
// and up again: one land keeps a promise here that the other has made.
import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'

const where = ({ h }) => `${Math.round(h.x)},${Math.round(h.y)}`
const onRope = ({ h }) => h.hold?.kind === 'rope'
/** Goes to a place on the level. */
const goTo = ({ h, run }, x) => {
  const right = h.x < x
  run(right ? 'right' : 'left', 200, () => (right ? h.x >= x : h.x <= x))
}
/** Leaps for a rope and takes hold of it. */
const leap = (world, way) => {
  world.run([way, 'jump', 'up'].filter(Boolean).join('+'), 60, () => onRope(world))
  assert.ok(onRope(world), 'no hold at ' + where(world))
}
const stand = (world, y) => {
  world.run('', 200, () => world.h.ground)
  assert.ok(world.h.ground && Math.abs(world.h.y - y) < 2, where(world))
}
/** Off a rope onto the ground beside it. */
const leaveTo = (world, way, x, y) => {
  world.run(way + '+jump', 24)
  world.run(way, 60, () => world.h.ground)
  assert.ok(world.h.x < x, where(world))
  stand(world, y)
}
/** From one of these shelves to the next: straight up past its edge and then over it. */
const upTheShelves = (world, shelves) => {
  const { h, run } = world
  for (const [x, y] of shelves) {
    run('', 240, () => h.ground)
    run(h.x < x ? 'right+jump' : 'left+jump', 28, () => Math.abs(h.x - x) < 5)
    run('jump', 10)
    stand(world, y)
  }
}

test('Down the chain of the clockwork she comes into the Still, and up it to the Ear and home again', () => {
  const world = open('clockwork', { x: 9716, y: 1188, found: ['clockwork/beat'] })
  const { h, run } = world
  run('', 60)
  run('right', 60, () => h.x > 9785)
  leap(world, 'right')
  assert.ok(run('down', 900, () => h.y > 1800))
  assert.ok(onRope(world), 'it ends before ' + where(world))
  run('jump+down', 1)
  stand(world, 1828)

  // Whoever has fallen reaches its end from the floor.
  leap(world)
  // Level with the door that has an ear.
  assert.ok(run('up', 900, () => h.y < 1454))
  leaveTo(world, 'left', 9812, 1460)
  leap(world, 'right')
  assert.ok(run('up', 900, () => h.y < 1140))
  // The bank rises a little beside the shaft.
  leaveTo(world, 'left', 9812, 1172)
})

test('Down the chain of the clockwork she comes into the mines, and up it once the stone has rung', () => {
  const world = open('clockwork', { x: 6768, y: 1188 })
  const { h, w, run } = world
  run('', 30)
  leap(world, 'right')
  run('down', 400, () => h.y > 1300)
  run('jump+down', 1)
  stand(world, 1540)
  goTo(world, 6722)
  run('', 10)
  assert.equal(w.target(h)?.label, 'Strike')
  run('use', 1)
  goTo(world, 6846)
  run('', 60, () => w.lands.get('mines').things.find((it) => it.name === 'leaf-shaft-1').open === 1)
  upTheShelves(world, [
    [6866, 1492],
    [6822, 1444],
    [6866, 1396],
    [6822, 1348],
  ])
  leap(world)
  assert.ok(run('up', 900, () => h.y < 1140))
  run('left+jump', 24)
  stand(world, 1188)
})

test('Through Old Hollow she comes from the marsh into the canopy and down again', () => {
  const world = open('marsh', { x: -3725, y: 116 })
  const { h, run } = world
  run('', 60)
  const [left, right] = [-3744, -3712]
  upTheShelves(world, [
    [right, 68],
    [left, 20],
    [right, -12],
    [left, -60],
    [right, -108],
    [left, -156],
    [right, -204],
    [left, -252],
    [right, -300],
  ])
  leap(world, 'left')
  assert.ok(
    run('up', 900, () => h.y < -390 && h.ground),
    where(world),
  )
  run('down', 900, () => h.y > -252)
  run('jump+down', 1)
  run('', 200, () => h.ground)
  assert.ok(h.ground && h.y > -250, where(world))
})

test("Down Hare's Door she comes into the burrows, and up it out onto the marsh", () => {
  const world = open('marsh', { x: -2986, y: 132, found: ['on:marsh/lid'] })
  const { h, run } = world
  run('', 30)
  goTo(world, -3014)
  run('', 30)
  // A tap of Down lets her through the boards over it.
  run('down', 2)
  run('', 30)
  const held = run('down', 1500, () => h.y > 700 && onRope(world))
  assert.ok(held, where(world))
  run('down', 400, () => h.y > 870)
  run('', 60)
  run('jump+down', 1)
  stand(world, 884)
  leap(world)
  // Up to the end of the rope, and out from there with a leap.
  run('up', 600)
  assert.ok(onRope(world) && h.y < 170, where(world))
  run('right+jump', 50)
  stand(world, 132)
})

test('By the rungs over the Crown she comes from the harbour to the station and down again', () => {
  const world = open('harbour', { x: 5190, y: -1724 })
  const { h, run } = world
  run('', 30)
  leap(world, 'right')
  assert.ok(
    run('up', 900, () => h.ground),
    where(world),
  )
  stand(world, -1980)
  run('down', 900, () => h.y > -1740)
  run('jump+down', 1)
  stand(world, -1724)
})
