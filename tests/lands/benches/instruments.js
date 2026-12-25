import { look as burrows } from '../../../src/lands/burrows/look.js'
import { backing } from '../../../src/lands/kit/paint/matter.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { stone } from '../../../src/lands/kit/parts/loads/stone.js'
import { jar } from '../../../src/lands/kit/parts/loads/jar.js'
import { lantern } from '../../../src/lands/kit/parts/loads/lantern.js'
import { gate } from '../../../src/lands/kit/parts/gates/gate.js'
import { cord } from '../../../src/lands/kit/parts/switches/cord.js'
import { lift } from '../../../src/lands/kit/parts/movers/lift.js'
import { lamp } from '../../../src/lands/kit/parts/lamps/lamp.js'
import { glow } from '../../../src/lands/kit/parts/lamps/glow.js'
import { socket } from '../../../src/lands/kit/parts/sockets/socket.js'
import { keyhole, rings, lensRing, outline } from '../../../src/lands/kit/parts/instruments/index.js'

const look = {
  ...burrows,
  backs: {
    works: backing({ tones: ['#1d1730', '#271d38', '#312340', '#3c2a47'] }),
    paper: backing({ tones: ['#0e1530', '#14234a', '#182b58', '#1b3566'] }),
  },
}

// A long room with a floor of stone. `marks` puts letters and walls where they belong.
function hall(cols, floor, marks) {
  const rows = Array.from({ length: 20 }, (_, r) =>
    Array.from({ length: cols }, (_, c) => (r < 1 || r >= floor || !c || c === cols - 1 ? '=' : '.')),
  )
  for (const [text, c, r, tall = 1] of marks)
    for (let j = 0; j < tall; j++) for (let i = 0; i < text.length; i++) rows[r + j][c + i] = text[i]
  return rows.map((row) => row.join('')).join('\n')
}

// A tin man who walks for as long as he is wound up, with the hole in his back.
const tinman = {
  start: (it) => (it.dir = 1),
  step(it, w, dt) {
    if (w.on(it.land, 'tin')) it.x += 40 * dt
  },
  paint(it, b) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    b.d('#11172f', x - 8, y - 30, 16, 30)
    b.d('#656985', x - 7, y - 29, 14, 28)
    b.d('#efc49a', x - 7, y - 29, 13, 1)
    b.d('#11172f', x - 7, y - 21, 14, 1)
  },
}

// A bowl that stays lit once a beam has rested on it.
const bowl = {
  start: (it) => (it.lit = 0),
  hear(it, w, { name }) {
    if (name === 'beam') it.lit++
  },
  paint(it, b) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    b.d('#11172f', x - 7, y - 8, 14, 8)
    b.d(it.lit ? '#ffcc87' : '#555073', x - 6, y - 7, 12, 4)
    b.d('#6d3945', x - 5, y - 3, 10, 2)
  },
}

// A rowing boat, only there once its outline has had ink.
const boat = {
  paint(it, b) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    b.d('#11172f', x - 24, y - 13, 48, 5)
    b.d('#11172f', x - 20, y - 8, 40, 8)
    b.d('#9f514b', x - 23, y - 12, 46, 3)
    b.d('#6d3945', x - 19, y - 9, 38, 7)
    b.d('#ffcc87', x - 23, y - 12, 44, 1)
  },
}

const box = (left, top, right, bottom) => [
  [left, bottom],
  [left, top],
  [right, top],
  [right, bottom],
  [left, bottom],
]
const boards = (left, right, top, foot) => ({
  paint(it, b) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    b.d('#11172f', x + left, y + top, right - left, foot - top)
    b.d('#6d3945', x + left + 1, y + top + 1, right - left - 2, foot - top - 2)
    b.d('#c57351', x + left + 1, y + top + 1, right - left - 2, 5)
    b.d('#ffcc87', x + left + 1, y + top + 1, right - left - 2, 1)
  },
})

