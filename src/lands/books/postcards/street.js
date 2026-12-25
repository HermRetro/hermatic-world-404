import { cream, peach } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { pattern } from '../../kit/parts/folk/figure.js'
import { luz } from '../../kit/parts/folk/luz.js'
import { mender } from '../../kit/parts/folk/mender.js'
import { ori } from '../../kit/parts/folk/ori.js'
import { postman } from '../../kit/parts/folk/postman.js'
import { chimney, door, lamp, night, pane, plate, roof, tiles, wall } from './house.js'
import { indoors, person, under } from './people.js'

// Market Street from Number 3 to where it ends, with one washing line for all of it.
const R = Math.round
const S = Math.sin
export const kerb = 136
const foot = 133

/** The window that is cut out of Nell's card, in the whole picture. */
export const hole = { x: 142, y: 76, w: 16, h: 20 }

export function numberThree(p, lit) {
  const { d, line } = p
  chimney(p, 12, 26, 9, 22, 18)
  wall(p, -4, 78, 108, 58, ['#6b4965', '#4c3454', '#835a70'])
  // Old beams, and nothing between them is quite square.
  for (const x of [0, 45, 84]) {
    d(night, x, 80, 5, 56)
    d('#4a2f48', x + 1, 80, 3, 56)
  }
  d('#4a2f48', 0, 118, 104, 3)
  d(night, 0, 121, 104, 1)
  line('#4a2f48', 6, 117, 20, 86, 3)
  roof(p, [-8, 84, 38], [-8, 110, 77], tiles.clay)
  pane(p, lit, 55, 90, 23, 22)
  d('#7b4350', 60, 90, 1, 22)
  d('#7b4350', 72, 90, 1, 22)
  door(p, 90, 104, 12, 32, ['#3f6d78', '#2b4a5e', '#7fb0a4'])
  lit.push([96, 101])
  d(night, 90, 97, 12, 6)
  d('#ffc870', 91, 98, 10, 4)
  plate(p, 84, 105, 3)
}

/** Narrow, with steps to its gable, and nobody has ever said who lives there. */
export function numberFour(p) {
  const { d } = p
  const body = '#9a5f6c'
  for (const [i, half] of [6, 9, 13, 17].entries()) {
    const y = 49 + i * 5
    d(night, 150 - half - 1, y - 1, 2 * half + 3, 90)
    d(body, 150 - half, y, 2 * half + 1, 90)
    d('#ffbd7a', 150 - half, y, 2 * half + 1, 1)
  }
  for (let i = 0; i < 46; i++) {
    const [x, y] = [134 + R(speck(i, 4, 71) * 28), 66 + R(speck(i, 5, 71) * 68)]
    d(speck(i, 6, 71) > 0.5 ? '#7f4b62' : '#b5735f', x, y, 4, 2)
  }
  d('#7f4b62', 133, 70, 35, 2)
  // The frame of the window. What is in it belongs to somebody else.
  const { x, y, w, h } = hole
  d(night, x - 4, y - 4, w + 8, h + 7)
  d('#d98a5e', x - 3, y - 3, w + 6, h + 5)
  d('#ffcc87', x - 3, y - 3, w + 6, 1)
  d(night, x - 1, y - 1, w + 2, h + 2)
  d(night, x - 5, y + h + 2, w + 10, 3)
  d('#e98550', x - 4, y + h + 2, w + 8, 1)
  door(p, 143, 105, 14, 31, ['#b9523c', '#823a40', '#e98550'])
  plate(p, 149, 59, 4)
}

export function backWall(p, lit) {
  const { d } = p
  wall(p, 166, 80, 48, 50, ['#573c5f', '#43304f', '#6d4a6c'])
  pane(p, lit, 174, 87, 8, 10, { sill: false })
  pane(p, lit, 187, 87, 8, 10, { sill: false })
  pane(p, lit, 200, 87, 8, 10, { sill: false })
  // Hedges down to the lake road.
  for (let x = 104; x < 384; x++) {
    if (x > 130 && x < 170) continue
    const y = 125 - R(1.5 * S(x * 0.6) + 2 * speck(x >> 2, 1, 72))
    d('#4a3458', x, y, 1, 12)
    d('#a4605a', x, y, 1, 1)
  }
}

