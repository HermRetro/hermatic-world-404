import { cream, peach } from '../../../art/brush.js'
import { shawl } from '../../kit/parts/folk/counter.js'
import { fen } from '../../kit/parts/folk/fen.js'
import { arm, hairs, head, pattern, skins } from '../../kit/parts/folk/figure.js'
import { mott } from '../../kit/parts/folk/clockmaker.js'
import { sol } from '../../kit/parts/folk/sol.js'
import { toma } from '../../kit/parts/folk/toma.js'
import { una } from '../../kit/parts/folk/una.js'
import { night } from './house.js'
import { person, under } from './people.js'

// Two long benches on the shore, and the top step, which is one as well.
const R = Math.round
const seat = 195
const floor = 205

function bench({ d }, x, w) {
  for (const u of [x + 7, x + w - 13]) {
    d(night, u - 1, seat + 2, 8, floor - seat)
    d('#7b4350', u, seat + 2, 6, floor - seat - 1)
    d('#b5604a', u, seat + 2, 1, floor - seat - 1)
  }
  d('#3a2744', x - 2, floor + 1, w + 6, 2)
  d(night, x - 1, seat - 1, w + 2, 6)
  d('#a5524f', x, seat, w, 4)
  d('#ef9a62', x, seat, w, 1)
  for (let u = 19; u < w; u += 37) d('#7b4350', x + u, seat + 2, 11, 1)
}
export const benches = (p) => {
  bench(p, 28, 140)
  bench(p, 205, 134)
}

function loaf({ d }) {
  const [x, long] = [69, 55]
  for (let u = 0; u < long; u++) {
    const end = Math.min(u, long - 1 - u)
    const tall = Math.min(12, 5 + R(Math.sqrt(end) * 2.6))
    d(night, x + u, seat - tall - 1, 1, tall + 1)
    d('#b9694f', x + u, seat - tall, 1, tall)
    d('#e09a5c', x + u, seat - tall, 1, tall - 4)
    if (end > 2) d('#ffd08a', x + u, seat - tall, 1, 2)
  }
  for (let u = 9; u < long - 6; u += 8)
    for (let v = 0; v < 6; v++) d(v ? '#ffe7b8' : cream, x + u + R(v * 0.6), seat - 11 + v, 2, 1)
  // Already cut, as far as the middle.
  d(night, 95, seat - 14, 2, 14)
  d('#fff1cf', 97, seat - 11, 2, 10)
}

function crumbs({ d }, list) {
  for (const [x, y] of list) d('#ffe7b8', x, y, (x + y) % 3 ? 1 : 2, 1)
}

export function firstBench(p) {
  const cuts = (n, at) => ({
    near: [7, 5, 17, 5],
    far: [0, 9, 12, 12],
    gaze: -1,
    front(b) {
      const [x, y] = at(17, 5)
      b.d(night, x + 1, y - 2, 6, 4)
      b.d('#98544e', x + 2, y - 1, 4, 2)
      b.d(night, x + 6, y - 3, 23, 6)
      b.d('#cfd9e0', x + 7, y - 2, 20, 4)
      b.d(cream, x + 7, y - 2, 21, 1)
    },
  })
  const takes = (n, at) => ({ near: [6, 7, 13, 9], far: [-2, 9, 9, 13], gaze: 0 })
  person(p, fen, { x: 145, y: floor, way: -1, rim: -1 }, { seat: 10, job: takes })
  loaf(p)
  person(p, toma, { x: 48, y: floor, rim: 1 }, { seat: 10, job: cuts })
  // It rains bread, and the brim is wide.
  crumbs(p, [
    [134, 170],
    [138, 168],
    [143, 167],
    [146, 166],
    [151, 168],
    [155, 169],
    [131, 171],
    [140, 164],
    [148, 163],
    [126, 178],
    [122, 186],
    [137, 167],
    [141, 166],
    [149, 165],
    [152, 167],
    [144, 162],
    [145, 165],
    [102, 203],
    [109, 206],
    [88, 204],
    [116, 202],
    [94, 207],
  ])
  // A sparrow has seen to the ones that got away.
  crumbling(under(p, { x: 104, y: 201 }))
}
const crumbling = pattern(0, 0, [
  '..KKK......',
  '.KLLoK.....',
  'YKLKoKKKK..',
  '.KooLLLBBKK',
  '..KsoLLBBBK',
  '..KssooBKK.',
  '...KKKKK...',
  '....r.r....',
])

const palm = pattern(
  0,
  0,
  [
    '...KK.K..',
    '.KKFKFKK.',
    '.KFKFKFFK',
    '.KFKFKFFK',
    'KKFKFKFFK',
    'FKFFFFFfK',
    'FFFFFFFfK',
    'KFFFFFffK',
    '.KKfffKK.',
    '...KKK...',
  ],
  skins.tan,
)

