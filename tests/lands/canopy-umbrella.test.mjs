import test from 'node:test'
import { withTools } from '../helpers/canopy-walk.mjs'

test('With the old page and the umbrella she reaches what is up in the wind as well', () => {
  withTools(
    ['handheld', 'cable', 'umbrella'],
    ['the balcony and Dawn Perch, by the bench', 'the highest nest, by the Great Bough or the wind'],
  )
})
