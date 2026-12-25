import { colAt, lineAt } from './parts/line.js'
import { etta } from './parts/etta.js'
import { floorOf } from './parts/sides.js'
import { people } from './texts.js'

// Who is in the Seam: one person, and she is on both sides of it. What she has to say about what the girl does is
// a list of occasions. She murmurs it when it happens before her eyes, and says it aloud when she is asked.
const thing = (it, name) => it.land.things.find((one) => one.name === name || one.id === name)
const holds = (w, test) => !!w.carried && test(w.carried)
const letters = (w) =>
  [...w.found].some((name) => name.startsWith('letter:') && !w.found.has('sent:' + name.slice(7)))
const lineRests = (it, col) => it.land.kept.at === col && it.land.state.line === lineAt(it.land, col)
const onDesk = (it, name) => (it.land.state.forms?.has?.title ?? it.land.state.forms?.has?.name) === name

// A book that has got away: a fish now, and no longer to be seen.
const books = ['balloons', 'potatoes', 'moths', 'hermits']
const swamOff = (w, it) =>
  books.some((name) => {
    const one = thing(it, name)
    return one?.fish && !one.away && Math.abs(one.x - w.hero.x) > 330 && colAt(it.land, one.x) > 40
  })

// The stool that has met the chest, and thinks about it.
const dented = (w, it) => {
  const one = thing(it, 'stool')
  const col = one ? colAt(it.land, one.x) : 0
  return !!one?.fish && one.wait > w.time && one.dir > 0 && col > 105 && col < 113
}

// What is rarer comes first.
const occasions = [
  ['catfish', (w, it) => !!it.land.state.catfish],
  ['catDry', (w, it) => !!it.land.state.catBack],
  ['doorbell', (w, it) => (it.land.state.bell ?? 0) > 0],
  ['allWet', (w, it) => lineRests(it, 40)],
  ['allDry', (w, it) => lineRests(it, 196)],
  ['volumeTwo', (w, it) => w.on(it.land, 'whale-two')],
  ['wetOwl', (w) => w.found.has('seam/wet-owl')],
  ['volume', (w) => holds(w, (load) => load.volume !== undefined)],
  ['ticket', (w, it) => w.on(it.land, 'ticket')],
  ['pane', (w, it) => !!thing(it, 'pane')?.open || w.found.has('mines/heart')],
  ['arch', (w) => w.found.has('road/home-seam')],
  ['whale', (w, it) => w.on(it.land, 'whale')],
  ['castle', (w) => holds(w, (load) => load.title === 'whales')],
  ['ashRoom', (w, it) => w.on(it.land, 'hearth')],
  ['exhibit', (w) => w.found.has('seam/projector')],
  ['hem', (w, it) => it.land.kept.pan === 'potatoes' && it.land.kept.hem >= 55],
  ['potatoes', (w) => w.found.has('seam/fire-door') && holds(w, (load) => load.title === 'potatoes')],
  ['firedoor', (w) => w.found.has('seam/fire-door')],
  ['cage', (w, it) => w.on(it.land, 'cage')],
  ['chest', dented],
  ['card', (w, it) => w.on(it.land, 'card')],
  ['pin', (w, it) => ['pin1', 'pin2', 'pin3'].some((name) => w.on(it.land, name))],
  ['paperweight', (w, it) => w.on(it.land, 'castle')],
  ['forms', (w, it) => it.land.state.sunk?.title === 'weight'],
  ['stool', (w, it) => onDesk(it, 'stool')],
  ['candle', (w, it) => onDesk(it, 'candlestick')],
  [
    'candlestick',
    (w, it) => holds(w, (load) => load.name === 'candlestick') && w.hero.x > lineAt(it.land, 118),
  ],
  ['thread', (w) => w.hero.hold?.kind === 'pull'],
  ['fish', swamOff],
]

// Where the two halves of the reading corner meet.
const betweenShelves = ({ land }) => Math.abs(colAt(land, land.state.line) - 66) <= 2.5

const again = (w, it) => w.visits(it.land.id) > 1
const wet = (w, it) => it.x > it.land.state.line
const atDesk = (w, it) =>
  Math.abs(w.hero.x - lineAt(it.land, 53)) < 180 && Math.abs(w.hero.y - floorOf(38)) < 80

/** One more date on the library card, on every visit after the first. */
function stampCard(w, it) {
  it.land.kept.stamps = (it.land.kept.stamps ?? 0) + 1
  w.noise('stamp', it.x, it.y - 12)
  w.puff({
    x: w.hero.x,
    y: w.hero.y - 26,
    vy: -20,
    spread: 20,
    count: 6,
    colors: ['#9f514b', '#d6a066'],
  })
}

export const folk = [
  etta({
    x: 0,
    y: 0,
    occasions,
    discreet: (w, it) => w.gear.has('handheld') && !w.found.has('girl:seam') && betweenShelves(it),
    says: [
      { line: 'first', first: true, hail: true },
      { line: 'again', test: (w, it) => again(w, it) && w.found.has('etta/met'), hail: true },
      { line: 'withLetter', test: letters, once: true },
      {
        line: 'stamp',
        test: (w, it) => again(w, it) && w.on(it.land, 'card'),
        once: true,
        then: stampCard,
      },
      ...occasions.map(([line, test]) => ({ line, test, once: true })),
      { line: 'desk', test: (w, it) => atDesk(w, it) && !w.on(it.land, 'castle'), once: true },
      { line: 'first', first: true },
      { line: 'morning', hour: [5, 11] },
      { line: 'evening', hour: [18, 23] },
      { line: 'dry', test: (w, it) => !wet(w, it) },
      { line: 'wet', test: wet },
      { line: 'sewing' },
      ...people.etta.later.map((say) => ({ say, again: 3 })),
    ],
    mutters: [
      { line: 'sewing' },
      { line: 'dry', test: (w, it) => !wet(w, it) },
      { line: 'wet', test: wet },
    ],
  }),
]
