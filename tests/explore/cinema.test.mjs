import { test } from 'node:test'
import assert from 'node:assert/strict'
import { route } from '../helpers/halls.mjs'

test('The reels feed the bench from either end of the street', () => {
  for (const east of [false, true]) {
    const r = route('cinema', east)
    r.use(715, undefined)
    if (east) {
      r.jump(1210, 8, 1123)
      r.climb(9, 10, 11, 5)
    } else {
      r.jump(170, 1, 266)
      r.climb(2, 3, 4, 5)
    }
    r.use(715, 'Splice film')
    assert.ok(r.reload().finds.has('splice'))
    r.climb(6, 7)
    r.go(1184)
    r.drop()
    r.go(-40)
    assert.equal(r.g.trail, '')
  }
})
