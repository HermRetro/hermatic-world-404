import { at } from '../../kit/place.js'
import { keepsakeFor, letterFor, person } from '../../kit/parts/folk/person.js'
import { loanOf } from '../../kit/parts/loads/lent.js'
import { ink } from '../../../art/brush.js'
import { channelOf, tune } from '../channels.js'
import { people } from '../texts.js'

// Sol listens to four programmes at once. Everything that is hard in this land can be asked about here.
const { sol: words } = people
const eight = 'overflow samehill thumbnail seam underside still unfinished deadair'.split(' ')

/** Whether a valve burns on a channel that does not show now, and its hole looks empty. */
function gone(w, { land }) {
  const now = channelOf(land.state)
  return land.things.some((one) => one.hole !== undefined && one.channel !== now && loanOf(w, one))
}

const nightcap = ({ d }, x, y) => {
  d(ink, x - 9, y - 9, 19, 10)
  d('#63548a', x - 8, y - 8, 17, 7)
  d('#a285be', x - 8, y - 8, 17, 1)
  d('#ffdc92', x - 8, y - 2, 17, 2)
}

// The knob has a fifth click from now on, and the first time it is Sol who pushes it in.
function click(w, it) {
  w.set(it.land, 'fifth', true, true)
  w.noise('switch', it.x + 10, it.y - 14)
  tune(it.land, w, 5)
}

export const sol = [
  at(
    153,
    15,
    person({
      id: 'sol',
      dx: -12,
      look: 'sol',
      face: -1,
      wears: { nightcap: 'given-nightcap' },
      says: [
        { say: words.valve, carrying: 'valve' },
        { say: words.emptySocket, test: (w, it) => !w.on(it.land, 'carrier') && gone(w, it) },
        { say: words.first, first: true },
        { say: words.flowers, found: 'deadair/flowers', once: true },
        { say: words.sitting, saw: 'sit', once: true },
        { say: words.headphones, first: false, once: true },
        { say: words.bowl[0], when: '!dot', once: true },
        { say: words.bowl[1], when: '!dot', again: 3 },
        { say: words.beforeDot, when: '!dot', again: 5 },
        { say: words.dotHome, when: 'dot', once: true },
        { say: words.carrier, when: 'carrier', once: true },
        { say: words.colour, when: 'knock', once: true },
        { say: words.oldSeat, found: 'page:sol-1', once: true },
        { say: words.wire, found: 'deadair/stay-heard', once: true },
        { say: words.moon, when: 'road/home-deadair', once: true },
        {
          say: words.allHome,
          test: (w, it) => eight.every((id) => w.on(it.land, 'road/home-' + id)),
          once: true,
        },
        { say: words.quarter, when: '!knock' },
        { say: words.dotLamp, when: 'dot' },
        { say: words.afterLetter, found: 'sent:sol' },
        { say: words.return, first: false },
        { say: words.dawn, hour: [5, 6] },
        { say: words.midnight, hour: [0, 1] },
        { say: words.stars, hour: [20, 5] },
        ...words.later,
      ],
    }),
  ),
  at(156, 15, letterFor({ who: 'sol', up: 30, says: words.letter, reward: 'page:sol-2' })),
  at(
    155,
    15,
    keepsakeFor({
      who: 'sol',
      item: 'nightcap',
      shows: nightcap,
      says: { say: [words.nightcap, words.fifth] },
      then: (w, it) => void (it.clicks = 2.6),
    }),
  ),
  // Sol is quiet for a while before the click.
  at(153, 15, {
    kind: {
      step(it, w, dt) {
        const one = it.land.things.find((other) => other.name === 'sol')
        if (!(one?.clicks > 0)) return
        one.clicks -= dt
        if (one.clicks <= 0) click(w, one)
      },
    },
    w: 0,
    h: 0,
  }),
]
