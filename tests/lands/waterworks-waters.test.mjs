import assert from 'node:assert/strict'
import test from 'node:test'
import { blame, controls, cross, fresh, turn } from '../../src/lands/waterworks/waters.js'
import { doors, gives, linesOf } from '../../src/lands/waterworks/doors.js'

const gauges = ({ b, n, w, t }) => `${b}${n}${w}${t}`
const names = Object.keys(controls)
/** Every step anybody can make from here: a control, or the newt called to the other side. */
const steps = (state, only = names, newt = true) =>
  [...only.map((one) => turn(state, one)), newt ? cross(state) : null].filter(Boolean)
/** Every state that can be come to, with the number of steps it takes. */
function from(first, key, next) {
  const seen = new Map([[key(first), 0]])
  const list = [first]
  for (const state of list)
    for (const one of next(state)) {
      if (seen.has(key(one))) continue
      seen.set(key(one), seen.get(key(state)) + 1)
      list.push(one)
    }
  return { seen, list }
}
const wet = (state) => gauges(state) + state.newt
const alive = (state) => wet(state) + state.eel + state.asleep

test('Six marks stand on the gauges, and there are 25 pictures of them and no more', () => {
  const { list } = from(fresh, wet, steps)
  assert.equal(list.length, 44)
  assert.deepEqual(
    [...new Set(list.map(gauges))].sort().join(' '),
    '0123 0213 0222 0303 0312 0321 1023 1113 1122 1203 1212 1221 1302 1311 1320 2013 2022 2103 2112 2121 2202 2211 2220 2301 2310',
  )
  for (const state of list) assert.equal(state.b + state.n + state.w + state.t, 6)
})

test('No state is a dead end: from each one the others can be reached, and the first within seven steps', () => {
  for (const state of from(fresh, wet, steps).list) {
    const { seen } = from(state, wet, steps)
    assert.equal(seen.size, 44, gauges(state))
    assert.ok(seen.get(wet(fresh)) <= 7, gauges(state))
  }
})

test('The eel can be brought to every pot in every state, awake or asleep', () => {
  const lulled = (state) => [...steps(state), { ...state, asleep: !state.asleep }]
  const { list } = from(fresh, alive, lulled)
  assert.equal(list.length, 264)
})

test('Plug, Sluice and Pump alone reach eight states and leave the Tank as it is', () => {
  const { list } = from(fresh, wet, (state) => steps(state, ['plug', 'sluice', 'pump'], false))
  assert.equal(list.map(gauges).sort().join(' '), '0123 0213 0303 1023 1113 1203 2013 2103')
})

test('A control that refuses names the vessel that is to blame', () => {
  assert.equal(blame(fresh, 'plug'), 'b')
  assert.equal(blame(fresh, 'screw'), 't')
  assert.equal(blame(fresh, 'sluice'), null)
  // The last mark in the Tank is not water.
  assert.equal(blame({ ...fresh, t: 1, w: 1 }, 'tap'), 't')
  assert.equal(blame({ ...fresh, t: 1, w: 1, newt: 'n' }, 'tap'), null)
})

test('The otter takes every slide, and the pump has a strainer', () => {
  const [one, two] = [turn(fresh, 'sluice'), turn(turn(fresh, 'sluice'), 'pump')]
  assert.equal(one.otter, 'w')
  assert.equal(two.otter, 'w')
  assert.equal(gauges(turn(two, 'pump')), '2103')
})

test('Awake the eel goes to where the water comes from, asleep it goes along, on a plug it stays', () => {
  assert.equal(turn(fresh, 'sluice').eel, 'n')
  const full = { ...fresh, b: 1, n: 1, eel: 'b' }
  assert.equal(turn(full, 'plug').eel, 'b')
  assert.equal(turn({ ...full, asleep: true }, 'plug').eel, 'n')
  assert.equal(turn(fresh, 'sluice', true).eel, 'w')
})

test('The newt crosses only when both gauges stand equally high at one or two', () => {
  assert.equal(cross(fresh), null)
  const level = { ...fresh, n: 2, t: 2, w: 2 }
  assert.equal(gauges(cross(level)), '0321')
  assert.equal(cross({ ...level, n: 3, t: 3 }), null)
})

test('The shortest ways of the plan work: the box, the newt out of the Tank, the four verses', () => {
  const walk = (state, ...list) =>
    list.reduce((now, one) => (one === 'bell' ? cross(now) : turn(now, one)), state)
  assert.equal(gauges(walk(fresh, 'sluice', 'pump', 'pump')), '2103')
  assert.equal(wet(walk(fresh, 'pump', 'tap', 'bell', 'tap')), '1320n')
  assert.equal(
    gauges(walk(fresh, 'sluice', 'pump', 'pump', 'sluice', 'plug', 'pump', 'plug', 'plug')),
    '0303',
  )
  const { seen } = from(fresh, wet, steps)
  for (const verse of ['0303n', '0303t', '2112t', '1320n', '0213t'].slice(1))
    assert.ok(seen.has(verse), verse)
})

test('An eye door gives when both its lines are one', () => {
  const when = (name, ok) => {
    for (const state of from(fresh, wet, steps).list)
      assert.equal(gives(name, state), ok(state), `${name} at ${gauges(state)}`)
  }
  when('grate', ({ b }) => b === 0)
  when('half-room', ({ b }) => b === 1)
  when('throat', ({ n, t }) => n === t)
  when('nave-hatch', ({ n }) => n === 0)
  when('lift-flaps', ({ n }) => n === 0)
  when('east-step', ({ n }) => n < 2)
  when('back-door', ({ w }) => w === 0)
  when('tank-hatch', ({ t }) => t === 0)
  // Water that does not reach the sill is no water to a door.
  assert.deepEqual(linesOf('east-step', { ...fresh, n: 1 }), [null, null])
  assert.equal(Object.keys(doors).length, 8)
})
