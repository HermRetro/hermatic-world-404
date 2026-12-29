import { at } from '../../kit/place.js'
import { person } from '../../kit/parts/folk/person.js'
import { crowd } from '../parts/crowd.js'
import { partOf } from '../parts/episode.js'
import { asked, desk, place } from '../parts/stage.js'
import { hook, sun } from '../parts/sun.js'
import { valve } from '../parts/valve.js'
import { xOf } from '../places.js'
import { people, talks } from '../texts.js'

// 8, The Answer Is. A chair out of the Serial, the sun of the Weather, and nobody.
const { quizmaster: words, contestant } = people
const asks = (what) => (w, it) => asked(it.land, w) === what
const page = 'quiz'

const master = person({
  id: 'quizmaster',
  look: 'quizmaster',
  face: 1,
  says: [
    { say: words.first, first: true, hail: true },
    { say: words.carrier, when: 'carrier', once: true },
    {
      say: talks.closing.map(([who, text]) => (who === 'quizmaster' ? text : { [who]: text })),
      test: (w, it) => ![null, 'boiling'].includes(partOf(w, it.land)),
      hail: true,
      once: true,
    },
    { say: words.chair, test: asks('chair') },
    { say: words.sun, test: asks('sun') },
    { say: words.nobody, test: asks('nobody') },
    { say: words.end, when: 'answer' },
    ...words.later,
  ],
  mutters: [
    { say: words.chair, test: asks('chair') },
    { say: words.sun, test: asks('sun') },
    { say: words.nobody, test: asks('nobody') },
  ],
})

export const quiz = [
  at(104, 71, crowd({ id: 'crowd', page })),
  at(70, 73, { ...desk({ id: 'desk' }), dx: 8, page }),
  at(73, 73, { ...master, page, clears: 40 }),
  at(76, 73, place({ id: 'stand-right', dx: 8, page, clears: 34, edge: xOf(79) })),
  at(62, 73, place({ id: 'stand-left', side: 'left', dx: 8, page })),
  at(62, 73, {
    ...person({
      id: 'contestant',
      look: 'gentleman',
      face: 1,
      sleeps: [0, 24],
      says: [
        contestant.bumped,
        contestant.again,
        { say: contestant.later[0], when: 'answer' },
        { say: contestant.later[1], when: 'answer' },
        { say: contestant.later[2], when: 'answer' },
      ],
      chats: [talks.waiting.map(([who, text]) => ({ [who]: text }))],
    }),
    dx: 8,
    page,
    clears: 34,
  }),
  at(
    70,
    73,
    valve({
      id: 'valve-q',
      from: 4,
      dx: 8,
      dy: -32,
      free: true,
      fixed: (it, w) => !w.on(it.land, 'answer'),
    }),
  ),
  at(82, 53, hook),
  at(82, 51, sun({ id: 'sun', from: 1, dy: 6, free: true })),
]
