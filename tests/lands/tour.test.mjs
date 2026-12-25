// The way through a whole world from a new game (tools/lands/tour.mjs), and the ways from land to land.
import assert from 'node:assert/strict'
import test from 'node:test'
import { at } from '../../src/lands/kit/place.js'
import { gate } from '../../src/lands/kit/parts/gates/gate.js'
import { person } from '../../src/lands/kit/parts/folk/person.js'
import { letterFor } from '../../src/lands/kit/parts/folk/letters.js'
import { lever } from '../../src/lands/kit/parts/switches/lever.js'
import { landNamed, places } from '../../src/lands/places.js'
import { crossings, entrances } from '../../tools/lands/crossings.mjs'
import { tour, visit } from '../../tools/lands/tour.mjs'

// Lands of one low room each.
const corridor = Array.from({ length: 20 }, (_, r) =>
  r < 12 || r > 17 ? '#'.repeat(40) : '#' + '.'.repeat(38) + '#',
).join('\n')
const lies = (id) => ({ id, kind: { paint() {} }, w: 10, h: 10 })
const land = (id, left, things) => ({
  id,
  at: [left, 6404],
  rooms: [{ at: [0, 0], name: 'Hall', map: corridor }],
  things,
})
const place = (id, left, col) => [id, left + (col + 0.5) * 16, 6404 + 18 * 16]
const inside = ([, x, y]) => ({ x, y })

// In the first land a gate waits for a bell in the second. Behind it lies a leaf for somebody on the road, whose
// key lets a friend in the second land tell where the sign is.
const first = land('first', 80000, [
  at(20, 17, gate({ when: 'second/bell', tall: 6 })),
  at(30, 17, lies('page:nell-1')),
])
const second = land('second', 96000, [
  at(12, 17, lever({ sets: 'bell' })),
  at(
    24,
    17,
    person({ id: 'una', look: 'una', says: [{ say: 'Up there.', found: 'item:key', sets: 'told' }] }),
  ),
])
const loaded = new Map([first, second].map((def) => [def.id, { def, source: '' }]))
const ways = () =>
  new Map([
    ['first', [{ name: 'the path', from: ['road', 0, 0], ...inside(place('first', 80000, 4)) }]],
    [
      'second',
      [{ name: 'the ferry', from: place('first', 80000, 10), ...inside(place('second', 96000, 4)) }],
    ],
    [
      'third',
      [{ name: 'the crack', from: place('second', 96000, 30), needs: ['first/thaw'], x: 0, y: 0 }],
    ],
  ])
const road = {
  holds: ['square:first-1'],
  deeds: [{ does: 'the leaf', needs: ['page:nell-1'], gives: ['item:key', 'smile'] }],
}
const walk = (id, on) => visit(loaded.get(id), {}, { ...on, seconds: 20 })

test('What she finds in one land leads her on in another, round after round', async () => {
  const walked = []
  const { save, wrong, rounds } = await tour({
    ways: ways(),
    walk: (id, on) => walked.push(id) && walk(id, on),
    road,
  })
  assert.deepEqual(walked, ['first', 'second', 'first', 'second'])
  assert.deepEqual(
    rounds.map(({ fresh }) => fresh.filter((name) => !name.startsWith('square:'))),
    [[], ['on:second/bell'], ['page:nell-1', 'item:key', 'on:road/smile'], ['on:second/told']],
  )
  assert.ok(save.has('square:first-1'))
  assert.deepEqual(wrong.get('third'), [
    'is never open to her: the crack from second, which needs first/thaw',
  ])
})

test('Without a thing nothing is had that hangs on it', async () => {
  const { save } = await tour({ ways: ways(), walk, road, without: ['item:key'] })
  assert.ok(save.has('page:nell-1') && save.has('on:road/smile'))
  assert.ok(!save.has('item:key') && !save.has('on:second/told'))
})

test('A letter is handed over once it is in her bag', () => {
  const def = land('first', 80000, [
    at(24, 17, person({ id: 'una', look: 'una', says: [] })),
    at(28, 17, letterFor({ who: 'una', reward: 'umbrella' })),
  ])
  const sent = (save) =>
    visit({ def, source: '' }, {}, { doors: [[80072, 6692]], save, places: [], seconds: 20 }).gained
  assert.deepEqual(sent([]), [])
  assert.deepEqual(sent(['letter:una']).sort(), ['gear:umbrella', 'sent:una'])
})

test('Every way from land to land ends inside of the land it leads to, and every land has one', () => {
  for (const { ends } of crossings)
    for (const [id, x, y] of ends) {
      if (id === 'road') continue
      const { left, right, top, bottom } = landNamed(id)
      assert.ok(x > left && x < right && y > top && y <= bottom, id + ' has nothing at ' + x + ',' + y)
    }
  for (const { id } of places) assert.ok(entrances(id).length, 'nothing leads into ' + id)
})
