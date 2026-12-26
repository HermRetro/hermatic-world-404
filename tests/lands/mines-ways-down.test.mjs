import { firstFire } from '../helpers/mines-walk.mjs'
import { openly, nobody } from '../helpers/mines-places.mjs'

firstFire({
  // A ride or a fall leads to these.
  'the nook': openly['the nook'],
  'Three for People': openly['Three for People'],
  ...nobody,
})
