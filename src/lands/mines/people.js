import { at } from '../kit/place.js'
import { letterFor, person } from '../kit/parts/people.js'
import { daysOf } from './parts/board.js'
import { murmurs, people as texts } from './texts.js'

const { una } = texts
const days = (w, it) => daysOf(it, w)
const tagged = 'lamp-beetle'

// Una keeps the lamps. For a minute and a half she sits at her desk, then she walks along the bench of the
// great ones with moving lips and sits down again.
const round = {
  clock: (w) => w.time,
  second: 1,
  every: 120,
  pace: 30,
  stops: [
    { at: 12, to: [0, 0], act: 'work', face: -1, name: 'desk' },
    { at: 84, to: [14, 0], act: 'point', up: 0.6, face: -1, name: 'lamps' },
    { at: 100, to: [4, 0], act: 'point', up: 0.6, face: 1, name: 'lamps' },
  ],
}

export const people = [
  at(
    53,
    13,
    person({
      id: 'una',
      look: 'una',
      face: -1,
      route: round,
      says: [
        // Kept in this place: what has been handed over is known by its number in the list.
        { has: tagged, found: '!item:fork', say: una.beetle, gives: 'item:fork' },
        { first: true, say: una.first },
        { found: '!item:fork', say: una.again },
        { found: '!item:fork', stop: 'lamps', say: una.hooks },
        { found: 'item:fork', say: una.fork },
        { when: 'heart', say: una.heart },
        { when: '!canon', say: una.aunt },
        { when: 'sat', say: una.toma },
        { hour: [22, 5], say: una.night },
        { hour: [5, 8], say: una.dawn },
        { weather: 'rain', say: una.rain },
        { carrying: 'singing-stone', say: una.singingStone },
        // New ones only ever come after the others.
        { carrying: 'hand-bell', say: una.bell, sets: 'belled', keep: false },
        { when: 'belled', test: (w) => !w.carried, say: una.bellDown },
        { carrying: 'cushion', say: una.cushion },
        { when: 'bumped', say: una.bump },
        { test: (w, it) => days(w, it) >= 11, say: una.eleven },
        { when: 'home:mines-2', say: una.sun },
        { when: 'fifth', say: una.fifthCup },
        { found: 'sent:una', say: una.letterAgain, once: true },
        { found: 'sent:una', again: 3, say: una.afterLetter },
        ...una.later.map((say, n) => ({ again: 4 + n, say })),
      ],
      mutters: [
        { found: '!item:fork', say: murmurs.counting },
        { found: 'item:fork', say: murmurs.desk },
      ],
      wants: { [tagged]: { say: una.beetle, gives: 'item:fork' } },
    }),
  ),
  // She writes down what it is about and takes a tag from the drawer, see hook-42 in secrets.js.
  at(49, 9, letterFor({ who: 'una', stays: 'none', says: una.letter, open: false, dy: 8, dx: -2 })),
]
