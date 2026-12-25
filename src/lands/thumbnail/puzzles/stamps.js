import { at } from '../../kit/place.js'
import { chair } from '../../kit/parts/loads/chair.js'
import { viewBench } from '../parts/bench.js'
import { stamps } from '../parts/stamps.js'
import { stubbornBlock } from '../parts/stubborn-block.js'
import { labels, prints } from '../texts.js'

// Puzzle 11: for those who compare notes. Each stamp is a room in the dark with her in it.
export const comparing = [
  at(148, 41, stamps({ dx: 8, words: prints.stamps, label: labels.emptyFrame })),
  at(182, 33, stubbornBlock),
  // Two of the places need something to sit on.
  at(224, 51, viewBench),
  at(43, 53, { ...chair({ left: true }), id: 'lawn-chair' }),
]
