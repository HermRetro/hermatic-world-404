import { at } from '../../kit/place.js'
import { letterFor, person } from '../../kit/parts/folk/person.js'
import { seed } from '../parts/seed.js'
import { cot, shadedLamp } from '../parts/shadedlamp.js'
import { people } from '../texts.js'

// Two who are up when everybody else sleeps: one knits for somebody very large, the other writes down what
// mushrooms do. At eleven precisely the second one goes to bed, in the middle of a sentence.
const { nurse, fen } = people

const potGone = (w, it) => it.land.kept.pots.includes('burrows/pot-4')
const sitsBeside = (w, it) =>
  w.hero.sit > 6 && Math.abs(w.hero.x - it.x) < 130 && Math.abs(w.hero.y - it.y) < 30

const nurseSays = [
  // For whoever has been quiet long enough to have heard it to the end.
  { say: nurse.lullaby, found: '!tape:lullaby', hail: 'now', test: sitsBeside, gives: 'tape:lullaby' },
  { say: nurse.first, first: true },
  { say: nurse.giant, when: 'giant' },
  { say: nurse.sneeze, when: 'sneeze', test: (w, it) => !w.on(it.land, 'giant') },
  { say: nurse.bed, when: 'home:burrows-2' },
  { say: nurse.mobile, test: (w) => w.found.has('burrows/mobile') },
  { say: nurse.pot, test: potGone },
  { say: nurse.dawn, hour: [5, 8] },
  { say: nurse.cork, when: '!sneeze', first: false },
  { say: nurse.feather, when: '!sneeze', first: false },
  { say: nurse.return, first: false },
  { say: nurse.hill, when: '!giant', first: false },
  ...nurse.sock.map((say) => ({ say, first: false })),
  ...nurse.later,
]

const shade = (w, it) => (it.land.state.lampShade ?? 0) > 0.15
const covered = (w, it) => (it.land.things.find((one) => one.name === 'lamp')?.rug ?? 0) > 0.9
const talked = (w, it) => it.talks >= 2
const sent = (w) => w.found.has('sent:fen')

const fenSays = [
  // Kept by its place in this list, so it stays the first.
  { say: fen.spore, test: talked, once: true, gives: seed({ sort: 'cap', still: true }) },
  { say: fen.bedtime, hour: [22.8, 23], hail: 'now' },
  { say: fen.first, first: true },
  { say: fen.caps, when: 'moths' },
  { say: fen.shyCap, carrying: 'shycap' },
  { say: fen.dim, when: '!moths', test: covered },
  { say: fen.lantern, when: '!moths', carrying: 'lantern' },
  { say: fen.shadow, when: '!moths', test: shade },
  { say: fen.waking, hour: [6, 7.5], first: false },
  { say: fen.morning, hour: [7.5, 10], first: false },
  { say: fen.evening, hour: [18, 22.8], first: false },
  { say: fen.return, when: '!moths', first: false },
  { say: fen.fenlamp, test: sent, carrying: 'fenlamp' },
  { say: fen.afterLetter, test: sent },
  { say: fen.rumble, test: (w) => !sent(w), first: false },
  { say: fen.giant, when: 'giant' },
  { say: fen.bloom, when: 'bloom', once: true },
  ...fen.later,
]

export const cellarPeople = [
  at(93, 71, person({ id: 'nurse', look: 'nurse', act: 'sit', seat: 10, job: 'knits', says: nurseSays, dx: 4, era: 'now' })), // prettier-ignore
  at(127, 55, cot({ dx: 6 })),
  at(
    134,
    55,
    person({
      id: 'fen',
      look: 'fen',
      act: 'sit',
      seat: 10,
      job: 'writes',
      era: 'now',
      dx: 6,
      at: [{ hour: [23, 6], to: [-7, 0], act: 'lie', seat: 9, face: 1 }],
      says: fenSays,
    }),
  ),
  at(131, 55, letterFor({ who: 'fen', up: 28, says: { say: fen.letter }, mumbles: fen.letterAsleep, reward: 'burrows/fenlamp' })), // prettier-ignore
  at(129, 55, shadedLamp({ id: 'fenlamp', when: sent, dx: 8 })),
]
