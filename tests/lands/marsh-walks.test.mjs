import test from 'node:test'
import { crossMarsh } from '../helpers/marsh-walk.mjs'

test('From the left with no tool she gets everywhere, and out again', () => {
  crossMarsh('left', [])
})
