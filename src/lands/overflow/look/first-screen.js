import { still } from '../../kit/paint/decor.js'

// The first thing anybody ever sees of this world, through a window and at sunset: the cabin, the fire, the
// bridge, and the big nought with no block missing.
const ink = '#0e1530'
const [wide, high] = [160, 60]
const sill = 31
const ground = 46
const R = Math.round
const [fireX, waterFrom, waterTo] = [27, 92, 134]

/** Where somebody walks, from the middle of the window. */
export const place = { from: -wide / 2 + 2, fire: fireX + 7 - wide / 2 }

const four = [
  '..##.##',
  '.###.##',
  '.##..##',
  '##...##',
  '##...##',
  '#######',
  '#######',
  '.....##',
  '.....##',
]
const zero = [
  '.#####.',
  '#######',
  '##...##',
  '##...##',
  '##...##',
  '##...##',
  '##...##',
  '#######',
  '.#####.',
]

function figures(b) {
  for (const [n, rows] of [four, zero, four].entries())
    for (const pass of [1, 0])
      rows.forEach((row, v) =>
        [...row].forEach((on, u) => {
          if (on !== '#') return
          const [x, y] = [18 + n * 25 + u * 3, 8 + v * 3]
          if (pass) b.d('#4b3358', x - 1, y - 1, 5, 5)
          else {
            b.d(v < 3 ? '#f7dcc0' : v < 6 ? '#dfb3b0' : '#b98aa6', x, y, 3, 3)
            b.d('#a9789b', x, y + 2, 3, 1)
          }
        }),
      )
}

function sky({ d, disk }) {
  for (const [tone, y] of /** @type {[string, number][]} */ ([
    ['#3a3565', 0],
    ['#5a416f', 9],
    ['#8d5270', 17],
    ['#c96f6a', 25],
    ['#f39a66', 33],
    ['#ffc583', 40],
  ]))
    d(tone, 0, y, wide, high - y)
  for (const [y, tone] of /** @type {[number, string][]} */ ([
    [8, '#5a416f'],
    [16, '#8d5270'],
    [24, '#c96f6a'],
    [32, '#f39a66'],
  ]))
    for (let x = (y >> 3) % 4; x < wide; x += 5) d(tone, x, y, 3, 1)
  for (const [x, y] of [
    [8, 5],
    [100, 4],
    [121, 9],
    [147, 3],
    [140, 13],
  ])
    d('#ffe9c9', x, y, 1, 1)
  disk('#ffe9b8', 113, 45, 9, 9)
  d('#fff6dc', 108, 38, 10, 1)
}

function cabin({ d }) {
  d(ink, 0, 26, 13, 20)
  d('#6d3945', 0, 30, 12, 16)
  for (let y = 33; y < 46; y += 3) d('#4c2c40', 0, y, 12, 1)
  for (let n = 0; n < 8; n++) d('#3b2440', 0, 22 + n, 7 + n, 1)
  d('#ffcc87', 2, 34, 6, 6)
  d('#6d3945', 5, 34, 1, 6)
}

function bridge({ d }) {
  d('#7a4a6a', waterFrom, ground, waterTo - waterFrom, high - ground)
  for (const [x, y, long] of [
    [98, 49, 9],
    [109, 48, 12],
    [106, 52, 16],
    [111, 55, 8],
    [124, 51, 6],
  ])
    d('#ffc583', x, y, long, 1)
  for (const x of [waterFrom, waterTo - 2]) {
    d(ink, x - 1, 29, 4, 18)
    d('#ffcc87', x + (x === waterFrom ? 4 : -5), 32, 3, 4)
  }
  for (let x = waterFrom; x < waterTo; x++) {
    const u = (x - waterFrom) / (waterTo - waterFrom)
    const sag = 4 * 4 * u * (1 - u)
    d(ink, x, ground - 1 + R(sag * 0.6), 1, 2)
    d(ink, x, 33 + R(sag * 1.6), 1, 1)
    if (x % 5 === 0) d(ink, x, 33 + R(sag * 1.6), 1, ground - 34 - R(sag))
  }
}

const picture = still(wide + 12, high + sill, (b) => {
  const { d, ctx } = b
  // The frame, and a sill as deep as a bench.
  d(ink, 0, 0, wide + 12, high + 12)
  d('#6d3f4a', 1, 1, wide + 10, high + 10)
  d('#9f6550', 1, 1, wide + 10, 3)
  d('#ffcc87', 1, 1, wide + 10, 1)
  d(ink, 5, 5, wide + 2, high + 2)
  ctx.save()
  ctx.beginPath()
  ctx.rect(6, 6, wide, high)
  ctx.clip()
  ctx.translate(6, 6)
  sky(b)
  b.pine(10, ground + 2, 34, '#4b3358')
  b.pine(147, ground + 2, 40, '#4b3358')
  b.pine(156, ground + 2, 28, '#4b3358')
  figures(b)
  cabin(b)
  for (const [from, to] of [
    [0, waterFrom],
    [waterTo, wide],
  ]) {
    d('#2b2a4d', from, ground, to - from, high)
    d('#ffc583', from, ground, to - from, 1)
    for (let x = from + 1; x < to; x += 3) d('#c96f6a', x, ground - 1 - (x % 2), 1, 1 + (x % 2))
  }
  bridge(b)
  d(ink, fireX - 4, ground - 2, 9, 2)
  ctx.restore()
  d(ink, 0, high + 9, wide + 12, 17)
  d('#9f6550', 1, high + 10, wide + 10, 14)
  d('#ffcc87', 1, high + 10, wide + 10, 1)
  d('#c9875f', 1, high + 11, wide + 10, 2)
  d('#6d3f4a', 1, high + 21, wide + 10, 3)
})

/** The window, `x` its middle and `y` the floor under it. */
export function drawn(b, x, y, t) {
  picture(b.ctx, x, y)
  const [u, v] = [R(x) - wide / 2 + fireX, R(y) - sill - high + 6 + ground - 2]
  const lick = Math.floor(t * 6) % 3
  b.d('#ff8051', u - 2, v - 4 - (lick === 1 ? 1 : 0), 5, 4 + (lick === 1 ? 1 : 0))
  b.d('#ffdd87', u - 1 + (lick === 2 ? 1 : 0), v - 5 + lick, 2, 5 - lick)
}

/** Somebody as large as a thumbnail in there. `how` is 'sit', 'stand', or the seconds she has walked. */
export function walker({ d }, x, y, how) {
  const foot = y - sill - high + 6 + ground
  const down = how === 'sit' ? 2 : 0
  const step = typeof how === 'number' ? Math.floor(how * 5) % 2 : 0
  d('#ffffff', x - 3, foot - 10 + down, 6, 10 - down)
  d('#0b0b12', x - 2, foot - 9 + down, 4, 4)
  d('#ffffff', x + (how === 'sit' ? -1 : 0), foot - 7 + down, 2, 2)
  d('#0b0b12', x - 1, foot - 5 + down, 3, 2)
  if (how === 'sit') d('#0b0b12', x - 2, foot - 2, 4, 1)
  else {
    d('#0b0b12', x - 1 - step, foot - 3, 1, 3)
    d('#0b0b12', x + 1, foot - 3, 1, 3)
  }
}
