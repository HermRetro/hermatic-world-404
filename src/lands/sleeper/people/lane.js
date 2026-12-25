import { at } from '../../kit/place.js'
import { person } from '../../kit/parts/folk/person.js'
import { bass } from '../parts/bass.js'
import { plays } from '../parts/duet.js'
import { errands } from '../parts/errands.js'
import { about } from '../parts/leaves.js'
import { damp } from '../parts/washing.js'
import { people, talks } from '../texts.js'

// Upper Lane. Odile has never left her house. Mr. Burl moves into her garden once his tenth letter has
// come (`third.js`).
const { odile: hers } = people
const chat = (talk) => talk.map(([id, text]) => ({ [id]: text }))
const drying = (w, it) => (damp(it.land) ?? 1) < 1
const water = (w, it) => about(it.land, 'a', 4)

const odile = person({
  id: 'odile',
  look: 'odile',
  face: 1,
  lines: hers,
  // To the harmonium when the Moon comes, but only since there is somebody to play with.
  route: errands(
    (w, land) => Number(plays(land, w)),
    { face: 1 },
    [{ to: [-9, 0], face: 1, name: 'plays' }],
    70,
  ),
  says: [
    { line: 'lane', when: 'lane', once: true },
    { line: 'attic', when: 'lane', once: true },
    { line: 'first', first: true },
    { line: 'pole', when: ['pole', '!lane'] },
    { line: 'dry', when: ['aired', '!pole'] },
    { line: 'drying', when: '!aired', test: drying },
    { line: 'water', when: '!aired', test: water },
    { line: 'washing', when: '!aired' },
    { line: 'post', when: '!lane' },
    { line: 'lamp', when: '!nap', again: 1 },
    { line: 'turnip', carrying: 'turnip' },
    { line: 'cabbages', when: 'lane', test: (w, it) => it.land.kept.dry },
    { line: 'arrival', when: 'arrival' },
    { line: 'four', when: '!four', again: 1 },
    { line: 'night', hour: [22, 5] },
    { line: 'again', first: false },
    ...hers.later,
  ],
  mutters: [{ line: 'chimney', test: (w, it) => it.land.state.cloud > w.time }],
  chats: [chat(talks.tenth)],
})

export const lane = [
  at(192, 33, odile),
  at(170, 33, bass({ id: 'garden-bass', free: true, when: 'moved', dx: 4 })),
]
