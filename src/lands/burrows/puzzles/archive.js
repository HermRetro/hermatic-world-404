import { at } from '../../kit/place.js'
import { gate } from '../../kit/parts/gates/gate.js'
import { asking } from '../parts/asking.js'
import { names, namedDial } from '../parts/dials.js'
import { desklamp, pegs } from '../parts/pegs.js'

// Puzzle 12. Each drawing shows what a thing does, which is the second line of its label. The dials know it only
// by the first: what stays in a storm has an anchor, and an anchor is a key. So key, boat, wave and mouse.
const wants = ['key', 'boat', 'wave', 'mouse']

export const archive = [
  at(22, 69, asking({ id: 'filing', sets: 'archive', wants, names })),
  wants.map((_, n) => at(23, 69, namedDial({ n, locked: 'archive', dx: 3 + 20 * n }))),
  at(30, 68, gate({ when: 'archive', style: 'stone' })),
  at(34, 68, pegs({ free: true, dy: -8 })),
  at(37, 68, desklamp({ dx: -11 })),
]
