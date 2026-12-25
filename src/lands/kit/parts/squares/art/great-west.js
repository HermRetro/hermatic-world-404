import { ink, plum, violet, rose, peach, cream } from '../../../../../art/brush.js'
import { speck } from '../../../paint/raster.js'
import { print } from './print.js'

// Great pieces of the western half of the old road. See great.js.
const R = Math.round
const side = 80
const S = Math.sin

// Bands of evening, as they stand behind the old road.
export function evening({ d }, from = 0) {
  for (const [y, tone] of /** @type {[number, string][]} */ ([
    [0, '#453b63'],
    [16, '#5f4570'],
    [30, '#8d5270'],
    [44, '#c96f6a'],
    [58, '#f39a66'],
    [70, '#ffbf7c'],
  ]))
    if (y >= from) d(tone, 0, y, side, side - y)
  for (const y of [15, 29, 43, 57, 69])
    for (let x = 0; x < side; x += 5 + (y % 3)) d(y % 2 ? '#8d5270' : '#c96f6a', x, y, 2, 1)
}

export function lake({ d }) {
  d('#222842', 0, 0, side, side)
  d('#202841', 0, 34, side, 46)
  // The evening lies on it in strokes, closer together near the top.
  for (let i = 0; i < 74; i++) {
    const y = R(speck(i, 1, 51) ** 1.7 * 66)
    const x = R(speck(i, 2, 51) * 84) - 4
    const tone = ['#2e3652', '#313955', '#464865', '#2c3450'][i % 4]
    d(tone, x, y, 4 + R(speck(i, 3, 51) * 11), 1)
  }
  for (let i = 0; i < 24; i++) {
    const y = 1 + i
    const x = 46 + R(speck(i, 4, 51) * 26)
    if (i % 5) d(['#ffb981', peach, '#95748a', '#ffb981'][i % 4], x, y, 3 + R(speck(i, 5, 51) * 9), 1)
  }
  // Two small ones, just as they cross below the bridge.
  for (const [x, y, tone, light] of /** @type {[number, number, string, string][]} */ ([
    [13, 26, '#95748a', '#c9a0ac'],
    [25, 31, '#4f7f98', '#8fc0c8'],
  ])) {
    d(tone, x, y, 7, 3)
    d(light, x + 1, y, 5, 1)
    d(tone, x - 2, y - 1, 2, 1)
    d(tone, x - 2, y + 3, 2, 1)
    d(tone, x - 1, y, 1, 3)
    d(ink, x + 5, y + 1)
  }
  for (const [x, h, tone, light] of /** @type {[number, number, string, string][]} */ ([
    [4, 30, '#1f4a4a', '#32706a'],
    [10, 44, '#234f4c', '#457f68'],
    [17, 24, '#1f4a4a', '#32706a'],
    [63, 34, '#1f4a4a', '#32706a'],
    [70, 48, '#234f4c', '#457f68'],
    [76, 28, '#1f4a4a', '#32706a'],
  ]))
    for (let j = 0; j < h; j++) {
      const u = x + R(2.4 * S(j * 0.21 + x))
      d(tone, u, side - 5 - j, 3, 1)
      d(light, u, side - 5 - j)
      if (j % 9 === 4) d(light, u + (j % 2 ? 3 : -2), side - 6 - j, 2, 2)
    }
  d('#191f3c', 0, 74, side, 6)
  d('#2f3454', 0, 74, side, 1)
  for (const [x, w] of [
    [2, 9],
    [22, 6],
    [45, 12],
    [66, 8],
  ])
    d('#2f3454', x, 77, w, 1)
  // The pike stands still and knows about it.
  print(
    d,
    { o: ink, g: '#3f6a5c', l: '#7fa070', s: '#c8c08a', y: '#ffcf6d', f: '#8a5a50', d: '#2b4a4c' },
    [
      '...............................fff.........',
      '......................o.......fffff........',
      'ff.............ooooooooooooooooooooo.......',
      '.fff......ooooogdggdggdggdggdggdggggoo.....',
      '..ffff.ooogdggggglgglgglgglgglggdgggggooo..',
      '...ffffoglgglgglgglgglgglgglgglggdgggyoggoo',
      '...fffogglgglgglgglgglgglgglgglgggdggooggggo',
      '..ffff.osssglgglgglgglgglgglgglgggdgssssooo',
      '.fff....ooosssssssssssssssssssssssossssss..',
      'ff.........ooooooosssssssssssssoooooooo....',
      '..............fff.ooooooooooooffff.........',
      '.............fff...............fff.........',
    ],
    18,
    49,
  )
}

