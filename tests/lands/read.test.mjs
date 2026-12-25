// The tools that read a land and count in it (read.mjs, sketch.mjs, circles.mjs, gear.mjs).
import assert from 'node:assert/strict'
import test from 'node:test'
import { at } from '../../src/lands/kit/place.js'
import { check, report } from '../../tools/lands/check.mjs'
import { circles } from '../../tools/lands/circles.mjs'
import { foundOf, gearIn } from '../../tools/lands/gear.mjs'
import { frame, ruled, whereIs } from '../../tools/lands/read.mjs'
import { sketch } from '../../tools/lands/sketch.mjs'
import { land, map } from '../helpers/room.mjs'

test('Rooms are printed with rulers, and an empty one opens where its neighbours do', () => {
  const lines = ruled(['.'.repeat(12), '.'.repeat(11)]).split('\n')
  assert.equal(lines[0], '    0         1 ')
  assert.equal(lines[1], '    012345678901')
  assert.match(lines[3], /too short$/)
  // On the other two sides the squares of the whole land.
  const farther = ruled(['.'.repeat(12), '.'.repeat(12)], 115, 24).split('\n')
  assert.deepEqual(farther.slice(2), [
    '  0 ............ 24',
    '  1 ............ 25',
    '    567890123456',
    '         12     ',
  ])

  const def = land([
    { at: [0, 0], map: map([39, 15, '.'], [39, 16, '.'], [39, 17, '.'], [9, 18, '|'], [9, 19, '|']) },
  ])
  const beside = frame(def, [1, 0])
  assert.deepEqual([beside.length, beside[0].length], [20, 40])
  assert.equal(beside.map((row) => row[0]).join(''), '#'.repeat(15) + '...##')
  const below = frame(def, [0, 1])
  assert.equal(below[0], '#########|' + '#'.repeat(30))
  assert.equal(
    whereIs([{ def }], 80000 + 16 * 9 + 3, 6404 + 16 * 2),
    'try room 0,0, column 9, row 2 (9,2)',
  )
})

test('What sketch.mjs carves can be used as it is', () => {
  const s = sketch(2, 1, { seed: 5 })
  s.cave([[4, 14], [22, 12], [44, 15], [75, 13]], { high: 6 }) // prettier-ignore
  const rooms = [0, 1].map((n) => ({ at: [n, 0], map: s.room(n, 0).join('\n') }))
  assert.deepEqual(report(check(land(rooms)).filter((found) => found.grave)), [])
})

test('Places that lead to each other are told from those that only lead on', () => {
  const group = circles([[1], [2], [0, 3], [4], []])
  assert.ok(group[0] === group[1] && group[1] === group[2])
  assert.equal(new Set(group).size, 3)
})

test('What she carries is known by the names a save knows', () => {
  assert.deepEqual(foundOf(gearIn('cable,key')), ['gear:cable', 'item:key'])
  assert.equal(gearIn('all').length, 8)
  assert.throws(() => gearIn('ladder'), /cannot carry ladder/)
})
