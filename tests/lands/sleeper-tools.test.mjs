import test from 'node:test'
import { carriages } from '../helpers/sleeper-walk.mjs'

test('From the veranda with handheld, cable, umbrella she gets into every carriage and out again', () => {
  carriages(['handheld', 'cable', 'umbrella'])
})
