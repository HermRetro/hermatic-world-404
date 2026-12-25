import { at } from '../../kit/place.js'
import { keepsakeFor, letterFor, person } from '../../kit/parts/folk/person.js'
import { murmurs, people, talks } from '../texts.js'

// The Works. Cal hangs the country and Wyn keeps it clean, and nobody on board asks where it comes from.
const { cal: his, wyn: hers } = people

const cal = person({
  id: 'cal',
  look: 'cal',
  lines: his,
  wears: { cap: 'stops' },
  says: [
    { line: 'front', first: true, when: '!barrier' },
    { line: 'first', first: true },
    { line: 'fits', when: 'fits' },
    { line: 'round', when: 'round' },
    { line: 'whistle', when: 'whistle' },
    { line: 'arrival', when: 'arrival' },
    { line: 'stops', when: 'stops' },
    { line: 'whiteCase', carrying: 'case' },
    { line: 'chalk', test: (w, it) => it.land.state.line?.hooks.join('') !== it.land.kept.order },
    { line: 'clack', when: '!fits' },
    { line: 'line', first: false },
    { line: 'hooks', first: false },
    { line: 'chair', found: '!item:scarf' },
    { line: 'express', test: (w, it) => !!it.land.kept.express },
    { line: 'afterLetter', found: 'sent:calwyn' },
    { line: 'four', when: '!four', again: 1 },
    { line: 'night', hour: [22, 5] },
    { line: 'again', first: false },
    ...his.later,
  ],
  chats: [talks.moon.map(([id, text]) => ({ [id]: text }))],
})

const wyn = person({
  id: 'wyn',
  look: 'wyn',
  lines: hers,
  job: 'waters',
  face: -1,
  says: [
    { line: 'first', first: true },
    { line: 'fits', when: 'fits' },
    { line: 'arrival', when: 'arrival' },
    { line: 'lane', when: 'lane' },
    { line: 'turnip', carrying: 'turnip' },
    { line: 'thanks', when: 'thanks', once: true },
    { line: 'ribbon', when: '!fits' },
    { line: 'rainOff', test: (w, it) => it.land.kept.dry },
    { line: 'rainOn', test: (w, it) => !it.land.kept.dry },
    { line: 'spout', test: (w, it) => it.land.kept.dry },
    { line: 'moon', first: false },
    { line: 'soup', found: 'item:scarf' },
    { line: 'scarf', when: 'given-scarf' },
    { line: 'bed', when: 'four' },
    { line: 'afterLetter', found: 'sent:calwyn' },
    { line: 'four', when: '!four', again: 1 },
    { line: 'night', hour: [22, 5] },
    { line: 'again', first: false },
    ...hers.later,
  ],
  mutters: [{ say: murmurs.wyn }],
})

export const works = [
  at(328, 33, cal),
  at(343, 33, wyn),
  // His old cap makes him ask where she would like to stop; the chipped bowls make her a third place.
  at(328, 33, keepsakeFor({ who: 'cal', item: 'cap', sets: 'stops', says: his.cap })),
  at(343, 33, keepsakeFor({ who: 'wyn', item: 'bowls', says: hers.bowls, reward: 'item:scarf' })),
  at(
    331,
    33,
    letterFor({
      who: 'calwyn',
      by: ['cal', 'wyn'],
      up: 62,
      says: talks.letter.map(([id, text]) => ({ [id]: text })),
      reward: 'page:sleeper-letter',
    }),
  ),
]
