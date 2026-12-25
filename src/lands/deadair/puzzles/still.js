import { at } from '../../kit/place.js'
import { person } from '../../kit/parts/folk/person.js'
import { hatched } from '../animals.js'
import { herd } from '../parts/walkers.js'
import { brooded, nestling } from '../parts/nest.js'
import { valve } from '../parts/valve.js'
import { people } from '../texts.js'

const { presenter } = people

// 3, Quite Still. From the ledge to the balcony on the back of somebody who goes only while nobody moves. The one
// who whispers has waited here for them for years, and has a small lamp under his bush.
export const quiteStill = [
  at(57, 57, herd()),
  at(
    47,
    59,
    person({
      id: 'presenter',
      look: 'presenter',
      page: 'nature',
      clears: 32,
      face: 1,
      says: [
        { say: presenter.first, first: true, hail: true, once: true },
        { say: presenter.carrier, when: 'carrier', once: true },
        { say: presenter.chair, carrying: 'chair' },
        { say: presenter.startled, saw: ['thud', 'crack', 'bell', 'pop'] },
        { say: presenter.sitting, saw: 'sit' },
        { say: presenter.jumping, saw: 'jump' },
        { say: presenter.goslings, test: hatched },
        { say: presenter.goose, found: '!deadair/goose' },
        { say: presenter.emptyNest, found: 'deadair/goose' },
        presenter.walker,
        presenter.stopped,
        ...presenter.later,
      ],
      mutters: [
        { say: presenter.first, test: (w) => !w.found.has('deadair/walker-1') },
        { say: presenter.sitting, saw: 'sit' },
        presenter.stopped,
        presenter.walker,
        presenter.later[0],
      ],
    }),
  ),
]

// 5, Still Hands. E is no step.
export const stillHands = [
  at(92, 71, nestling({ id: 'goose', holds: 'valve-n', dx: 8, page: 'nature' })),
  at(92, 71, valve({ id: 'valve-n', from: 3, dx: 8, dy: -7, free: true, fixed: brooded })),
]