/** Every part that answers an instrument, one floor for each two: key and fork, lens, ink. */
export default {
  id: 'instruments',
  at: [20000, 10004],
  look,
  fresh: {},
  rooms: [
    {
      at: [0, 0],
      name: 'Three Turns',
      back: 'works',
      map: hall(40, 16, [
        ['=', 13, 1, 12],
        ['a', 5, 15],
        ['g', 13, 15],
        ['b', 18, 15],
        ['c', 9, 15],
        ['l', 22, 15],
        ['k', 24, 15],
        ['t', 29, 15],
        ['m', 30, 15],
      ]),
      things: {
        a: keyhole({ id: 'gatekey', sets: 'gate', seconds: 6 }),
        g: gate({ id: 'gate', when: 'gate' }),
        b: keyhole({ id: 'forgood', sets: 'forgood', keep: true }),
        c: crate({ id: 'crate' }),
        l: lift({ id: 'lift', path: [[0, -5]], when: 'up' }),
        k: keyhole({ id: 'onlift', sets: 'up', seconds: 5, on: 'lift', at: [0, -22] }),
        t: { id: 'tinman', kind: tinman, w: 16, h: 30 },
        m: keyhole({
          id: 'inback',
          sets: 'tin',
          seconds: 4,
          on: 'tinman',
          at: (host) => [-2 * host.dir, -8],
        }),
      },
    },
    {
      at: [1, 0],
      name: 'What Hums',
      back: 'works',
      map: hall(40, 16, [
        ['a', 5, 15],
        ['b', 11, 15],
        ['c', 19, 11],
        ['d', 24, 15],
        ['e', 28, 8],
        ['f', 35, 14],
        ['g', 14, 15],
      ]),
      things: {
        a: rings({ id: 'jar', sets: 'jar' }),
        b: rings({ id: 'bell', sets: 'bell', ends: 'slides', wide: 26, tall: 48 }),
        c: rings({ id: 'pane', sets: 'pane', of: 'pane', by: 'heart', free: true }),
        d: [
          glow({ look: 'crystal', when: 'crystal', mood: undefined }),
          rings({ id: 'crystal', sets: 'crystal', of: 'crystal' }),
        ],
        e: rings({ id: 'wire', sets: 'wire', of: 'wire', to: [6, -4], seconds: 4 }),
        f: rings({ id: 'wall', sets: 'wall', of: 'wall' }),
        g: socket({ id: 'gong', look: 'bell' }),
      },
    },
    {
      at: [0, 1],
      name: 'The Long Dark Hall',
      back: 'works',
      dark: 0.85,
      map: hall(80, 16, [
        ['a', 8, 15],
        ['c', 6, 1],
        ['n', 4, 15],
        ['l', 6, 15],
        ['e', 30, 15],
        ['=', 32, 1, 11],
        ['t', 36, 15],
        ['A', 60, 6],
        ['B', 62, 9],
        ['C', 62, 12],
        ['s', 45, 15],
        ['==', 59, 7],
        ['==', 61, 10],
        ['==', 61, 13],
      ]),
      things: {
        c: cord({ id: 'cord', sets: 'lamp', long: 9 }),
        l: lamp({ id: 'lamp', look: 'storm', when: 'lamp' }),
        n: lantern({ id: 'lantern', lit: false }),
        a: lensRing({ id: 'plain', sets: 'plain', aim: 'right', wide: 32, long: 60 }),
        e: { id: 'eye', kind: bowl, w: 14, h: 40 },
        t: lensRing({
          id: 'turning',
          light: 'sky',
          when: '!noon',
          turns: [{ aim: [24, -7.8], sets: 'high' }, [26.5, -4.5], { aim: [26.5, -1.5], sets: 'low' }],
          keep: true,
        }),
        A: { id: 'one', kind: bowl, w: 14, h: 8 },
        B: { id: 'two', kind: bowl, w: 14, h: 8 },
        C: { id: 'three', kind: bowl, w: 14, h: 8 },
        s: stone({ id: 'stone' }),
      },
    },
    {
      at: [0, 2],
      name: 'The Drawing Board',
      back: 'paper',
      map: hall(80, 17, [
        ['a', 8, 16],
        ['b', 18, 16],
        ['p', 21, 16],
        ['c', 28, 16],
        ['d', 32, 16],
        ['e', 42, 16],
        ['h', 60, 16],
        ['q', 24, 16],
      ]),
      things: {
        a: outline({
          id: 'bench',
          sets: 'bench',
          lines: [box(-24, -40, 24, 0)],
          ring: [24, -18],
          solid: [[-24, 24, -40]],
          becomes: boards(-24, 24, -40, 0),
        }),
        b: outline({
          id: 'shelf',
          lines: [
            [
              [8, 0],
              [24, 0],
              [24, -60],
              [-24, -60],
              [-24, 0],
              [-8, 0],
            ],
          ],
          ring: [-24, -20],
          gaps: [{ at: [0, 0] }],
          solid: [[-24, 24, -60]],
          back: true,
        }),
        p: jar({ id: 'pot' }),
        q: crate({ id: 'crate2' }),
        c: outline({
          id: 'cupboard',
          sets: 'cupboard',
          lines: [box(-24, -48, 24, 0)],
          ring: [-24, -20],
          joins: [{ to: 'lid', open: 'rubbed' }],
          back: true,
        }),
        d: outline({ id: 'lid', sets: 'lid', lines: [box(-24, -30, 24, 0)] }),
        e: [
          outline({
            id: 'boatline',
            sets: 'boat',
            becomes: 'boat',
            ring: [0, -13],
            lines: [
              [
                [-24, -13],
                [24, -13],
                [18, -1],
                [-18, -1],
                [-24, -13],
              ],
            ],
          }),
          { id: 'boat', kind: boat, w: 48, h: 14 },
        ],
        h: outline({
          id: 'tower',
          sets: 'tower',
          ring: [-80, -30],
          lines: [
            box(-80, -240, 80, 0),
            ...[-48, -96, -144, -192].map((y) => [
              [-80, y],
              [80, y],
            ]),
          ],
          solid: [-48, -96, -144, -192, -240].map((y) => [-80, 80, y]),
        }),
      },
    },
  ],
}
