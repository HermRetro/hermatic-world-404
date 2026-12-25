import { lanternFar } from '../kit/behind/index.js'
import { birds } from './behind/birds.js'
import { colours, coloured, ready } from './behind/country.js'
import { dividers } from './behind/dividers.js'
import { hand } from './behind/hand.js'
import { hill } from './behind/hills.js'
import { lamp } from './behind/lamp.js'
import { page } from './behind/page.js'
import { pen } from './behind/pen.js'
import { loose, tracing } from './behind/tracing.js'
import { country, dusk, pages, pines, ridge } from './look/far.js'
import { ideas } from './look/ideas.js'
import { col, row } from './look/place.js'

// What lies behind the land, what goes on there and what passes in front of it. Everybody who does something of their
// own stands in a file of `behind/`.
const high = [
  [0, 0],
  [1, 0],
  [2, 0],
  [3, 0],
  [4, 0],
  [5, 0],
  [0, 1],
  [1, 1],
  [2, 1],
  [3, 1],
  [4, 1],
  [5, 1],
]
const low = [
  [0, 2],
  [1, 2],
  [2, 2],
  [3, 2],
  [4, 2],
]
// Where her feet are above, and in the rooms below.
const [upper, under] = [-604, -316]

const air = dusk({
  tones: [
    '#0e1530',
    '#111b3d',
    '#14234a',
    '#1b3059',
    '#23406f',
    '#2d5283',
    '#3a6696',
    '#4d7da8',
    '#6793b8',
  ],
})
const hills = country({ tones: ['#1d3a68', '#1a3260', '#3f6fa6', '#8db8e0'] })
const hanging = pages({ tones: ['#1b3b70', '#152c58', '#4f86bd', '#6fa4d8'] })
const stuck = pines({ tones: ['#121d42', '#1c2e5c', '#35588c', '#28406f'] })

// Sheets and pencils stand before the hills. Before those get their colours the sheets are pulled up on their strings
// and the pencils go down behind the hills, so that nothing blank is in the way. With reduced motion they are gone.
const away = (w) => {
  const u = Math.min(1, coloured(w.lands.get('unfinished')) / ready)
  return u * u * (3 - 2 * u)
}
const goes = (far) => (w) => (w.reduced ? 0 : far * away(w))
const shows = (w) => Number(away(w) < (w.reduced ? 0.01 : 1))
const set = (name, y, rooms) => [
  { name: 'lamp' + name, depth: 0.95, y, rooms, art: air },
  { name: 'country' + name, depth: 0.8, y: y - 74, rooms, art: hills },
  { name: 'sheets' + name, depth: 0.6, y: y - 30, rooms, art: hanging, sways: goes(-560), shows },
  { name: 'near' + name, depth: 0.35, y: y - 4, rooms, art: stuck, sways: goes(420), shows },
]
// The ridge that is only seen through the hole over the cliff, from the step below it.
const step = { x: col(60) + 8, y: row(31) }
const crest = { name: 'crest', depth: 0.6, y: step.y - 278, rooms: 'First Things', art: ridge() }

const open = ['The Curl', 'The Margin', 'The Nest', 'The Ruler', 'The Last Line']
const at = (c, r) => ({ x: col(c), y: row(r) })

export const behind = {
  layers: [...set('', upper, high), crest, ...set('-low', under, low)],
  actors: [
    lamp('lamp'),
    lamp('lamp-low'),

    hill({ on: 'country', x: col(48) }),
    colours({ on: 'country', x: col(222) + 8 }),
    hand({ on: 'sheets', ...at(208, 29), rooms: ['The Last Line'] }),

    page({ on: 'sheets', ...at(151, 8) }),
    page({ on: 'sheets-low', ...at(15, 48) }),
    birds({ on: 'near', ...at(111, 4), hint: at(111, 16) }),
    dividers({ on: 'sheets-low', rooms: ['The Curl'] }),
    dividers({ on: 'sheets', rooms: ['The Margin', 'The Ruler', [5, 0]], way: -1 }),

    pen({ on: 'sheets', ...at(12, 6), ideas: [ideas.ship, ideas.horse], way: -1 }),
    pen({ on: 'sheets', ...at(60, 4), ideas: [ideas.balloon, ideas.bird], scale: 1.6 }),
    pen({ on: 'sheets', ...at(216, 30), ideas: [ideas.whale, ideas.horse, ideas.ship], scale: 2.4 }),

    lanternFar({
      on: 'crest',
      id: 'lantern:unfinished',
      mark: 'lantern:unfinished',
      from: step,
      x: step.x - 268,
      hint: { x: col(54), y: row(35) },
    }),
  ],
  front: [tracing({ rooms: ['The Hall', 'The Set Square', 'The Curl'] }), loose({ rooms: open })],
}
