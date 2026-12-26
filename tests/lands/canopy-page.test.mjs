import test from 'node:test'
import { withTools } from '../helpers/canopy-walk.mjs'

test('The cable opens nothing that is shut, the old page only where the Hill has not sat down yet', () => {
  withTools(['handheld', 'cable'])
})
