import { at } from '../kit/place.js'
import { lanternFar } from '../kit/behind/index.js'
import { chair } from '../kit/parts/loads/chair.js'
import { girlThen } from '../kit/parts/finds/girl.js'
import { note } from '../kit/parts/notes/note.js'
import { odd } from '../kit/parts/finds/odd.js'
import { odds } from '../odds.js'
import { page } from '../kit/parts/finds/page.js'
import { square } from '../kit/parts/squares/square.js'
import { arrivals } from './parts/arrivals.js'
import { frames } from './parts/frames.js'
import { frontDoor } from './parts/frontdoor.js'
import { moonFrame } from './parts/moonframe.js'
import { quietPlace } from './parts/quiet.js'
import { snailFrame } from './parts/snail.js'
import { teacup } from './parts/teacup.js'
import { ticket } from './parts/queue.js'
import drawings from './drawings.js'
import { papers, prints } from './texts.js'

const [left, top] = [-2640, 2564]
const col = (n) => left + n * 16
const row = (n) => top + n * 16

/** The lantern far to the left, seen from the fire. When she sits it goes up and shows where the cabinet is. */
export const lantern = lanternFar({
  on: 'range',
  id: 'lantern:overflow',
  from: { x: -1240, y: 3396 },
  hint: { x: -2328, y: 3140 },
  air: { back: '#6b5f91', body: '#4a4a7c', shade: '#2a2650', rim: '#a08cae', mist: '#87729c' },
})

// What there is to find, where AGREED.md says it lies. The squares 3 and 5 belong to their puzzles.
const squares = [
  square({ art: 'overflow-1', x: -1064, y: 3428 }),
  square({ art: 'overflow-2', x: -920, y: 3556 }),
  square({ art: 'overflow-4', x: -1400, y: 3476 }),
  square({ art: 'overflow-6', x: -312, y: 3044 }),
]

const paper = [
  at(107, 55, page({ id: 'page:cal-7' })),
  at(107, 74, page({ id: 'page:kit-7', dx: 4 })),
  at(118, 12, page({ id: 'page:visitors-5', sets: 'b' })),
]

// What comes after her. The cup, the chair and the door stay, to be carried about and to be opened.
const after = [
  at(
    99,
    52,
    arrivals({
      id: 'arrivals',
      cup: 'fallen-cup',
      chair: 'fallen-chair',
      door: 'front-door',
      feet: {
        cup: [101, 54],
        chair: [83, 51],
        door: [96, 55],
        ampersand: [108, 55],
        saucer: [100, 54, 4],
      },
    }),
  ),
  at(101, 53, { ...teacup(), id: 'fallen-cup' }),
  at(83, 50, { ...chair(), id: 'fallen-chair' }),
  at(96, 54, frontDoor({ id: 'front-door' })),
  at(108, 54, odd({ ...odds.overflow, when: 'landed' })),
]

// Places that count because she has been there.
const secrets = [
  at(88, 16, quietPlace({ id: 'a', w: 70 })),
  ...frames({ id: 'six', x: col(128) + 8, y: row(14), each: 42, texts: prints.firstSix }),
  at(
    27,
    35,
    snailFrame({
      id: 'snail',
      dx: 0,
      stamp: [16, -56],
      shutter: [-24, -40],
      rug: [col(30) + 8, 36],
    }),
  ),
  at(207, 40, moonFrame({ id: 'moon-frame', waits: 'road/home-deadair', dx: -2, dy: -34 })),
  at(
    206,
    40,
    note({
      id: 'moon',
      leaves: { ...papers.moon, ...drawings.moon },
      sets: 'moon',
      when: 'road/home-deadair',
    }),
  ),
]

// Last in the queue at the great counter, on the old page.
const girl = [
  at(79, 66, girlThen({ id: 'girl:overflow', does: 'look', face: -1, says: undefined })),
  at(79, 66, ticket(prints.girlTicket, { dx: 1, dy: -30 })),
]

export const finds = [squares, paper, after, secrets, girl]