/** Una has got as far as her second hand. */
function counts(p) {
  const [x, y] = [221, floor]
  const { sleeve } = una.parts
  const pose = { act: 'idle', n: 0, gaze: 1, mouth: 0 }
  const paint = (b) => {
    shawl(b)
    una.parts.face(b, pose)
    arm(b, [3, -17], [9, -11], [16, -14], sleeve, skins.tan)
    // The open hand, and one finger after the other.
    palm(b, 11, -27)
    arm(b, [-5, -16], [0, -9], [8, -11], sleeve, skins.tan)
    // Her other boot, and the lamp between the two.
    b.d(night, 17, -11, 7, 11)
    b.d('#4a9392', 18, -11, 5, 7)
    b.d('#98544e', 18, -3, 6, 2)
  }
  paint(under(p, { x: x + 1, y, tone: () => '#c9735c' }))
  paint(under(p, { x, y: y - 1, tone: () => '#c9735c' }))
  paint(under(p, { x, y }))
  const { d, disk } = p
  const u = x + 11
  for (const [v, half] of [
    [1, 15],
    [3, 11],
  ])
    d('#d9827a', u - half, y + v, 2 * half, 1)
  d(night, u - 5, y - 12, 10, 14)
  d('#efa855', u - 4, y - 11, 8, 2)
  d('#ffc870', u - 4, y - 8, 8, 7)
  disk(cream, u - 1, y - 5, 2, 3)
  d('#98544e', u - 4, y - 1, 8, 2)
  d(night, u - 2, y - 14, 4, 2)
}

const monocle = head({
  skin: skins.pale,
  hair: hairs.silver,
  top: -29,
  x: 3,
  hat(b) {
    // A dent all round where the hat was.
    b.d('#c9a08a', -7, 3, 5, 1)
    b.d('#c5b6b1', 1, 7, 7, 1)
    b.d(night, 1, 8, 7, 3)
    b.d('#c5b6b1', 2, 8, 5, 1)
    b.d(cream, 2, 9, 4, 1)
    b.disk(night, 6, 5, 3)
    b.disk('#efa855', 6, 5, 2)
    b.disk('#99e3ca', 6, 5, 1)
    b.d(cream, 5, 4)
  },
})

function bowler(b, x, y, [body, dark, lit]) {
  b.d(night, x - 8, y - 3, 17, 3)
  b.d(body, x - 7, y - 2, 15, 1)
  b.d(night, x - 5, y - 8, 11, 6)
  b.d(night, x - 3, y - 9, 7, 1)
  b.d(body, x - 4, y - 7, 9, 4)
  b.d(body, x - 2, y - 8, 5, 1)
  b.d(lit, x - 3, y - 7, 3, 1)
  b.d(dark, x - 4, y - 4, 9, 1)
}

function winds(p) {
  const look = { parts: { ...mott.parts, face: monocle, behind: null } }
  const job = (n, at) => ({
    near: [-3, 8, -11, 6],
    far: [-9, 3, -12, -3],
    gaze: 0,
    prop(b) {
      // His own and Min's, far enough out on the knee that he can see over them.
      const [x, y] = at(14, 6)
      b.d(night, x - 11, y, 17, 5)
      b.d('#603449', x - 11, y, 16, 4)
      b.d('#98544e', x - 11, y, 16, 2)
      bowler(b, x, y, ['#a5583f', '#6b3440', '#e08a5c'])
      bowler(b, x + 2, y - 7, ['#3f3a63', '#22243f', '#857d96'])
    },
    front(b) {
      // One hand holds the watch, and the other has its crown between two fingers.
      const [x, y] = at(-14, 4)
      b.disk(night, x, y, 6)
      b.disk('#efa855', x, y, 5)
      b.disk(cream, x, y, 4)
      b.d(night, x, y - 3, 1, 4)
      b.d(night, x, y, 3, 1)
      b.d(night, x - 2, y - 9, 5, 4)
      b.d('#ffd08a', x - 1, y - 8, 3, 2)
      b.d(night, x + 1, y - 12, 5, 6)
      b.d(skins.pale.f, x + 2, y - 11, 3, 4)
      b.d(night, x + 4, y + 2, 5, 5)
      b.d(skins.pale.f, x + 5, y + 3, 3, 3)
    },
  })
  person(p, look, { x: 330, y: floor, way: -1, rim: -1 }, { seat: 10, job })
}

