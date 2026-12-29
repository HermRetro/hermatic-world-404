import { letterFor, person } from '../kit/parts/folk/person.js'
import { bygone } from '../kit/parts/tapes/bygone.js'
import { at } from '../kit/place.js'
import { ink } from '../../art/brush.js'
import { company, supperParty } from './parts/crowd.js'
import { hisDay, roundLasts } from './parts/hisday.js'
import { guestHat, innBoy, littleStool } from './parts/inn.js'
import { nine, nineThen, pot, warmth } from './parts/nine.js'
import { overheard } from './parts/overheard.js'
import { murmurs, people, talks } from './texts.js'

// Everybody who lives here, today and on the Friday before the fall.

const armed = (w) => w.gear.has('handheld')
const held = (w) => !!w.found.has('undercroft/pim/met')
const sent = (w) => w.found.has('sent:pim')
const later = (w, name) =>
  w.keptOf('undercroft')[name] && w.visits('undercroft') > w.keptOf('undercroft')[name]

// ---- the night postman

/** Whether a round that begins with this letter is in his bag now. */
function bag(w, who) {
  const left = !w.found.has('letter:' + who) && !w.found.has('sent:' + who)
  const all = [...w.found].filter((name) => name.startsWith('sent:')).length
  return left && all >= { osa: 2, calwyn: 6, nell: 15 }[who]
}

// For every letter that arrived a card came back. He pins it up and reads out the last word on it.
const cards = Object.entries(people.pim.postcards).map(([who, word]) => ({
  say: word,
  found: 'sent:' + who,
  hail: true,
  once: true,
}))

// Beside the desk with a pace of space for her by the letter pile.
const home = [-0.75, 0]
const pim = person({
  id: 'pim',
  look: 'pim',
  lines: people.pim,
  era: 'now',
  face: 1,
  act: 'work',
  // In squares from his table. Whoever sits by the stove gets him for company, and after his letter there is a
  // stool that was his all the time.
  route: {
    clock: (w) => w.time,
    second: 1,
    every: roundLasts,
    pace: 34,
    stops: [
      { at: 0, to: [42, 40], when: 'pim-invited', name: 'inn', act: 'sit', seat: 10, face: -1 },
      {
        at: 0,
        to: [8, 0],
        when: ['pim-sits', '!pim-invited'],
        name: 'stove',
        act: 'sit',
        seat: 9,
        face: 1,
      },
      { at: 0, to: home, when: ['!pim-sits', '!pim-invited'], name: 'table', face: 1 },
      { at: 58, to: [8, 0], when: ['!pim-sits', '!pim-invited'], name: 'rack', face: -1 },
      { at: 76, to: home, when: ['!pim-sits', '!pim-invited'], name: 'table', face: 1 },
      {
        at: 110,
        to: [-5, -14],
        by: [[-2, 0], { straight: [-2, -14] }],
        when: ['front-door', '!pim-sits', '!pim-invited'],
        name: '5',
        act: 'idle',
        face: -1,
      },
      {
        at: 138,
        to: home,
        by: [[-2, -14], { straight: [-2, 0] }],
        when: ['front-door', '!pim-sits', '!pim-invited'],
        name: 'table',
        face: 1,
      },
    ],
  },
  mutters: murmurs.sorting,
  says: [
    { line: 'first', first: true, hail: true, once: true },
    { line: 'return', hail: true, test: (w, it) => held(w) && !it.talks && w.visits(it.land.id) > 1 },
    { line: 'socket', test: (w) => !armed(w), sets: 'pim-points', keep: false },
    { line: 'stool', stop: 'inn', once: true, hail: true },
    { line: 'thirteenth', stop: 'inn', when: 'toasted', once: true },
    { line: 'stove', stop: 'stove', once: true, hail: true },
    { line: 'follow', test: (w, it) => it.followed, hail: true, once: true },
    {
      line: 'capLamp',
      found: 'sent:pim',
      test: (w) => later(w, 'letter'),
      once: true,
      sets: 'cap-lamp',
    },
    { line: 'afterLetter', found: 'sent:pim', when: 'cap-lamp', once: true },
    { line: 'errand', found: '!tape:errand', again: 2, gives: 'tape:errand', once: true },
    { line: 'spare', found: 'undercroft/matchbox', again: 2, once: true },
    ...cards,
    { line: 'handheld', gear: 'handheld', once: true },
    { line: 'table', test: (w) => !w.on(null, 'undercroft/sorted') },
    { line: 'rack', test: held },
    { line: 'secondBag', test: (w) => bag(w, 'osa'), once: true },
    { line: 'thirdBag', test: (w) => bag(w, 'calwyn'), once: true },
    { line: 'nell', test: (w) => bag(w, 'nell'), once: true },
    { line: 'allSent', found: 'sent:nell' },
    { line: 'soup', when: 'soup', once: true },
    { line: 'wobble', when: 'wobble', once: true },
    { line: 'basket', when: 'basket', once: true },
    { line: 'supper', when: 'supper', once: true, sets: 'supper-heard' },
    { line: 'market', when: ['!supper', 'supper-heard'], once: true },
    { line: 'lesson', when: 'lesson', once: true },
    { line: 'sundial', when: 'sundial', once: true },
    { line: 'stage', when: 'stage', once: true },
    { line: 'statue', when: 'statue', once: true },
    { line: 'foundFour', when: 'four', once: true },
    { line: 'lift', when: 'lift', once: true },
    { line: 'tin', when: 'tin', once: true },
    { line: 'house', when: 'fallen-house', once: true },
    { line: 'four', when: '!four' },
    { line: 'wait', when: '!four', again: 3 },
    { line: 'doorknob', found: 'odd:undercroft', once: true },
    { line: 'rain', weather: 'rain' },
    { line: 'morning', hour: [5, 10] },
    { line: 'night', hour: [21, 5] },
    ...people.pim.later,
  ],
})

