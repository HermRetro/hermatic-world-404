import { ink, cream } from '../../art/brush.js'
import { emit } from '../../lighting/lights.js'
import { cool } from '@hermretro/hermatic-engine/rendering/batch'
import { star } from '../details.js'
import { bloom, stamp } from './craft.js'

const S = Math.sin
const groups = [
  [155, 268, 428, 587],
  [110, 246, 395, 540],
]
const falls = [[351], [183, 307]]

// All eight colonies use the same three mineral habits. Only the illuminated
// facets move onto the live layer, with one light per colony.
function colony(b, x, y, type, lit) {
  const { d } = b
  for (const j of [-1, 1, 0]) {
    const h = (j ? 36 : 68) + [0, 15, 8][type] + j * 8
    const lean = j * 17 + (type - 1) * 6
    const a = x + 16 * j
    for (let i = 0; i < h; i++) {
      const w = Math.min(0.66 * i, h * 0.18, 3 + 0.7 * (h - i))
      const u = a + lean * (1 - i / h),
        v = y - h + i
      const seam = u - w * 0.32
      d(ink, u - w - 1, v, w * 2 + 3)
      d(lit ? '#148caa' : '#3e4078', u - w, v, w * 2 + 1)
      d(lit ? '#49dfdb' : '#6366a8', u - w, v, w * 0.8 + 1)
      d(lit ? '#22b9c6' : '#4d5797', seam, v, w * 0.64)
      if (i < h * 0.31) d(lit ? '#a0fff0' : '#a49cd4', u - w, v, w + 1)
      if (i > h * 0.5) d(lit ? '#2fa5bc' : '#413971', seam, v, Math.min(w * 1.2, (i - h * 0.5) * 0.4))
      d(lit ? '#baffef' : '#83b6d2', u - w, v, 1)
      if (i < h * 0.73) d(lit ? '#e0fff4' : '#9c8dd6', seam, v, 1)
      if (i % 24 === 12) d(lit ? '#76ffc9' : '#8782be', u - w + 1, v, w * 0.44)
    }
  }
  for (let i = -4; i <= 4; i++)
    b.rock(x + i * 8, y - 1, 6, 5 + 3 * S(i), [ink, '#2a345a', '#37628a', lit ? '#95fff6' : '#6490b5'])
  if (lit) bloom(b, x, y - 42, 58, '#34ffdb')
}
const glowing = [0, 1, 2].map((i) => stamp(119, 106, (b) => colony(b, 59, 106, i, true)))

function ceiling(x) {
  return 142 + 23 * S(x * 0.02) + 12 * S(x * 0.051) + 6 * S(x * 0.11)
}

function tooth({ d }, x, y, width, length, side, colors) {
  for (let i = 0; i < length; i++) {
    const w = width * (1 - i / length),
      a = x + i * 0.08,
      v = y + i * side
    d(colors[0], a - w, v, w * 2 + 1)
    d(colors[1], a - w + 1, v, w * 1.2)
    d(colors[2], a - w + 1, v, w * 0.5)
  }
}