export function numberFive(p, lit) {
  const { d } = p
  chimney(p, 251, 38, 8, 14, 0)
  wall(p, 232, 72, 66, 64, ['#4f5680', '#3a3d66', '#676f96'])
  roof(p, [246, 288, 49], [227, 303, 69], tiles.clay)
  // A room as wide as a window: he only came to put the kettle on.
  d(night, 255, 74, 30, 25)
  d('#f39a4e', 257, 76, 26, 22)
  d('#ffc870', 257, 76, 22, 17)
  d('#ffe7a6', 271, 78, 10, 10)
  lit.push([282, 90])
  const reaches = (n, at) => ({ near: [8, 4, 17, -2], gaze: -1, far: [-10, 8, 2, 9] })
  person(p, ori, { x: 270, y: 118, way: -1, tone: indoors, low: 98 }, { job: reaches })
  d(night, 253, 97, 34, 4)
  d('#d9827a', 254, 98, 32, 1)
  // His scarf has gone out already.
  for (let i = 0; i < 11; i++) {
    const x = 279 + R(1.6 * S(i * 0.5))
    d(night, x - 1, 96 + i, 6, 2)
    d(i % 6 > 3 ? '#ba4e5d' : '#e8843c', x, 96 + i, 4, 1)
    d(peach, x, 96 + i)
  }
  // The ledge is a pencil, and it holds.
  d(night, 231, 100, 22, 3)
  d('#efa855', 232, 101, 16, 1)
  d('#ffe7a6', 248, 101, 3, 1)
  d('#a45658', 231, 101, 1, 1)
  kettle(p, 243, 100)
  door(p, 282, 112, 13, 24, ['#b9523c', '#823a40', '#e98550'])
  d(night, 284, 115, 9, 7)
  d('#ffc870', 285, 116, 7, 5)
  lit.push([288, 118])
  // Post office: the sign says so without a word.
  d(night, 289, 88, 16, 2)
  d(night, 292, 89, 1, 3)
  d(night, 301, 89, 1, 3)
  d(night, 289, 91, 15, 10)
  d(cream, 290, 92, 13, 8)
  for (let i = 0; i < 7; i++) {
    d('#a45658', 290 + i, 92 + R(i * 0.7))
    d('#a45658', 302 - i, 92 + R(i * 0.7))
  }
}

function kettle({ d, line, disk }, x, y) {
  disk(night, x, y - 5, 7, 5)
  disk('#3f8f94', x, y - 5, 6, 4)
  disk('#99e3ca', x - 2, y - 7, 2, 1)
  d(night, x - 5, y - 1, 11, 1)
  line(night, x - 6, y - 5, x - 10, y - 9, 3)
  line('#3f8f94', x - 6, y - 5, x - 10, y - 9, 1)
  for (const [u, v, w] of [
    [-4, -13, 8],
    [-5, -12, 2],
    [4, -12, 2],
  ])
    d(night, x + u, y + v, w, v === -13 ? 1 : 3)
  d('#ffcc87', x - 1, y - 11, 3, 2)
  for (let i = 0; i < 8; i++) d(i < 5 ? '#e8d3d0' : '#a98aa0', x - 12 - R(1.5 * S(i)), y - 12 - i, 2, 1)
}

/** The street itself, up to the stones of the quay. */
export function paving({ d }) {
  for (let x = 0; x < 384; x++) {
    const near = R(1.2 * S(x * 0.05))
    d('#6a4664', x, 130 + near, 1, 8)
    if (x % 9 < 7) d('#8b5a68', x, 130 + near, 1, 1)
  }
  for (let i = 0; i < 120; i++) {
    const [x, y] = [R(speck(i, 1, 73) * 384), 132 + R(speck(i, 2, 73) * 3)]
    d(speck(i, 3, 73) > 0.4 ? '#54365a' : '#a4605a', x, y, 3, 1)
  }
  // What falls out of the doors and windows onto the stones.
  for (const [x, w] of [
    [54, 26],
    [88, 14],
    [280, 16],
    [298, 15],
  ])
    for (let y = 131; y < 136; y += 2) d('#e58f6c', x + (y % 4), y, w - (y % 4), 1)
}