// Nobody ever wrote to him. He turns it over twice and puts it up by the scarf, and opens it when nobody looks.
const envelope = ({ d }, x, y) => {
  d(ink, x - 8, y - 11, 17, 12)
  d('#f4e3d2', x - 7, y - 10, 15, 10)
  d('#cfc5d2', x - 7, y - 1, 15)
  for (let n = 0; n < 6; n++) {
    d('#a9a0bd', x - 7 + n, y - 10 + n)
    d('#a9a0bd', x + 7 - n, y - 10 + n)
  }
  d('#b8645f', x - 1, y - 5, 3, 3)
}
const opened = ({ d }, x, y) => {
  d(ink, x - 8, y - 17, 17, 18)
  d('#f4e3d2', x - 7, y - 16, 15, 16)
  for (let v = -13; v < -2; v += 3) d('#8d82a6', x - 5, y + v, v === -4 ? 6 : 11)
  d('#cfc5d2', x - 7, y - 8, 15)
}
// It hangs where the stove warms it, on a nail.
function scarf(it, { d }) {
  const [x, y] = [Math.round(it.x), Math.round(it.y) - 62]
  d(ink, x - 1, y - 2, 3, 3)
  for (const [u, long] of [
    [-5, 30],
    [0, 24],
  ]) {
    d(ink, x + u, y, 6, long + 1)
    for (let v = 0; v < long; v++) d((v >> 2) % 3 ? '#8a4a5b' : '#e0a052', x + u + 1, y + v, 4)
    for (const w of [1, 3]) d('#e0a052', x + u + w, y + long, 1, 3)
  }
}
const his = letterFor({
  who: 'pim',
  paper: false,
  shows: (b, x, y) => envelope(b, x, y),
  stays: (b, x, y, w) => (later(w, 'letter') ? opened : envelope)(b, x, y),
  up: 42,
  says: { say: people.pim.letter },
  then(w, who) {
    who.land.kept.letter = w.visits('undercroft')
  },
})

const post = [
  at(91, 35, { ...pim, dx: -4 }),
  at(99, 35, hisDay({ id: 'his-day', inn: { left: 4400, right: 5024, top: 1920, bottom: 2200 } })),
  at(106, 35, { ...his, dx: 12 }),
  at(106, 35, { kind: { layer: -1, paint: scarf }, w: 10, h: 60, free: true, era: 'now' }),
  // Then he had no sack yet, two letters and a great deal of time.
  at(96, 35, bygone({ does: 'carry', coat: 2, walk: 90 })),
]

// ---- Number 9

