import { at } from '../../kit/place.js'
import { pair } from '../parts/pair.js'
import { perch,tail } from '../parts/perch.js'

// 4. Taken for Lost: whatever lies on the needles is put away upstairs. So is she.
export const lost = [
  at(80, 27, perch({ id: 'high-perch', dx: 8 })),
  at(80,69,tail(42,28)),
  at(22, 45, perch({ id: 'low-perch', })),
  at(22,68,tail(23,21)),
  at(
    110,
    73,
    pair({
      id: 'pair',
      sets: 'pair-out',
      leaves: ['queen'],
      perches: [
        { cols: [79, 82], x: 80.5, on: 'high-perch' },
        { cols: [20, 24], x: 22, on: 'low-perch' },
        // Puzzle 8 undoes this pile; they put it back until the Wind Door has opened.
        {
          cols: [30, 36],
          x: 34,
          on: 'curtain',
          when: '!curtain',
          also: { names: ['pile-stone', 'pile-crate', 'pile-anvil'], area: [35, 8, 43, 19] },
        },
      ],
    }),
  ),
].flat()
