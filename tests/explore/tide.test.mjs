import { test } from 'node:test'
import assert from 'node:assert/strict'
import { route } from '../helpers/halls.mjs'

test('The west gallery climbs 590 pixels and drops to the opposite bell landing', () => {
  const r = route('tide')
  r.jump(62, 1, 156)
  r.climb(2, 3, 4, 5, 6, 7)
  r.reload()
  r.climb(8, 9, 10, 11, 12)
  r.go(850)
  r.drop(13)
  r.drop()
  r.go(1260)
  assert.equal(r.g.trail, '')
})
test('The eastern fork reaches the bell and the bell stays lit after leaving the hall', () => {
  const r = route('tide', true)
  r.use(1110, undefined)
  r.jump(724, 13, 817)
  r.climb(14, 15)
  r.use(1110, 'Ring the bell')
  assert.ok(r.reload().finds.has('carillon'))
  r.drop()
  r.go(-20)
  assert.ok(r.reload().finds.has('carillon'))
})
