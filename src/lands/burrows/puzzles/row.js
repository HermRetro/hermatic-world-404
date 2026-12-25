import { at } from '../../kit/place.js'
import { stone } from '../../kit/parts/loads/stone.js'
import { person } from '../../kit/parts/people.js'
import { stuck, stuckLook } from '../parts/stout.js'
import { people } from '../texts.js'

// Puzzle 4. From behind he only gets stuck more firmly. What frees him has to come from the daylight, and one
// of the two small mouths over the street leads there. The other brings things to where he can reach them.
const { stout } = people

const says = [
  { say: stout.first, first: true },
  { say: stout.return, when: '!stout', first: false },
  { say: stout.fog, when: 'stout', weather: 'fog' },
  ...stout.later.map((say) => ({ say, when: 'stout' })),
]

export const row = [
  at(38, 14, stuck({ id: 'tunnel', who: 'stout', sets: 'stout', dx: 8 })),
  at(38, 14, person({ id: 'stout', look: stuckLook, face: -1, free: true, dx: 8, at: [{ when: 'stout', to: [-5, 0], face: -1 }], says })), // prettier-ignore
  at(73, 4, stone({ id: 'row-stone' })),
]
