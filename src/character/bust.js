import portrait from './portrait.json' with { type: 'json' }
import { cells } from './cells.js'

/** Her portrait in cells. Her head is its first 23 rows. */
export const bust = cells(
  portrait.filter((_, y) => y % 2 === 0).map((row) => row.replace(/(.)./g, '$1')),
)
