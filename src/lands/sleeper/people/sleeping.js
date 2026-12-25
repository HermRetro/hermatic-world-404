import { at } from '../../kit/place.js'
import { person } from '../../kit/parts/folk/person.js'
import { withFog } from '../parts/boots.js'
import { about, leavesFor } from '../parts/leaves.js'
import { murmurs, people, talks } from '../texts.js'

// The Sleeping Car. Behind the first door a mole who travels in holes, behind the third somebody too long for
// his bed.
const { delve: his, amble: long } = people

const delve = person({
  id: 'delve',
  look: 'delve',
  act: 'sit',
  seat: 21,
  lines: his,
  route: leavesFor('t', 6, {
    there: { to: [4, 6], by: [[2, 0], { straight: [2, 6] }], act: 'work', face: 1 },
    back: [[2, 6], { straight: [2, 0] }],
    home: { act: 'sit', seat: 21, face: 1 },
  }),
  says: [
    { line: 'first', first: true },
    { line: 'corridor', stop: 'out', once: true },
    { line: 'tunnel', stop: 'out' },
    { line: 'complaint', when: '!case-delve' },
    { line: 'hole', when: 'case-delve' },
    { line: 'arrival', when: 'arrival' },
    { line: 'sample', when: 'sample' },
    { line: 'four', when: '!four', again: 1 },
    { line: 'night', hour: [22, 5] },
    { line: 'again', first: false },
    ...his.later,
  ],
  mutters: [{ line: 'tunnel', test: (w, it) => about(it.land, 't', 6) }],
})

const amble = person({
  id: 'amble',
  look: 'amble',
  act: 'sit',
  seat: 21,
  lines: long,
  route: leavesFor('m', 6, {
    there: { to: [-6, 6], by: [[1, 0], { straight: [1, 6] }], face: -1, act: 'wave' },
    back: [[1, 6], { straight: [1, 0] }],
    home: { act: 'sit', seat: 21, face: -1 },
  }),
  says: [
    { line: 'first', first: true },
    { say: murmurs.amble, stop: 'out' },
    { line: 'complaint', when: '!case-amble' },
    { line: 'photograph', when: ['arrival', 'case-amble'] },
    { line: 'arrival', when: ['arrival', '!case-amble'] },
    { line: 'gangway', when: 'gangway' },
    { line: 'moon', when: '!case-amble' },
    { line: 'portrait', when: ['!case-amble', '!arrival'] },
    { line: 'whiteCase', carrying: 'case', test: (w, it) => it.land.kept.cases[4] === 'n' },
    { line: 'fog', test: withFog },
    { line: 'night', hour: [22, 5] },
    { line: 'again', first: false },
    ...long.later,
  ],
  mutters: [{ say: murmurs.amble, stop: 'out' }],
  chats: [talks.baggage.map(([id, text]) => ({ [id]: text }))],
})

export const sleepers = [at(245, 27, delve), at(260, 27, amble)]
