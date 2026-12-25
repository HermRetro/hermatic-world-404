import { at } from '../../kit/place.js'
import { person } from '../../kit/parts/people.js'
import { about, leavesFor } from '../parts/leaves.js'
import { family } from '../parts/family.js'
import { people, talks } from '../texts.js'

// Third Class. Whoever sits here has sat here since the beginning and keeps a place free for everybody else.
const { burl: his, pipkin: hers, sheep: its, children } = people
const turns = (talk) => talk.map(([id, text]) => ({ [id]: text }))

/** What Burl says is the same in his seat and in the garden; what is meant for one place only asks for it. */
export const burlSays = [
  { line: 'first', first: true },
  { line: 'lane', when: 'lane', once: true },
  { line: 'arrival', when: 'arrival' },
  { line: 'complaint', when: ['!case-burl', '!lane'] },
  { line: 'hands', when: ['!case-burl', '!lane'], again: 1 },
  { line: 'post', when: '!lane' },
  { line: 'leak', when: '!lane' },
  { line: 'four', when: '!four', again: 1 },
  { line: 'night', hour: [22, 5] },
  { line: 'again', first: false, when: '!lane' },
  ...his.later,
]

const burl = person({
  id: 'burl',
  look: 'burl',
  when: '!moved',
  lines: his,
  // The bass has a seat of its own. For the leak he takes his hat off.
  wears: { alone: () => true, bare: (w, it) => !w.on(it.land, 'hat-burl') || !!it.isOut },
  route: leavesFor('a', 1, {
    there: { to: [-3, 0], face: 1, act: 'stand' },
    home: { act: 'sit', seat: 17, face: 1 },
    pace: 44,
  }),
  says: [{ line: 'water', stop: 'out' }, ...burlSays],
  mutters: [
    { line: 'water', stop: 'out' },
    // Somebody goes along over his head.
    { line: 'rack', test: (w, it) => w.hero.y < it.y - 60 },
  ],
  chats: [turns(talks.bass)],
})

const pipkin = person({
  id: 'pipkin',
  look: 'pipkin',
  act: 'sit',
  seat: 17,
  face: -1,
  lines: hers,
  says: [
    { line: 'first', first: true },
    { line: 'wood', test: (w, it) => about(it.land, 'w', 1) },
    { line: 'case', carrying: 'case' },
    { line: 'heap', when: '!gangway' },
    { line: 'lane', when: 'lane' },
    { line: 'arrival', when: 'arrival' },
    { line: 'four', when: '!four', again: 1 },
    { line: 'night', hour: [22, 5] },
    { line: 'again', first: false },
    ...hers.later,
  ],
  mutters: [{ line: 'wood', test: (w, it) => about(it.land, 'w', 1) }],
})

const count = person({
  id: 'sheep',
  look: 'sheep',
  act: 'sit',
  seat: 17,
  lines: its,
  says: [
    { line: 'first', first: true },
    { line: 'arrival', when: 'arrival' },
    { line: 'spring', found: 'home:sleeper-1' },
    { line: 'night', hour: [22, 5] },
    { line: 'again', first: false },
    ...its.later,
  ],
})

// The five of them live in a hat box, on the rack below the upper window.
const five = family({ id: 'children', says: children })

export const third = [at(47, 33, count), at(57, 33, burl), at(74, 33, pipkin), at(70, 27, five)]