/** Everybody who stands in the street. */
export function company(p) {
  const { d, line, disk } = p
  const looks = (n, at) => ({
    near: [6, -1, 11, -5],
    far: [-10, 7, -6, 10],
    gaze: 0,
    front(b) {
      const [x, y] = at(16, -9)
      b.line(night, x - 5, y + 5, x - 2, y + 2, 3)
      b.disk(night, x, y, 7)
      b.disk('#efa855', x, y, 6)
      b.disk('#ffe7a6', x, y, 5)
      // Her own fingers, as large as loaves.
      for (const [u, tall] of [
        [-4, 4],
        [-1, 6],
        [2, 5],
      ]) {
        b.d('#904754', x + u, y + 4 - tall, 3, tall)
        b.d('#e69468', x + u, y + 4 - tall, 2, tall)
      }
      b.d(cream, x - 3, y - 4, 2, 1)
    },
  })
  person(p, luz, { x: 25, y: foot, rim: 1 }, { job: looks })
  sparrow(p, 64, 113)

  line('#f3e0bb', 169, 103, 172, 104)
  washing(p)
  const ties = (n, at) => ({ near: [5, -3, 13, -14], far: [-3, 0, 9, -13], gaze: 1 })
  person(p, mender, { x: 151, y: foot, rim: -1 }, { job: ties })
  disk(night, 169, 104, 2)
  disk('#ffe7a6', 169, 104, 1)

  // The night post has sat down, one boot off.
  const { behind, ...parts } = postman.parts
  d(night, 252, 130, 22, 7)
  d('#857a9f', 253, 131, 20, 2)
  d('#5d5680', 253, 133, 20, 4)
  behind(under(p, { x: 258, y: 156 }))
  person(p, { parts }, { x: 262, y: 138, rim: -1 }, { seat: 7, job: rests })
  d('#ffda9e', 269, 135, 6, 3)
  d(night, 276, 129, 7, 8)
  d('#c0705a', 277, 130, 3, 6)
  d('#c0705a', 277, 133, 5, 3)
}
// The wind-up sparrow with the key in its back, on a sill again.
const brass = pattern(0, 0, [
  '..........KKK.',
  'KK.KK....KYYYK',
  'KGKGK..KKYGKYo',
  '.KGKKKKYYGGGGK',
  'KGKGKGGYGGGGK.',
  'KK.KKoGGGGooK.',
  '.KoooooGGooK..',
  'KooKKKKooKK...',
  '.KK...KrKr....',
  '......KrKr....',
])
const sparrow = (p, x, y) => brass(under(p, { x, y, tone: (one) => one }), 0, -9)
const rests = () => ({ near: [4, 6, 8, 8], far: [-6, 8, 4, 9], gaze: 0 })
const sag = (x) => R(103 - 25 * ((x - 169) / 68) + 14 * S(((x - 169) / 68) * Math.PI))

function washing({ d }) {
  for (let x = 169; x <= 238; x++) {
    d('#2a1c3c', x, sag(x) + 1)
    d('#fff3bb', x, sag(x))
  }
  const peg = (x) => d('#efa855', x, sag(x) - 1, 1, 3)
  const cloth = (x, w, tall, tone, dark, more) => {
    for (let u = 0; u < w; u++) {
      const y = sag(x + u) + 1
      const blown = R(S(u * 0.7 + x) * 1.2)
      d(night, x + u, y, 1, tall + blown + 1)
      d(u % 5 === 3 ? dark : tone, x + u, y, 1, tall + blown)
      more?.(u, y, tall + blown)
    }
    d(night, x - 1, sag(x) + 1, 1, tall)
    d(night, x + w, sag(x + w) + 1, 1, tall)
    peg(x + 1)
    peg(x + w - 2)
  }
  // A shirt for the boy with the net, a sheet over the join, one sock.
  cloth(175, 11, 12, '#fff3bb', '#d8c3b4', (u, y, tall) => {
    for (let v = 2; v < tall; v += 3) d('#4a9392', 175 + u, y + v, 1, 1)
  })
  cloth(188, 16, 15, '#f3e0d0', '#c5a9b0')
  cloth(206, 9, 13, '#ba4e5d', '#763853', (u, y, tall) => {
    if (u === 4) d(night, 206 + u, y + 5, 1, tall - 5)
  })
  const [x, y] = [219, sag(219) + 1]
  for (const [u, v, w, h] of [
    [-1, 0, 7, 10],
    [-1, 8, 10, 6],
  ])
    d(night, x + u, y + v, w, h)
  for (let v = 0; v < 9; v++) d(v % 4 < 2 ? '#e17c50' : cream, x, y + v, 5, 1)
  d('#e17c50', x, y + 9, 8, 4)
  d(cream, x + 6, y + 9, 2, 4)
  peg(x + 2)
  d(night, 237, sag(238) - 2, 3, 5)
  d('#efa855', 238, sag(238) - 1, 1, 3)
}

export const lamps = (p) => lamp(p, 306, foot + 1, 38)
