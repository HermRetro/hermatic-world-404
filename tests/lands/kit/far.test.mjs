import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import * as far from '../../../src/lands/kit/behind/index.js'
import { look } from '../../../src/lands/burrows/look.js'
import { dayLength } from '../../../src/nature/climate.js'

const [left, top] = [48000, 6404]
const floor = top + 17 * 16
const map = ['#'.repeat(40), ...Array(16).fill('.'.repeat(40)), ...Array(3).fill('#'.repeat(40))].join(
  '\n',
)
const second = 120

function den(actors, { id = 'den', at = left, silence = 1, found } = {}) {
  const rooms = [0, 1, 2].map((n) => ({ at: [n, 0], name: 'room ' + n, map }))
  const layers = [{ name: 'on', depth: 0.6, y: floor }]
  return far.withBackdrop({ id, at: [at, top], look, rooms, found }, { layers, actors, silence })
}
const enter = (def, { found, x = def.at[0] + 900 } = {}) => {
  const game = open(def, { x, y: floor, found })
  const cast = game.land.state.behind.far
  return { ...game, cast, who: (name) => cast.find((it) => it.act.name === name) }
}
const soon = { after: 1, chance: 1, rest: 1 }
const hint = { x: left + 900, y: floor - 100 }
/** She sits down and waits. */
const sit = (run, seconds) => run('down', seconds * second)

test('The great arrow is seen once a day in the whole world', () => {
  const { w, run, who } = enter(den([far.cursor({ hint, comes: soon })]))
  const it = who('cursor')
  const day = w.keptOf('road')
  assert.equal(day.arrow, -1)
  run('', 5 * second, () => it.here)
  assert.ok(it.here)
  assert.notEqual(day.arrow, -1)
  run('', 30 * second, () => !it.here)
  run('', 60 * second)
  assert.ok(!it.here, 'not twice on one day')
  w.sky.offset += dayLength
  run('', 10 * second, () => it.here)
  assert.ok(it.here, 'but on the next')
})

test('Left to itself the great arrow waits for her third visit, and comes once', () => {
  const def = den([far.cursor({ hint })])
  const { w, run, who } = enter(def)
  const it = who('cursor')
  let visits = 1
  w.visits = () => visits
  run('', 90 * second)
  assert.ok(!it.here && it.age === undefined)
  visits = 3
  run('', 400 * second, () => it.here)
  assert.ok(it.here)
  assert.ok(w.found.has(it.id))
})

test('The heron is never in two lands in the same hour', () => {
  const one = enter(den([far.stilt({ comes: soon })]))
  const { w, run, who } = one
  const it = who('stilt')
  assert.ok(!far.taken('stilt', w, 'den'))
  run('', 10 * second, () => it.here)
  assert.ok(it.here)
  assert.ok(far.taken('stilt', w, 'marsh'))
  assert.ok(!far.taken('stilt', w, 'den'))
  far.apart('stilt', w, 'den')
  w.sky.offset += dayLength / 24
  run('', 1)
  w.stilt = { ...w.stilt, hour: w.stilt.hour - 1 }
  assert.ok(!far.taken('stilt', w, 'marsh'))
})

test('It stops for her with both feet down, bows, and goes on when she gets up', () => {
  const { run, who } = enter(den([far.stilt({ comes: soon })]))
  const it = who('stilt')
  run('', 40 * second, () => it.here && it.gone > 330)
  sit(run, 9)
  assert.equal(it.speed, 0)
  assert.equal(it.bow, 1)
  const { x } = it
  sit(run, 2)
  assert.equal(it.x, x)
  run('', 6 * second)
  assert.ok(it.x > x)
})

test('Far windows go dark before her when she runs, and the hint is the last', () => {
  const at = [-60, -30, 0, 30, 60].map((dx) => [dx, 0])
  const x = left + 900
  const { run, who } = enter(
    den([far.windows({ x, y: floor - 40, at, hint: { x: x + 150, y: floor - 40 } })]),
  )
  const it = who('windows')
  run('', 10)
  assert.deepEqual(it.on, [true, true, true, true, true])
  run('right', 1.5 * second)
  run('left', 1.5 * second)
  assert.equal(it.on.filter(Boolean).length, 1)
  assert.ok(it.on[3] || it.on[4], it.on.join())
  sit(run, 6)
  assert.ok(it.on.every(Boolean))
})

test('What is told by her visits is another one each time, and never changes before her eyes', () => {
  const stages = [null, () => {}, () => {}]
  const { w, h, run, who } = enter(den([far.tableau({ x: left + 900, stages })]))
  const it = who('tableau')
  let visits = 1
  w.visits = () => visits
  run('', second)
  assert.equal(it.stage, 0)
  visits = 3
  run('', second)
  assert.equal(it.stage, 0)
  h.x -= 850
  run('', second)
  assert.ok(!it.near)
  assert.equal(it.stage, 2)
})

test('The lantern is hers after three quiet seconds in the right room, and stays so', () => {
  const lamp = far.wanderer({ x: left + 900, mark: 'lantern:den', finds: true, from: 'room 1' })
  const { w, run } = enter(den([lamp]))
  sit(run, 2)
  assert.ok(!w.found.has('lantern:den'))
  sit(run, 4)
  assert.ok(w.found.has('lantern:den'))
  const elsewhere = enter(den([lamp]), { x: left + 700 - 100 })
  sit(elsewhere.run, 6)
  assert.ok(!elsewhere.w.found.has('lantern:den'))
})

test('Conditions of a visit: once in each, only every second one, and only after a sound', () => {
  const visitor = (id, comes) => ({
    act: { name: id, step: (it) => it.age > 1 && (it.over = true), paint() {} },
    x: left + 900,
    id,
    comes: { after: 0, rest: 1, ...comes },
  })
  const { w, run, who } = enter(
    den([
      visitor('each', { perVisit: true }),
      visitor('second', { every: 2 }),
      visitor('bell', { hears: ['bell'] }),
    ]),
  )
  let visits = 1
  w.visits = () => visits
  const times = { each: 0, second: 0, bell: 0 }
  const walk = (seconds) => {
    const was = {}
    run('', seconds * second, () => {
      for (const name in times) {
        const { here } = who(name)
        if (here && !was[name]) times[name]++
        was[name] = here
      }
      return false
    })
  }
  walk(40)
  assert.deepEqual(times, { each: 1, second: 0, bell: 0 })
  visits = 2
  w.call('bell', left + 900, floor)
  walk(40)
  assert.equal(times.each, 2)
  assert.ok(times.second > 0)
  assert.equal(times.bell, 1)
})

test('With reduced motion everybody new is there too, and holds still', () => {
  const actors = [
    far.stilt({ comes: soon }),
    far.passing({ comes: soon, rooms: 'room 1', paint() {} }),
    far.somebody({ x: left + 900, to: { x: left + 1000, y: floor } }),
    far.windows({ x: left + 900 }),
  ]
  const { g, w, run, cast } = enter(den(actors))
  g.world.reduced = true
  const came = new Set()
  run('', 240 * second, () => {
    for (const it of cast) if (it.here) came.add(it.act.name)
    return false
  })
  assert.ok(w.reduced)
  assert.deepEqual([...came].sort(), ['passing', 'somebody', 'stilt', 'windows'])
})