/** Half on Una's side and half on Mott's, where somebody will want to sit in a minute. */
function cat({ d, disk, line }) {
  const fur = '#40364f'
  disk(night, 285, seat - 5, 11, 6)
  d(night, 276, seat - 3, 24, 3)
  disk(fur, 285, seat - 5, 10, 5)
  d('#f39a5e', 279, seat - 10, 11, 1)
  disk(night, 296, seat - 8, 6, 5)
  disk(fur, 296, seat - 8, 5, 4)
  for (const x of [291, 298]) {
    d(night, x - 1, seat - 14, 4, 4)
    d(fur, x, seat - 13, 2, 3)
  }
  // It sleeps with one eye.
  d(peach, 293, seat - 9, 2, 1)
  d('#d8f07a', 297, seat - 10, 2, 2)
  d('#f39b9b', 295, seat - 7, 2, 1)
  line(night, 276, seat - 2, 271, seat + 7, 3)
  line(fur, 276, seat - 2, 271, seat + 7, 1)
}

export function secondBench(p) {
  counts(p)
  cat(p)
  winds(p)
}

/** On the top step, with one ear for the evening and one for him. */
export function listeners(p) {
  const lifts = (n, at) => ({
    near: [5, 7, 7, 9],
    far: [-13, -1, -13, -9],
    gaze: 0,
    front(b) {
      // Under the cup there is an ear after all.
      b.d(night, -7, -29, 6, 8)
      b.d(skins.tan.f, -6, -28, 4, 6)
      b.d(skins.tan.F, -5, -27, 2, 4)
      b.line('#4a9392', -9, -33, -12, -28, 2)
      b.d(night, -14, -28, 6, 8)
      b.d('#4a9392', -13, -27, 4, 6)
      b.d('#99e3ca', -13, -27, 2, 6)
      b.d(skins.tan.F, -10, -22, 3, 3)
    },
  })
  person(p, sol, { x: 326, y: 145, rim: -1 }, { seat: 9, job: lifts })
  dog(p)
}

const fur = { w: '#ffffff', s: '#e6d3cc', S: '#c5aeb4', p: '#f39b9b' }
const raised = pattern(
  0,
  -8,
  [
    '...KKKKKK..',
    '.KKwwwwwwK.',
    '.KwwwppwssK',
    'KwwwppssKsK',
    'KwwppsSK.KK',
    'KwwpwsK....',
    'KwwwwsK....',
    'wwwwwsK....',
    'wwwwwwK....',
  ],
  fur,
)
const hanging = pattern(
  0,
  0,
  [
    '...KKKKK',
    '..KwwwwK',
    '.KwwwwsK',
    '.KwwwssK',
    'KwwwwssK',
    'KwwwsssK',
    'KwwwsssK',
    'KwwssssK',
    'KwwsssSK',
    'KwsssSSK',
    'KssSssSK',
    '.KsKSsK.',
    '.KK.KK..',
  ],
  fur,
)

// Dot, in the only place where a white dog can be seen.
function dog(p) {
  const { d, disk, line } = p
  const [x, y] = [357, 137]
  const tuft = (u, v, w, drop, n) => {
    for (let i = 0; i < w; i++) {
      const down = drop + ((i * 7 + n) % 3)
      d(night, u + i, v, 1, down + 1)
      d(i % 5 > 2 ? '#d5bfbd' : '#fbeee0', u + i, v, 1, down)
    }
  }
  disk('#f39a5e', x + 5, y - 10, 16, 9)
  disk(night, x + 5, y - 8, 16, 9)
  disk('#fbeee0', x + 5, y - 8, 15, 8)
  disk('#ffffff', x + 2, y - 11, 10, 4)
  tuft(x - 9, y - 5, 29, 5, 2)
  for (let i = 0; i < 6; i++)
    line('#d5bfbd', x + 1 + i * 3, y - 13 + (i % 3) * 3, x - 1 + i * 3, y - 10 + (i % 3) * 3)
  // The tail does not wag, he is listening.
  line(night, x + 18, y - 4, x + 24, y - 6, 5)
  line('#fbeee0', x + 19, y - 3, x + 23, y - 5, 3)
  const [u, v] = [x - 9, y - 17]
  // One ear up, as far as such an ear goes.
  raised(p, u + 3, v - 7)
  disk(night, u, v, 10, 9)
  disk('#fbeee0', u, v, 9, 8)
  disk('#ffffff', u - 1, v - 3, 6, 4)
  // And one that stays where it is.
  hanging(p, u - 12, v - 7)
  d('#11172f', u - 2, v - 1, 2, 3)
  d('#11172f', u + 5, v - 1, 2, 3)
  d('#11172f', u, v + 3, 4, 3)
  d('#857d96', u + 1, v + 3, 1, 1)
  d('#d5bfbd', u + 1, v + 6, 1, 2)
}
