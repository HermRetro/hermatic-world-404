import { rounds } from './letters.js'
import { allSquares } from './squares/index.js'
import { stops, legs } from './stops/index.js'

/**
 * What the lands have agreed among themselves. The kit knows no land: whatever makes a world hands it these,
 * and its parts read them there.
 *
 * - `travel` every stop, and the ways between them
 * - `squares` the loose and the great squares, with their pictures
 * - `rounds` the letters the postman brings, one round after the other
 * - `agreed` signals of one land that parts in every land wait for: `knock`, after which doors answer to the
 *   polite knock, `lens`, a glass that is only lent to her,
 *   and `lamp`, after which the postman's spare lamp burns at her cap in the dark
 */
export const lists = () => ({
  travel: { stops, legs },
  squares: allSquares,
  rounds,
  agreed: { knock: 'undercroft/warm-door', lens: 'thumbnail/lent', lamp: 'undercroft/cap-lamp' },
})
