import { at } from '../../kit/place.js'
import { person } from '../../kit/parts/folk/person.js'
import { stuckLook } from '../parts/stout.js'
import { people } from '../texts.js'

// Seven rabbits live in the row, and only this one has ever been heard to say anything. It is mostly through a wall.
const { stout } = people

const says = [
  { say: stout.first, first: true },
  { say: stout.return, when: '!stout', first: false },
  { say: stout.fog, when: 'stout', weather: 'fog' },
  ...stout.later.map((say) => ({ say, when: 'stout' })),
]

export const rowPeople = [
  at(38, 14, person({ id: 'stout', look: stuckLook, face: -1, free: true, dx: 8, at: [{ when: 'stout', to: [-5, 0], face: -1 }], says })), // prettier-ignore
]
