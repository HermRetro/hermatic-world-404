// Floors with nothing at hand (tools/lands/barren.mjs).
import assert from 'node:assert/strict'
import test from 'node:test'
import { at } from '../../src/lands/kit/place.js'
import { decor } from '../../src/lands/kit/paint/decor.js'
import { toy } from '../../src/lands/kit/parts/toy.js'
import { barren, tell } from '../../tools/lands/barren.mjs'
import { one, map } from '../helpers/room.mjs'

const bell = (id) => toy({ id, w: 16, h: 16, paint: (b, x, y) => b.d('#ffcc87', x - 8, y - 16, 16, 16) })
const table = {
  id: 'table',
  kind: decor({ w: 24, h: 16, paint: (b) => b.d('#fff', 0, 0, 24, 16) }),
  w: 24,
  h: 16,
}
const wheel = {
  id: 'wheel',
  w: 24,
  h: 24,
  kind: { paint: (it, b, w, t) => b.d('#fff', it.x - 12, it.y - 24, 24, 4 + ((t * 4) % 20)) },
}
/** A room with these things, its floor in row 18. */
const hall = (...things) => ({ ...one(map()), things })

test('An empty hall is one long stretch, and a bell in its middle makes two of it', () => {
  const [whole] = barren(hall()).stretches
  // Thirty-eight squares at 196 pixels a second.
  assert.ok(Math.abs(whole.seconds - (38 * 16) / 196) < 0.01, String(whole.seconds))
  const { stretches } = barren(hall(at(20, 17, bell('bell'))))
  assert.equal(stretches.length, 2)
  assert.ok(stretches[0].seconds < whole.seconds / 2)
})

test('What only moves counts half, what only stands there not at all, and both have no answer to E', () => {
  const whole = barren(hall()).stretches[0]
  const beside = barren(hall(at(20, 17, wheel)))
  assert.equal(beside.stretches.length, 1)
  assert.ok(beside.stretches[0].half > 0.2 && beside.stretches[0].weight < whole.weight)
  const still = barren(hall(at(20, 17, table)))
  assert.equal(still.stretches[0].weight, whole.weight)
  assert.deepEqual(
    still.mute.map(({ it }) => it.name),
    ['table'],
  )
  // The bell that stands on it answers for it.
  assert.deepEqual(barren(hall(at(20, 17, table, bell('bell')))).mute, [])
  assert.match(tell(still), /no answer to E:\n.*only stands there: table \(20,17\) 24 by 16 px/)
})

test('A bell on the other side of a roof is not at hand', () => {
  const roof = one(map([0, 9, '#'.repeat(40)]))
  const { near } = barren({ ...roof, things: [at(20, 8, bell('bell'))] })
  assert.equal(near[8 * 40 + 20], 1)
  assert.equal(near[17 * 40 + 20], 0)
})

test('The way between two entrances is measured, and a wall leaves none', () => {
  const enters = [
    { enters: 'the left door', at: [2, 17] },
    { enters: 'the right door', at: [37, 17] },
  ]
  const [there] = barren(hall(at(10, 17, bell('bell'))), { enters }).between
  assert.equal(there.from.name + ' to ' + there.to.name, 'the left door to the right door')
  assert.ok(there.seconds > 1.5 && there.seconds < there.all, there.seconds + ' of ' + there.all)
  const walled = one(map(...Array.from({ length: 17 }, (_, n) => [20, n + 1, '#'])))
  assert.ok(barren(walled, { enters }).between.every((way) => way.none))
})

test('The open sky under a land is no floor, and a door that does not open yet has no word for her', () => {
  const sky = Array.from({ length: 20 }, () => ':'.repeat(40))
  sky[10] = ':'.repeat(5) + '='.repeat(12) + ':'.repeat(23)
  const shut = { ...table, id: 'shut', kind: { ...table.kind, use() {}, prompt: () => null } }
  const { floors, mute } = barren({ ...one(sky.join('\n')), things: [at(10, 9, shut)] })
  assert.equal([...floors].filter(Boolean).length, 12)
  assert.deepEqual(
    mute.map(({ why }) => why),
    ['has no word for her now'],
  )
})