function grotto(b, y, lower, night) {
  const { d, rnd, disk } = b
  const top = lower ? 12 : -235
  d(lower ? '#101e3a' : '#131b3d', -180, top, 1040, y - top)
  const palette = lower
    ? ['#17335a', '#205274', '#296780', '#337d8b']
    : ['#212951', '#323c6a', '#465688', '#7d71a1']
  for (let x = -180; x < 860; x++) {
    const h = lower ? 127 : ceiling(x)
    for (let i = 0; i < 4; i++) {
      const v = h * (1 - 0.17 * i) - 5 * S(x * 0.086 + i)
      d(palette[i], x, y - v, 1, v)
    }
  }
  const roof = lower ? ['#102542', '#1b3557', '#324675'] : ['#131b39', '#262a51', '#443965']
  for (let i = 0; i < 64; i++) {
    const x = -120 + i * 14,
      v = lower ? 17 : y - ceiling(x) - 3
    tooth(b, x, v, 9 + rnd() * 13, 15 + rnd() * (lower ? 45 : 62), 1, roof)
    tooth(
      b,
      x,
      y,
      9 + rnd() * 10,
      15 + rnd() * 55,
      -1,
      lower ? ['#133254', '#19446b', '#246581'] : ['#1b2344', '#253766', '#3b497c'],
    )
  }
  for (const x of lower ? [67, 224, 361, 554] : [106, 214, 465, 639]) {
    const h = lower ? 130 : ceiling(x) + 17
    for (let i = 0; i < h; i++) {
      const w = 11 + 19 * Math.pow(Math.abs((i * 2) / h - 1), 3) + S(i * 0.17) * 2
      d('#111f3d', x - w, y - i, w * 2 + 1)
      d('#20355d', x - w, y - i, w * 0.77)
      d('#394377', x - w, y - i, 3)
    }
  }
  for (let i = 0; i < 180; i++)
    d(i % 4 ? '#5d88ad' : '#a3c3e3', rnd() * 803 - 82, y - 17 - rnd() * (lower ? 94 : 103), 1, 1)
  for (const x of falls[Number(lower)]) {
    const h = lower ? 128 : Math.floor(ceiling(x)) - 3
    bloom(b, x, y - h / 2, 66, night ? '#52cdf9' : '#c1fcfb', h * 0.64)
    for (let i = -12; i <= 12; i++) {
      d(['#277195', '#4099ad', '#3c90a6', '#317193'][(i + 12) % 4], x + i, y - h, 1, h)
      d('#75babb', x + i, y - h, 1, 4 + rnd() * 18)
    }
    for (let j = 0; j < 9; j++) disk('#97d5d44f', x + (rnd() - 0.5) * 45, y - 5 - rnd() * 6, 13, 7)
    // The water breaks out between the teeth of the roof.
    tooth(b, x, y - h - 2, 19, 12, 1, roof)
    for (const [offset, length] of [
      [-15, 37],
      [14, 29],
      [-5, 17],
      [6, 14],
    ])
      tooth(b, x + offset, y - h - 2, offset % 5 ? 7 : 10, length, 1, roof)
  }
  for (let i = 0; i < 31; i++)
    b.rock(-75 + i * 26, y - 1, 19, 9 + rnd() * 17, [ink, '#19274a', '#334576', '#57739b'])
  const row = groups[Number(lower)]
  for (let j = 0; j < row.length; j++) {
    const x = row[j]
    bloom(b, x, y - 44, 69, '#8657ff')
    colony(b, x, y, j % 3, false)
  }
}

function causeway(b, floor, lower) {
  const { d, rnd } = b
  const { y, left, right } = floor
  const start = left - 20,
    end = right + 20
  if (lower) {
    for (let i = 0; i < 116; i++) {
      d(i < 7 ? '#21556e' : i < 36 ? '#172f50' : i < 66 ? '#152744' : '#121b35', -180, y + 14 + i, 1040)
    }
    for (let i = 0; i < 360; i++)
      d(i % 3 ? '#295070' : '#30647b', rnd() * 868 - 115, y + 15 + rnd() * 63, rnd() * 19 + 1)
  }
  // Stone piers run down to the lakebed. Their capitals bracket the ladder.
  const piers = lower
    ? [49, 136, 223, 310, 397, 484, 571]
    : [5, 56, 151, 205, 281, 352, 446, 480, 576, 626]
  for (const x of piers) {
    const h = lower || x < 34 || x >= 590 ? 104 : 144
    d(ink, x - 7, y + 9, 15, h - 9)
    d('#2d3863', x - 5, y + 9, 5, h - 9)
    for (let i = 0; i < 19; i++) {
      const w = 26 - i
      d('#161f3c', x - w, y + 12 + i, w * 2 + 1)
      d('#3b4d7a', x - w, y + 12 + i, 4)
    }
    for (let i = 31; i < h; i += 20) d('#1a2342', x - 6, y + i, 13, 3)
    if (lower) d('#17234498', x - 7, y + 16, 15, 88)
    if (!lower && (x < 34 || x >= 590)) {
      for (let i = -2; i <= 2; i++)
        b.rock(x + i * 13, 144, 23, 39 + rnd() * 32, [ink, '#19274a', '#334576', '#57739b'])
    }
  }
  if (lower) {
    for (let x = -120; x < 793; x += 17) {
      b.rock(x, y + 134, 21, 36 + rnd() * 15, [ink, '#141c34', '#192744', '#243259'])
    }
  }
  d(ink, start, y, end - start, 16)
  for (let i = start; i < end; i += 17) {
    const w = Math.min(17, end - i)
    d('#485277', i, y + 1, w - 1, 6 + rnd() * 6)
    d('#6686a8', i, y + 1, w - 1, 4)
    d('#80cdd2', i, y, w, 2)
    d('#d3fbea', i, y, Math.min(w, 3 + rnd() * 10))
    if (w > 6) d('#454073', i + 3, y + 3, 3, 2)
  }
}

