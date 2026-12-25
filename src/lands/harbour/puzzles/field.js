import { at } from '../../kit/place.js'
import { fieldKite } from '../parts/kite/field.js'

// The way onto Lamp Rock: over the meadow, over the platform, and down on the lamp.
const over = [
  [0, -0.9],
  [6, -14.5],
  [31, -15],
  [33.5, -12.9],
]

/** The big kite of the Field, between its mast and the platform. */
export const kiteOfTheField = [at(231, 33, fieldKite({ id: 'field-kite', by: ['field'], over }))]