export function redwood(b) {
  const { d, disk, line } = b
  d('#593044', 0, 0, side, side)
  // Furrows that run together and part again.
  for (let n = 0; n < 9; n++) {
    const at = 4 + n * 9
    for (let y = 0; y < side; y++) {
      const x = at + R(2.2 * S(y * 0.07 + n * 1.9) + 1.4 * S(y * 0.19 + n))
      const wide = 2 + (speck(n, y >> 3, 52) > 0.5 ? 1 : 0)
      d('#402d41', x, y, wide, 1)
      if (speck(n, y >> 2, 53) > 0.4) d(ink, x + 1, y)
      if (speck(n, y >> 4, 54) > 0.25) d('#874755', x + wide, y)
      if (speck(n, y >> 3, 55) > 0.66) d('#a85e5c', x + wide + 1, y)
    }
  }
  for (let i = 0; i < 16; i++)
    d('#713948', R(speck(i, 1, 56) * 76), R(speck(i, 2, 56) * 76), 2, 3 + R(speck(i, 3, 56) * 6))
  // Rain comes from the west, and so does the moss.
  for (let y = 0; y < side; y++) {
    const w = R(9 + 4 * S(y * 0.13) + 3 * S(y * 0.37) + (y > 60 ? (y - 60) * 0.5 : 0))
    d('#2f4f48', 0, y, w, 1)
    d('#457562', 0, y, w - 3, 1)
    if (speck(y, 4, 57) > 0.45) d('#89bd75', R(speck(y, 5, 57) * (w - 4)), y, 2, 1)
  }
  // An arrow, cut with a small knife by somebody who meant it.
  const cut = (tone, dx, dy) => {
    line(tone, 27 + dx, 40 + dy, 56 + dx, 37 + dy, 3)
    line(tone, 56 + dx, 37 + dy, 47 + dx, 29 + dy, 3)
    line(tone, 56 + dx, 37 + dy, 49 + dx, 47 + dy, 3)
  }
  cut(ink, 0, -1)
  cut('#e9a878', 0, 1)
  cut('#c4785c', 0, 0)
  disk('#94505a', 66, 63, 7.4, 8.4)
  disk('#402d41', 66, 63, 5.4, 6.4)
  disk(ink, 66, 64, 3.4, 4.4)
  d(peach, 62, 55, 7, 1)
}

export function windmill({ d }) {
  // Courses of warm boards, in the light on the left and in the shade on the right.
  for (let x = 0; x < side; x++) d(x < 45 ? '#d88872' : '#966075', x, 0, 1, side)
  for (let y = 0; y < side; y++) for (let x = 45 + (y % 3); x < 49; x += 2) d('#d88872', x - (y % 2), y)
  for (let y = 5; y < side; y += 9) {
    d(rose, 0, y, 45, 1)
    d('#603546', 45, y, 35, 1)
    d(peach, 0, y + 1, 41, 1)
    d('#b26f7c', 45, y + 1, 35, 1)
    for (let n = 0; n < 3; n++) {
      const x = R(speck(n, y, 58) * 76)
      d(x < 45 ? '#b26259' : '#603546', x, y - 7, 1, 7)
      d(x < 45 ? '#a65658' : '#4a2c40', x + 3, y - 3, 1, 1)
    }
  }
  // The strap that holds the shaft together.
  d(ink, 0, 62, side, 7)
  d(plum, 0, 63, side, 4)
  d(violet, 0, 63, side, 1)
  for (let x = 6; x < side; x += 17) {
    d('#81799b', x, 64, 3, 2)
    d(cream, x, 64)
  }
  d(ink, 24, 14, 32, 38)
  d(plum, 25, 15, 30, 36)
  d('#81799b', 25, 15, 30, 1)
  d(ink, 28, 18, 24, 30)
  d('#ffb45c', 29, 19, 22, 28)
  d('#ffd584', 29, 19, 22, 14)
  d('#fff3bb', 29, 19, 9, 13)
  d(plum, 39, 19, 2, 28)
  d(plum, 29, 32, 22, 2)
  // Somebody left a cup there.
  d('#7a3a4c', 44, 42, 5, 5)
  d('#7a3a4c', 49, 43, 1, 2)
  d(ink, 21, 50, 38, 5)
  d(peach, 22, 50, 36, 1)
  d(rose, 22, 51, 36, 2)
}

export function aqueduct(b) {
  const { d, disk } = b
  evening(b)
  disk('#ffdc94', 24, 66, 9.4)
  disk('#fff3c8', 23, 65, 6.4)
  for (let x = 0; x < side; x++) {
    const y = R(74 - 3 * S(x * 0.09) - 2 * S(x * 0.23 + 1))
    d('#3a3056', x, y, 1, side - y)
  }
  for (const [x, h] of [
    [50, 13],
    [57, 18],
    [64, 11],
    [71, 15],
  ])
    for (let j = 0; j < h; j++) {
      const w = 1 + R((j % 5) * 0.8 + j * 0.16)
      d('#2b2a4d', x - (w >> 1), 76 - h + j, w, 1)
    }
  // Its arch, stone by stone as the old road has it.
  for (let x = 0; x < side; x++) {
    const i = x + 21
    const u = (i - 61.5) / 47.5
    const rise = R(35 * Math.sqrt(Math.max(0, 1 - u * u)))
    const height = 49 - rise
    d(ink, x, 0, 1, height)
    if (i % 13) d(plum, x, 5, 1, height - 9)
    if (i % 13 && x > 40) d('#4a4668', x, 6, 1, Math.max(0, height - 14))
    if (Math.abs(u) <= 1 && i % 9) d('#805068', x, 43 - rise, 1, 3)
    d('#9a5964', x, 1, 1, 4)
    d('#e5936c', x, 1)
  }
  for (let x = 0; x < side; x++) {
    const i = x + 21
    const u = (i - 61.5) / 47.5
    if (Math.abs(u) > 0.62 && i % 13 > 1) d(violet, x, 7, 1, 2)
    if (Math.abs(u) > 0.8 && (i + 5) % 13) d('#1f2140', x, 17, 1, 1)
  }
  // A thread of water still finds its way along the top.
  d('#5fb7c6', 0, 0, side, 1)
  for (const x of [3, 19, 44, 61]) d('#d8f3ea', x, 0, 7, 1)
  for (const [x, h] of [
    [31, 6],
    [32, 11],
    [55, 7],
  ]) {
    d('#5fb7c6', x, 1, 1, h)
    d('#d8f3ea', x, h, 1, 2)
  }
}
