import test from 'node:test'
import { crossMarsh } from '../helpers/marsh-walk.mjs'

test('From the right with every tool she gets everywhere, and out again', () => {
  crossMarsh('right', ['handheld', 'cable', 'umbrella'])
})
