import test from 'node:test'
import { checkWays } from '../helpers/waterworks-walk.mjs'

test('With nothing she reaches what is open and can leave it again', () => {
  checkWays([], [], ['call-22', 'lift'])
})