export function caverns(b, place, night) {
  const [lake, deep] = place.floors
  b.d(ink, -180, -400, 1040, 850)
  grotto(b, lake.y, false, night)
  grotto(b, deep.y, true, night)
  causeway(b, lake, false)
  causeway(b, deep, true)
}

export function lakeLife(b, g, t) {
  const { d } = b
  for (let row = 0; row < 2; row++) {
    const y = g.room.place.floors[row].y
    for (let j = 0; j < groups[row].length; j++) {
      const x = groups[row][j]
      const struck = j === 0 && (g.room.mechanism?.notes & (1 << row))
      const near = struck || Math.hypot(g.hero.x - x, g.hero.y - y) < 83
      if(j === 0 && !g.room.mechanism?.open) {
        const c = struck ? cream : '#9be6e8'
        for (const s of [-1,1]) {
          b.line(ink,x+s*12,y-12,x,y-4,4)
          b.line(c,x+s*12,y-12,x,y-4,2)
        }
        if(g.room.mechanism?.notes) star(b,x,y-78,6,cream)
      }
      if (near) {
        glowing[j % 3](b, x - 59, y - 106)
        emit(b.ctx, x, y - 45, 91, cool)
        for (let i = 0; i < 9; i++) {
          const p = (t * 0.45 + i * 0.31) % 1
          d('#b3fff2', x + S(i * 13 + t) * 34, y - p * 91, 2, 2)
        }
      }
      star(b, x + ((j % 3) - 1) * 6, y - 68 - [0, 15, 8][j % 3], near ? 3 : 1, near ? cream : '#afa7ed')
      if (row)
        for (let i = 0; i < 17; i++)
          d(
            near ? (i % 2 ? '#53d9db' : '#c4fff4') : '#466793',
            x + S(t * 2 + i * 2.2) * 13 - 9,
            y + 19 + i * 3,
            10 + S(i + t) * 9,
          )
    }
    for (const x of falls[row]) {
      const h = row ? 128 : Math.floor(ceiling(x)) - 3
      for (let i = 0; i < 20; i++) {
        const p = (t * (0.68 + 0.13 * S(i)) + i * 0.618) % 1
        d('#9be6e8', x + i - 10, y - h + p * (h - 10), 1, 3 + 6 * S(p * 3))
        d('#b6f7e7', x + i * 2 - 20, y - 2 - 7 * S(p * 3), 2, 2)
      }
    }
  }
  for (let j = 0; j < 76; j++)
    d(j % 4 ? '#2e6680' : '#609eb0', -63 + j * 10 + S(t + j) * 5, 161 + ((j * 29) % 64), 3 + (j % 11))
  const night = g.world.zones[g.region].night > 0.5
  for (let i = 0; i < 6; i++) {
    const x = ((i * 79 + t * (11 + i)) % 780) - 69,
      y = (night ? 166 : 179) + i * 7 + 4 * S(i + t)
    d('#18223c', x, y, 12, 4)
    d(i % 2 ? '#d28486' : '#72baa9', x + 2, y, 9, 2)
    d('#456785', x - 3, y + S(i + t * 5), 4, 4)
    d(cream, x + 9, y, 1, 1)
  }
}
