// How keys are written for the tools (tools/lands/keys.mjs), and where she is set down (setting.mjs).
import assert from 'node:assert/strict'
import test from 'node:test'
import { hatch } from '../../src/lands/kit/parts/gates/hatch.js'
import { at } from '../../src/lands/kit/place.js'
import { savedIn } from '../../tools/lands/gear.mjs'
import { arrived, keysOf, patience } from '../../tools/lands/keys.mjs'
import { setUnder } from '../../tools/lands/setting.mjs'
import { open } from '../helpers/land.mjs'
import { look } from '../helpers/look.js'
import { land, map } from '../helpers/room.mjs'

test('A key without a number is tapped, and what cannot be read is refused', () => {
  assert.deepEqual(keysOf(' right+jump:40 :60 use '), [
    { keys: ['right', 'jump'], ticks: 40, until: null },
    { keys: [], ticks: 60, until: null },
    { keys: ['use'], ticks: 4, until: null },
  ])
  assert.deepEqual(keysOf('right:@212 :@!gate'), [
    { keys: ['right'], ticks: patience, until: '212' },
    { keys: [], ticks: patience, until: '!gate' },
  ])
  assert.deepEqual(keysOf(), [])
  assert.throws(() => keysOf('right:far'), /neither how long nor until when/)
  assert.throws(() => keysOf('rigth:20'), /no key rigth, only left/)
  assert.deepEqual(keysOf('Tab', true)[0].keys, ['Tab'])
})

test('Keys are held until she is in a column or a signal is on', () => {
  const { w, h, land: own, run } = open(land([{ at: [0, 0], map: map() }]), { x: 80100, y: 6600 })
  assert.ok(run('right', 600, () => arrived('20', w, h, own)))
  assert.equal(Math.floor((h.x - 80000) / 16), 20)
  assert.deepEqual([arrived('gate', w, h, own), arrived('!gate', w, h, own)], [false, true])
  w.set(own, 'gate', true)
  assert.ok(arrived('gate', w, h, own))
})

test('She can be set down upon a closed flap, and turned over under a roof', () => {
  const floor = [10, 11, 12].map((row) => [1, row, '#'.repeat(20) + '....' + '#'.repeat(14)])
  const def = land([{ at: [0, 0], map: map(...floor) }], {
    look,
    things: [at(22, 10, hatch({ id: 'flap', when: 'never', wide: 4 }))],
  })
  const { h, run, w, land: own } = open(def, { upon: 'flap' })
  const top = 6404 + 10 * 16
  run('', 60)
  assert.equal(h.y, top)
  setUnder(w, h, own)
  run('', 60)
  assert.deepEqual([h.turned, h.y], [true, 6404 + 16])
  assert.throws(() => open(def, { upon: 'flat' }), /nothing by the name of flat/)
})

test('A save knows a signal by its land, and everything else by its own name', () => {
  assert.deepEqual(
    ['gate', 'marsh/bell', 'item:key'].map((name) => savedIn('mines', name)),
    ['on:mines/gate', 'on:marsh/bell', 'item:key'],
  )
})
