import { at } from '../../kit/place.js'
import { person } from '../../kit/parts/folk/person.js'
import { about, leavesFor } from '../parts/leaves.js'
import { murmurs, people, prints, talks } from '../texts.js'

// The Dining Car. The bear has two seats and dreams of a table for two; Miss Marten sits with her back to the
// wall, where one sees everybody.
const { bear: his, marten: hers } = people
const ticket = prints.returnTicket.split('\n')

const bear = person({
  id: 'bear',
  look: 'bear',
  act: 'doze',
  seat: 14,
  lines: his,
  route: leavesFor('c', 5, {
    there: { to: [19, 0], face: 1 },
    home: { act: 'doze', seat: 14, face: 1 },
    pace: 84,
  }),
  says: [
    { line: 'crossing', stop: 'out', when: '!arrival' },
    { line: 'first', first: true },
    { line: 'arrival', when: 'arrival' },
    { line: 'neighbour', when: 'arrival' },
    { line: 'pantry', when: ['pantry', '!arrival'], once: true },
    { line: 'turnip', carrying: 'turnip' },
    { line: 'heat', test: (w) => !!w.on(null, 'clockwork/heat') },
    { line: 'four', when: '!four', again: 1 },
    { line: 'night', hour: [22, 5] },
    { line: 'again', first: false },
    ...his.later,
  ],
  mutters: [{ say: murmurs.bear, when: '!arrival' }],
  chats: [talks.crumbs.map(([id, text]) => ({ [id]: text }))],
})

const marten = person({
  id: 'marten',
  look: 'marten',
  act: 'sit',
  seat: 16,
  job: 'writes',
  face: -1,
  lines: hers,
  at: [{ when: 'arrival', to: [-9, 0], face: -1 }],
  says: [
    { line: 'brownCase', carrying: 'case', test: (w, it) => it.land.kept.cases[4] !== 'n' },
    { line: 'whiteCase', carrying: 'case', test: (w, it) => it.land.kept.cases[4] === 'n' },
    { line: 'first', first: true },
    {
      line: 'solved',
      when: ['clue-1', 'clue-2', 'clue-3', 'clue-4', 'clue-5'],
      once: true,
      sets: 'ticket',
      gives: {
        id: 'return-ticket',
        title: ticket[0],
        look: 'notice',
        leaves: ticket.slice(1).join('\n'),
      },
    },
    // Each of her findings once, in whatever order they came.
    ...['cow', 'tea', 'rainOff', 'turnips', 'back'].map((line, n) => ({
      line,
      first: false,
      when: 'clue-' + (n + 1),
      once: true,
    })),
    { line: 'ticket', when: ['ticket', '!colleague'] },
    { line: 'arrival', when: 'arrival' },
    { line: 'photograph', when: ['arrival', 'case-amble'] },
    { line: 'handle', saw: 'locked' },
    // She watches the glass and not the dark behind it.
    { line: 'mirror', test: (w, it) => about(it.land, 't', 5) },
    { line: 'chair', found: 'home:clockwork-3' },
    { line: 'heat', test: (w) => !!w.on(null, 'clockwork/heat') },
    { line: 'four', when: '!four', again: 1 },
    { line: 'night', hour: [22, 5] },
    { line: 'again', first: false },
    ...hers.later,
  ],
})

export const guests = [at(208, 33, bear), at(220, 33, marten)]
