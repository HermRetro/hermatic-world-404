import { at } from '../../kit/place.js'
import { oddCount } from '../../kit/parts/finds/plinth.js'
import { person } from '../../kit/parts/folk/person.js'
import { people } from '../texts.js'

// The curator sits in his booth until somebody has given him something. From then on he goes from case to case all
// day, breathes on the glass, wipes, and breathes again.
const { curator } = people
const outside = (w) => !w.hero.ride && w.hero.y < 1520
const all = 19

/** An odd thing he has not seen yet. */
const news = (w, it) => oddCount(w) > it.land.kept.odd && oddCount(w) < all
const noted = (w, it) => (it.land.kept.odd = oddCount(w))

const says = [
  // He knows what she has got before she has said good evening.
  { say: curator.odd, hail: true, test: news, then: noted },
  { say: curator.roomTwo, when: 'six', once: true, hail: true },
  { say: curator.windowRoom, when: 'twelve', once: true, hail: true },
  { say: curator.first, first: true },
  { say: curator.empty, when: '!bar', first: false },
  // She has been a piece of the collection herself, or she has let it have another.
  { say: curator.return, when: 'caught', hail: true, once: true, test: outside },
  { say: curator.swap, once: true, test: (w, it) => !!it.land.kept.swap },
  { say: curator.giant, when: 'giant', once: true },
  { say: curator.bloom, when: 'bloom', once: true },
  { say: curator.canopyMole, when: 'canopy/mole', once: true },
  // She has asked the archive for something by a name it does not have.
  { say: curator.archiveMiss, once: true, when: '!archive', test: (w, it) => !!it.land.state.misfiled },
  { say: curator.handheld, when: 'bar', saw: 'look' },
  { say: curator.label, when: 'bar', stop: 'case', first: false },
  { say: curator.archive, when: 'bar', first: false },
  ...curator.later.map((say) => ({ say, when: 'bar' })),
]

// The cases on the balcony, from the door on. He never gets to the end of them, so he begins again.
// Beside the balcony the stair goes on down, so he is told to step over.
const over = [[-5, 3], { straight: [-7, 4] }] // prettier-ignore
const back = [[-7, 4], { straight: [-5, 3] }] // prettier-ignore
const cases = [25, 23, 21, 19, 17, 15, 13, 11].map((col, n) => ({
  at: 24 + 15 * n,
  to: [col - 36, 4],
  act: 'work',
  job: 'polishes',
  face: n % 2 ? 1 : -1,
  name: 'case',
  when: 'bar',
  by: n ? undefined : over,
}))
const booth = { at: 0, to: [0, 0], act: 'work', job: 'waters', face: 1, name: 'booth' }
const round = {
  clock: (w) => w.time,
  second: 1,
  every: 190,
  pace: 30,
  stops: [{ ...booth, when: '!bar' }, { ...booth, when: 'bar', by: back }, ...cases],
}

export const museumPeople = [
  at(
    36,
    43,
    person({ id: 'curator', look: 'curator', dx: 4, era: 'now', sleeps: [14, 15], route: round, says }),
  ),
]
