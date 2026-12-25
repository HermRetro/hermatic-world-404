// The walk through a land with what only a thought finds out (tools/lands/through.mjs), and what the builders
// of each land say about theirs.
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import test from 'node:test'
import { at } from '../../src/lands/kit/place.js'
import { gate } from '../../src/lands/kit/parts/gates/gate.js'
import { places } from '../../src/lands/places.js'
import { load } from '../../tools/lands/read.mjs'
import { signalsOf } from '../../tools/lands/specs.mjs'
import { plainly, shortcomings, through, waysOf } from '../../tools/lands/through.mjs'

// Three rooms in a row, no higher than a corridor. A gate closes the second, another one the third. She comes
// in so far from the first gate that nothing of it is near her there.
const tall = 6
const rows = (from, to) =>
  Array.from({ length: 20 }, (_, r) =>
    r < 18 - tall || r > 17
      ? '#'.repeat(40)
      : ('#'.repeat(from) + '.'.repeat(to - from)).padEnd(40, '#'),
  ).join('\n')
const rooms = [
  { at: [0, 0], name: 'First', map: rows(1, 40) },
  { at: [1, 0], name: 'Second', map: rows(0, 40) },
  { at: [2, 0], name: 'Third', map: rows(0, 39) },
]
const def = {
  id: 'try',
  at: [80000, 6404],
  rooms,
  things: [at(40, 17, gate({ when: 'tune', tall: 8 })), at(80, 17, gate({ when: 'clock', tall: 8 }))],
}
const source = "gate({ when: 'tune' }) gate({ when: 'clock' })"
const enters = [{ enters: 'the rope', at: [4, 17] }]
const tune = { does: 'the tune', at: [30, 17], needs: ['tape:tide'], gives: ['tune', 'item:key'] }
const clock = { does: 'the clock', at: [70, 17], needs: ['item:key'], gives: ['clock'] }
const wrong = (deeds) => through({ def, source }, { enters, deeds, seconds: 20 })
const rest = (list) => list.filter((text) => !text.startsWith('never gets these'))

test('She gets everywhere once her deeds are known, in whatever order they stand', () => {
  assert.deepEqual(rest(wrong([clock, tune])), [])
})

test('What nobody said is named: the rooms behind it, the signal, the deed that lacks something', () => {
  assert.deepEqual(rest(wrong([])), [
    'never gets into room 1,0 Second',
    'never gets into room 2,0 Third',
    'something waits for these, and nothing she did has set them: try/tune, try/clock',
  ])
  assert.deepEqual(rest(wrong([tune, { ...clock, needs: ['clock-hand'] }])), [
    'never gets into room 2,0 Third',
    'never does the clock: she has no clock-hand',
    'something waits for these, and nothing she did has set them: try/clock',
  ])
  assert.ok(wrong([clock]).includes('never does the clock: she never comes to 70,17'))
})

test('A great square has one name, that of its signal', () => {
  const names = ['great square:still', 'on:road/home-still', 'road/home-still', 'gear:cable']
  assert.deepEqual(names.map(plainly), [...Array(3).fill('road/home-still'), 'gear:cable'])
  const nothing = {
    land: { left: 0, top: 0, sheet: { cols: 1 } },
    brushed: [],
    had: [],
    needs: new Map(),
  }
  const walk = { ...nothing, signals: [], rooms: [], undone: [], blocked: [] }
  const never = (won, found) =>
    shortcomings({ def: { ...def, id: 'still' }, source: '' }, { ...walk, won }, found).find((text) =>
      text.includes('road/home-still'),
    )
  assert.ok(never([]))
  assert.equal(never(['road/home-still']), undefined)
  // From an earlier visit, as the save has it.
  assert.equal(never([], ['on:road/home-still']), undefined)
})

/** Every signal a land sets or waits for, as `<land>/<name>`. */
async function ownSignals(id) {
  const { def, source } = await load(id)
  const { sets, waits } = signalsOf(def, source)
  return new Set([...sets.keys(), ...waits.keys()].filter((name) => name.startsWith(id + '/')))
}

test('Every line in tests/lands/ways says where she stands, and what is so afterwards', async () => {
  const known = new Set([...places.map(({ id }) => id), 'road'])
  const folder = new URL('./ways/', import.meta.url)
  for (const file of readdirSync(folder).filter((name) => name.endsWith('.js'))) {
    const id = file.slice(0, -3)
    assert.ok(known.has(id), file + ' belongs to no land')
    const { deeds, enters } = await waysOf(id)
    const own = id === 'road' ? new Set() : await ownSignals(id)
    for (const { does, at, gives, needs = [] } of deeds) {
      const placed = at?.length === 2 && at.every(Number.isInteger)
      // One that leaves nothing behind still says that she gets there.
      assert.ok(placed || (id === 'road' && gives?.length), id + ', ' + does + ': no place')
      // What she found is kept by the name of its thing, a signal of the land has its short name here. Some have both.
      const names = [...(gives ?? []), ...needs]
      for (const name of names)
        assert.ok(
          !own.has(name) || names.includes(name.slice(id.length + 1)),
          id + ', ' + does + ': write ' + name + ' without the land',
        )
    }
    for (const { enters: name, at } of enters)
      assert.ok(at?.length === 2, id + ', ' + name + ': no place')
  }
})
