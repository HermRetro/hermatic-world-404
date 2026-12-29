import { test } from 'node:test'
import assert from 'node:assert/strict'
import { route } from '../helpers/halls.mjs'

test('The telescope forks to the eclipse and an independent climb over the lens', () => {
  const r = route('dome')
  r.jump(158, 1, 245)
  r.climb(2, 3, 4, 5, 6, 7)
  r.use(247, 'Turn eclipse dial')
  assert.ok(r.reload().finds.has('eclipse'))
  r.drop(1)
  r.climb(2, 3, 4, 8, 9, 10)
  r.go(780)
  r.drop(8)
  r.drop(13)
  r.drop()
  r.go(1100)
  assert.equal(r.g.trail, '')
})
test('The counterweight gives a second ascent from the eastern slope', () => {
  const r = route('dome', true)
  r.jump(988, 11, 982)
  r.climb(12, 13, 4)
  r.reload()
  r.go(640)
  r.drop()
  r.go(-20)
  assert.equal(r.g.finds.size, 0)
})
