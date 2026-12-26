import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/mines/index.js'
import { explore } from '../../tools/lands/explore.mjs'
import { been, from, guarded, nobody, notIn, openly, trapped } from '../helpers/mines-places.mjs'

// What the puzzles set. The walks below take them as solved or not, for nobody finds that out by trying.
const solved = ['heart', 'slab', 'plug', 'tuesday', 'canon', 'grate', 'ledger', 'cup']

test('With every puzzle solved only what is not built yet is left', () => {
  const result = explore(def, from([8, 16], { on: solved.filter((name) => name !== 'cup') }))
  assert.deepEqual(notIn(result, openly), [])
  assert.deepEqual(notIn(result, guarded), [])
  assert.deepEqual(notIn(result, nobody), Object.keys(nobody))
  assert.deepEqual(trapped(result), [])
})

test('Seven leaves lead from the causeway through the grating into the Lamp Room', () => {
  const result = explore(def, from([80, 44], { on: ['heart'] }))
  assert.ok(been(result, guarded['the Lamp Room']))
})
