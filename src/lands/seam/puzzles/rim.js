import { at } from '../../kit/place.js'
import { lookout } from '../parts/pane.js'
import { shell } from '../parts/shell.js'

// Puzzle 11, for whoever comes back with things from two other lands: a shell that opens to the amethyst's tune,
// and a clouded pane behind which lies the answer to puzzle 9.
export const rim = [at(161, 4, shell({ id: 'shell' })), at(150, 4, lookout())]