const pane = (w) => w.on(null, 'home:undercroft-1')
const kitchen = [
  at(
    97,
    55,
    nine({
      id: 'nine',
      dx: 8,
      lines: people.nine,
      says: [
        { say: people.nine.first, once: true },
        { say: people.nine.pane, test: (w) => !pane(w) },
        { say: people.nine.bowl, test: pane, once: true },
        { say: people.nine.backDoor, test: (w, it) => w.on(it.land, 'back-door'), once: true },
        { say: people.nine.ladle, test: (w, it) => w.on(it.land, 'kitchen'), once: true },
        { say: people.nine.night, test: (w, it) => pane(w) && w.sky.at(it.x).night > 0.5 },
        { say: people.nine.return, test: (w, it) => pane(w) && it.land.kept.soups > 0 },
        ...people.nine.later.map((say) => ({ say, test: pane })),
      ],
    }),
  ),
  at(99, 53, pot({ when: 'home:undercroft-1', dx: 4, dy: 3 })),
  at(97, 55, warmth()),
  at(
    97,
    55,
    nineThen({
      id: 'nine-then',
      dx: 8,
      says: [
        { say: people.nineThen.first, once: true },
        { say: people.nineThen.supper, test: (w, it) => w.on(it.land, 'supper') },
        { say: people.nineThen.return },
        ...people.nineThen.later.map((say) => ({ say })),
      ],
    }),
  ),
]

// ---- Friday, market day

const speakers = (list) => list.map(([who, text]) => ({ [who]: text }))
const old = { era: 'then', works: false }

const street = [
  at(12, 35, bygone({ does: 'sweep', walk: 220, coat: 1 })),
  // Everybody carries something and hands it on. The cheese has been round twice.
  at(34, 35, bygone({ does: 'carry', walk: 90, coat: 3 })),
  at(65, 35, bygone({ does: 'carry', walk: 90, coat: 0, notices: true })),
  at(74, 35, bygone({ walk: 70, coat: 2 })),
  at(
    46,
    35,
    person({ id: 'firstTalker', look: 'gentleman', face: 1, chats: [speakers(talks.tower)], ...old }),
  ),
  at(49, 35, person({ id: 'secondTalker', look: 'hodge', face: -1, ...old })),
  at(54, 35, person({ id: 'merchant', look: 'amble', face: 1, act: 'work', when: '!supper', chats: [speakers(talks.stall)], ...old, works: true })), // prettier-ignore
  at(53, 35, person({ id: 'boy', look: 'potted', face: 1, when: '!supper', ...old })),
  // Two of the five in the stalls.
  at(122, 35, person({ id: 'frontRow', look: 'lady', face: 1, when: '!stage', act: 'sit', seat: 9, chats: [speakers(talks.rehearsal)], ...old })), // prettier-ignore
  at(
    124,
    35,
    person({ id: 'nextSeat', look: 'widow', face: 1, when: '!stage', act: 'sit', seat: 9, ...old }),
  ),
]

const tableTop = (long) => (b, x, y) => {
  const { d } = b
  d('#1b2a2c', x - long / 2, y - 21, long, 5)
  d('#d2dcae', x - long / 2 + 1, y - 20, long - 2, 2)
  for (const u of [-long / 2 + 4, long / 2 - 8]) d('#1b2a2c', x + u, y - 17, 4, 17)
}

const rooms = [
  // A family that sits the right way up, for the last time.
  at(18, 16, company({ id: 'family', seats: [[-26, 0], [-10, 1], [8, 1], [26, 0]], from: 1, over: tableTop(76), dx: 0 })), // prettier-ignore
  // Six in the school. The smallest writes on the desk.
  at(142, 16, company({ id: 'pupils', seats: [[-40, 1], [-24, 1], [-8, 1], [8, 1], [24, 1], [40, 1]], from: 3, over: tableTop(100) })), // prettier-ignore
  at(24, 57, bygone({ walk: 120, coat: 1 })),
  at(29, 60, overheard({ says: murmurs.bath, near: [70, 130] })),
]

const inn = [
  at(131, 75, supperParty({ id: 'party', when: 'supper', dx: 8 })),
  at(133, 75, littleStool({ id: 'stool', party: 'party' })),
  at(134, 73, guestHat({ id: 'paper-hat', dx: 2 })),
  at(
    138,
    75,
    innBoy({
      id: 'inn-boy',
      says: [
        { say: people.boy.hat, test: (w, it) => w.on(it.land, 'hat') },
        { say: people.boy.thirteenth, test: (w, it) => w.on(it.land, 'supper') && sent(w) },
        { say: people.boy.supper, test: (w, it) => w.on(it.land, 'supper') && !sent(w) },
        { say: people.boy.market, test: (w, it) => !w.on(it.land, 'supper') },
      ],
    }),
  ),
]

export const folk = [post, kitchen, street, rooms, inn]
