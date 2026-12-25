import { at } from '../../kit/place.js'
import { chair } from '../../kit/parts/loads/chair.js'
import { person } from '../../kit/parts/folk/person.js'
import { belongs, untouched } from '../parts/belongs.js'
import { episode, partOf, roofLamp } from '../parts/episode.js'
import {
  burns,
  dancing,
  evenings,
  lampOver,
  sceneOf,
  seat,
  stove,
  table,
  worn,
} from '../parts/kitchen.js'
import { cook, reader } from '../parts/neighbours.js'
import { valve } from '../parts/valve.js'
import { people } from '../texts.js'

// 6, A Chair Too Few. He holds on to the lamp as long as he reads, and he reads as long as he sits. Of one chair
// neither of them will make use, and then nobody is reading.
const { reader: his, cook: hers } = people
const scene = (w) => sceneOf(w.lands.get('deadair'))
const evening = (w) => scene(w).mode === 'evening'
const polite = (w) => scene(w).mode === 'polite'
const matGone = (w) =>
  !untouched(
    w.lands.get('deadair').things.find((one) => one.name === 'mat'),
    w,
  )
const part = (name) => (w) => scene(w).mode === 'part' && partOf(w, w.lands.get('deadair')) === name
const there = (w, it) => !dancing(w, it.land)

// By the table for half of the round, by the kettle for the other. It does not boil while one looks at it.
const sitsDown = (w) => evening(w) && scene(w).turn > 10
const lampGone = (w) => w.found.has('deadair/kitchen-lamp')

export const chairs = [
  // Nearer than the chairs, so that whoever sits is spoken to and not lifted.
  at(
    74,
    67,
    person({
      id: 'reader',
      dx: -2,
      look: reader,
      page: 'serial',
      when: there,
      act: 'work',
      job: 'reads',
      holds: 'newspaper',
      at: [
        { when: part('boiling'), to: [9, 0], act: 'point', up: -0.2, face: 1 },
        { when: part('paint'), to: [2, 0], job: 'polishes', face: 1 },
        { when: part('post'), to: [1.5, 0], act: 'work', job: 'reads', holds: 'newspaper', face: 1 },
        { when: part('cat'), to: [7, 0], act: 'point', up: -0.4, face: 1 },
        { when: part('roof'), to: [3.5, -20], act: 'sit', seat: 0, face: 1 },
        { when: evening, to: [0, 0], act: 'work', job: 'reads', holds: 'newspaper', seat, face: 1 },
        { when: (w) => polite(w) && scene(w).left, to: [-1, 0], act: 'point', up: -0.4, face: 1 },
        { when: polite, to: [5, 0], act: 'point', up: -0.4, face: 1 },
      ],
      says: [
        { say: his.first, first: true, hail: true, once: true },
        { say: his.candle, when: (w) => evening(w) && lampGone(w) },
        { say: his.seated, when: evening },
        ...his.later,
      ],
    }),
  ),
  at(
    81,
    67,
    person({
      id: 'cook',
      dx: 2,
      look: cook,
      page: 'serial',
      when: there,
      job: 'stirs',
      face: 1,
      at: [
        { when: part('boiling'), to: [2.5, 0], act: 'point', up: -0.2, face: 1 },
        { when: part('paint'), to: [-1, 0], job: 'polishes', face: 1 },
        { when: part('post'), to: [-2, 0], face: -1 },
        { when: part('cat'), to: [3.4, 0], act: 'point', up: -0.4, face: -1 },
        { when: part('roof'), to: [-0.8, -20], act: 'sit', seat: 0, face: -1 },
        { when: sitsDown, to: [0, 0], act: 'sit', seat, face: -1 },
        { when: (w) => polite(w) && scene(w).left, to: [-3.5, 0], act: 'point', up: -0.4, face: -1 },
        { when: polite, to: [1, 0], act: 'point', up: -0.4, face: -1 },
        { when: evening, to: [2, 0], job: 'stirs', face: 1 },
      ],
      says: [
        { say: hers.first, first: true },
        { say: hers.chair, carrying: 'chair' },
        { say: hers.noMat, when: matGone, once: true },
        hers.return,
        ...hers.later,
      ],
    }),
  ),
  at(
    74,
    67,
    belongs({ ...chair(), id: 'chair-left', dx: -2, clears: 20 }, { from: 2 }),
    belongs({ ...chair({ left: true }), id: 'chair-right', dx: 114, clears: 20 }, { from: 2 }),
  ),
  at(
    78,
    67,
    episode({ id: 'episode', dx: -8, page: 'serial' }),
    worn({ id: 'worn', dx: -8, page: 'serial' }),
    evenings({ id: 'evenings', dx: -8, page: 'serial' }),
    table({ id: 'kitchen-table', dx: -8, page: 'serial', after: 'kitchen-lamp' }),
  ),
  at(77, 65, lampOver({ id: 'kitchen-lamp', holds: 'valve-s', dx: 8, dy: -2, up: 62, page: 'serial' })),
  at(77, 65, valve({ id: 'valve-s', from: 2, dx: 8, dy: -2, free: true, fixed: burns })),
  at(79, 47, roofLamp({ id: 'roof-lamp', page: 'serial', when: part('roof') })),
  at(85, 67, stove({ dx: 4, page: 'serial' })),
]
