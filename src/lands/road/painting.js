import { peach, cream } from '../../art/brush.js'
import { speck } from '../kit/paint/raster.js'

// This shore in the evening, as somebody saw it who sat at the fire: the lake, the bridge, the cabin with
// its lamp lit, and on the bank everybody who is met on the way, with a gap in the middle as wide as a girl.
const R = Math.round
const S = Math.sin
export const large = 192
export const small = 48

// ---- the large one ----

const sky = [
  '#23244b',
  '#30305c',
  '#4a3b69',
  '#6d4a70',
  '#965a72',
  '#bd6c6c',
  '#dd8564',
  '#f3a765',
  '#ffcb82',
]

function evening({ d, disk }) {
  const deep = 12
  for (const [i, tone] of sky.entries()) d(tone, 0, i * deep, large, large)
  // One tone is brushed into the next.
  for (let i = 1; i < sky.length; i++)
    for (let x = 0; x < large; x++) {
      const y = i * deep
      const long = R(speck(x >> 2, i, 21) * 5 + speck(x, i, 22) * 3)
      if ((x + i) % 2 === 0) d(sky[i - 1], x, y, 1, long)
      if (speck(x, i, 23) > 0.6) d(sky[i], x, y - 2, 1, 2)
    }
  for (const [x, y, wide] of [
    [18, 9, 3],
    [58, 5, 1],
    [77, 17, 1],
    [101, 8, 3],
    [123, 19, 1],
    [151, 28, 1],
    [39, 27, 1],
    [184, 38, 1],
    [140, 7, 1],
    [11, 33, 1],
    [89, 31, 1],
    [66, 38, 1],
  ]) {
    d(cream, x, y)
    if (wide > 1) d('#c9b4b0', x - 1, y, 3, 1)
    if (wide > 1) d('#c9b4b0', x, y - 1, 1, 3)
    if (wide > 1) d(cream, x, y)
  }
  // Half of a moon, and the other half only thought of.
  disk('#3d3b6c', 165, 15, 8.4)
  for (let v = -7; v <= 7; v++) {
    const half = R(Math.sqrt(56 - v * v))
    d(cream, 165 - half, 15 + v, half + 1, 1)
    if (v % 3 === 0) d('#5a5688', 165 + half, 15 + v, 1, 2)
  }
  d('#dcc39e', 160, 12, 2, 2)
  d('#dcc39e', 162, 18, 2, 1)
}

function clouds({ d }) {
  for (const [
    x,
    y,
    wide,
    tall,
    tone,
    light,
  ] of /** @type {[number, number, number, number, string, string][]} */ ([
    [58, 42, 52, 7, '#7d5278', '#c97a78'],
    [118, 53, 60, 6, '#a4617a', '#ec9c74'],
    [30, 62, 46, 6, '#b46a76', '#ffbc80'],
    [92, 72, 70, 5, '#d07f6c', '#ffdc94'],
  ]))
    for (let u = 0; u < wide; u++) {
      const bow = S((u / wide) * Math.PI)
      const top = R(bow * (tall - 1) + 1.4 * S(u * 0.33 + x) * bow)
      if (top < 1) continue
      d(tone, x + u, y - top, 1, top + 1)
      // Lit from below, where the sun has gone.
      if (speck(u >> 1, x, 24) > 0.2) d(light, x + u, y, 1, 1)
      if (speck(u >> 2, x, 25) > 0.6) d(light, x + u, y - 1, 1, 1)
    }
  // Geese on their way.
  for (const [x, y] of [
    [104, 30],
    [98, 33],
    [111, 32],
    [93, 37],
    [118, 35],
  ]) {
    d('#23244b', x - 2, y - 1, 2, 1)
    d('#23244b', x, y, 1, 1)
    d('#23244b', x + 1, y - 1, 2, 1)
  }
}

const farHill = (x) =>
  86 - R(9 * Math.exp(-(((x - 74) / 26) ** 2)) + 5 * Math.exp(-(((x - 128) / 18) ** 2)) + S(x * 0.21))
const nearHill = (x) => 93 - R(6 * Math.exp(-(((x - 50) / 14) ** 2)) + 2 * S(x * 0.09 + 1) + S(x * 0.31))

function hills({ d, disk }) {
  // The sun is all but gone.
  disk('#ffdc94', 102, 90, 12.4)
  disk('#fff3bb', 102, 90, 9.4)
  for (let x = 0; x < large; x++) d('#9a5f78', x, farHill(x), 1, 40)
  for (let x = 0; x < large; x++) {
    if (Math.abs(x - 102) < 18) d('#e58f6c', x, farHill(x), 1, 1)
    d('#5c4468', x, nearHill(x), 1, 40)
    if (x % 3 && Math.abs(x - 96) < 30) d('#bd6c6c', x, nearHill(x), 1, 1)
  }
  // On the far shore every light she will come to know: the mill, the tower, the arches, a lighthouse.
  d('#4a3b60', 70, 68, 5, 11)
  d('#4a3b60', 71, 66, 3, 2)
  for (let i = -5; i <= 5; i++) {
    d('#4a3b60', 72 + i, 69 + i)
    d('#4a3b60', 72 + i, 69 - i)
  }
  d(peach, 72, 74)
  d('#4a3b60', 126, 71, 3, 12)
  d('#4a3b60', 125, 73, 5, 1)
  d(cream, 127, 72)
  for (let x = 139; x < 158; x += 6) {
    d('#6d4a70', x, 82, 6, 2)
    d('#6d4a70', x, 84, 1, 7)
    d('#6d4a70', x + 1, 84, 1, 1)
    d('#6d4a70', x + 5, 84, 1, 1)
  }
  for (const x of [44, 53, 61, 84, 112, 134]) d(x % 2 ? peach : '#ffb45c', x, nearHill(x) + 2)
}

const shore = 96
const water = ['#e08c68', '#c26f6c', '#9a5c74', '#6d4a74', '#48406e', '#333a68', '#28335f']

function lake({ d }) {
  for (const [i, tone] of water.entries()) d(tone, 0, shore + i * 7, large, large)
  for (let i = 1; i < water.length; i++)
    for (let x = i % 2; x < large; x += 2) {
      const long = 1 + R(speck(x >> 3, i, 26) * 3)
      d(water[i - 1], x, shore + i * 7, 1, long)
    }
  // The far hills once more, head down and pulled long.
  for (let x = 0; x < large; x++)
    if ((x >> 1) % 2 || speck(x >> 2, 3, 27) > 0.5)
      d('#7a4f70', x, shore, 1, R((shore - nearHill(x)) * 0.7))
  // The road of the sun runs straight to the gap.
  for (let y = shore; y < 142; y++) {
    const wide = 3 + (y - shore) * 0.16 + 4 * speck(y, 1, 28)
    const x = 100 - (y - shore) * 0.07 + R(3 * S(y * 1.7))
    if (y % 2 === 0 || y < shore + 8) d(y < shore + 14 ? '#ffdc94' : '#f3a765', x - wide, y, 2 * wide, 1)
    if (y % 3 === 0) d(cream, x - wide * 0.4, y, wide * 0.8, 1)
  }
  for (let i = 0; i < 46; i++) {
    const y = shore + 3 + R(speck(i, 1, 29) * 42)
    const x = R(speck(i, 2, 29) * large)
    d(speck(i, 3, 29) > 0.5 ? '#5d6fa4' : '#dd8564', x, y, 2 + R(speck(i, 4, 29) * 6), 1)
  }
}

function bridge({ d, line }) {
  const deck = (x) => 119 + R(4 * S(((x - 26) / 112) * Math.PI))
  const wood = '#3a2a45'
  for (let x = 28; x <= 136; x += 18) {
    const y = deck(x)
    d(wood, x, y - 12, 2, 24)
    d('#c0705a', x, y - 12, 1, 12)
    // In the water the post stands on itself.
    for (let v = 0; v < 9; v += 2) d('#33284c', x + (v % 4 ? 1 : 0), y + 13 + v, 2, 1)
  }
  for (let x = 26; x <= 140; x++) {
    const y = deck(x)
    d(wood, x, y, 1, 3)
    d(x % 5 === 0 ? '#7b4350' : '#dc8a5c', x, y, 1, 1)
  }
  for (let x = 28; x < 136; x += 18) {
    const [a, z] = [deck(x) - 11, deck(x + 18) - 11]
    for (let u = 0; u <= 18; u++)
      d(wood, x + u, a + R(((z - a) * u) / 18 + 4 * S((u / 18) * Math.PI)), 1, 1)
  }
  // A lamp for every second post.
  for (let x = 46; x < 136; x += 36) {
    const y = deck(x) - 16
    d(wood, x - 1, y - 1, 4, 5)
    d('#ffe2a0', x, y, 2, 3)
    d('#ffb45c', x - 2, y + 21, 5, 1)
    d('#ffb45c', x - 1, y + 25, 3, 1)
  }
  // A heron stands in the shallows and thinks.
  const [u, v] = [48, 129]
  line('#8f87a6', u, v + 4, u, v + 13)
  line('#8f87a6', u + 2, v + 4, u + 3, v + 9)
  d('#cfc3c4', u - 5, v + 1, 9, 3)
  d('#cfc3c4', u - 3, v, 7, 5)
  d('#8f87a6', u - 6, v + 2, 7, 2)
  line('#cfc3c4', u + 4, v + 1, u + 6, v - 4)
  line('#cfc3c4', u + 6, v - 4, u + 5, v - 9)
  d('#f4e6d8', u + 4, v - 11, 3, 3)
  d('#23244b', u + 2, v - 11, 3, 1)
  d(peach, u + 7, v - 10, 5, 1)
}

function cabin(b) {
  const { d } = b
  // The bank it stands on.
  for (let x = 126; x < large; x++) {
    const y = 130 - R(13 * Math.min(1, (x - 126) / 26)) + R(S(x * 0.4))
    d('#2c2a4a', x, y, 1, 70)
    d(x % 3 ? '#8a5a5c' : '#c0705a', x, y, 1, 1)
  }
  d('#2b2140', 145, 87, 40, 32)
  for (let y = 0; y < 6; y++) {
    d('#5d3a4c', 146, 88 + y * 5, 38, 4)
    d('#8b4f50', 146, 88 + y * 5, 38, 1)
    d('#3b2a44', 146 + ((y * 13) % 30), 89 + y * 5, 1, 3)
  }
  // The roof, one row of shingles over the other.
  for (let j = 0; j < 20; j++) {
    const half = 6 + R(j * 0.94)
    d('#2b2140', 165 - half - 1, 68 + j, 2 * half + 3, 1)
    d(j % 4 === 3 ? '#3b2a44' : '#7b4350', 165 - half, 68 + j, 2 * half + 1, 1)
    if (j % 4 === 0) d('#c0705a', 165 - half, 68 + j, half, 1)
  }
  d('#2b2140', 174, 60, 8, 16)
  d('#8b4f50', 175, 62, 6, 13)
  d('#c0705a', 175, 62, 2, 13)
  d('#2b2140', 173, 59, 10, 2)
  // Smoke that takes its time, up past the clouds.
  for (let i = 0; i < 44; i++) {
    const wide = 2 + i * 0.13
    const x = 178 + 4.6 * S(i * 0.21) - i * 0.12
    const tone = i < 14 ? '#b07f83' : i < 30 ? '#8b6684' : '#5d4f7c'
    if (i % 5 !== 4) d(tone, x - wide / 2, 57 - i, wide, 1)
  }
  // Two windows and the door, and somebody has left the lamp on.
  for (const [x, y, w, h] of [
    [150, 95, 11, 11],
    [172, 95, 9, 11],
  ]) {
    d('#2b2140', x - 1, y - 1, w + 2, h + 2)
    d('#ffb45c', x, y, w, h)
    d('#ffe2a0', x + 1, y + 1, w - 4, h - 5)
    d('#6d3945', x + (w >> 1), y, 1, h)
    d('#6d3945', x, y + (h >> 1), w, 1)
  }
  d('#2b2140', 163, 98, 8, 20)
  d('#a5524f', 164, 99, 6, 19)
  d('#dc7145', 164, 99, 1, 19)
  d(peach, 168, 108)
  d('#ffb45c', 161, 66 + 13, 7, 6)
  d('#6d3945', 164, 79, 1, 6)
  // Its light falls down the bank.
  for (let i = 0; i < 22; i++)
    d(i % 3 ? '#a4605a' : '#dd8564', 147 + R(speck(i, 1, 30) * 34), 120 + (i % 7), 4, 1)
}

function pines({ d }) {
  const tree = (x, foot, tall, tone, light) => {
    d('#241d3a', x - 1, foot - tall, 3, tall)
    for (let row = 0; row < tall * 0.86; row++) {
      const step = (row % 9) / 9
      const half = R((row / tall) * tall * 0.2 + step * (2 + row * 0.075) + speck(row, x, 31) * 1.6)
      d(tone, x - half, foot - tall + row, 2 * half + 1, 1)
      // The west side still has some of the evening.
      if (row % 9 > 5) d(light, x + half - 2 - R(step * 3), foot - tall + row, 3, 1)
    }
  }
  tree(188, 122, 70, '#33294f', '#7b4a62')
  tree(136, 126, 43, '#3a2d52', '#965a62')
  tree(5, 142, 104, '#262343', '#5b3f62')
  tree(19, 136, 78, '#2d284a', '#7b4a62')
  tree(33, 139, 53, '#352c50', '#a4605a')
  // The near bank comes round on the left.
  for (let x = 0; x < 46; x++) {
    const y = 127 + R((x / 46) ** 2 * 15 + S(x * 0.5))
    d('#2c2a4a', x, y, 1, 40)
    if (x % 3) d('#6d4a62', x, y, 1, 1)
  }
}

function bank({ d }) {
  for (let x = 0; x < large; x++) {
    const y = 143 + R(2 * S(x * 0.05 + 1) + 1.2 * S(x * 0.23)) + (x > 60 && x < 130 ? 1 : 0)
    // Nearer to the fire the grass is brighter.
    const near = Math.abs(x - 96)
    d('#4b3350', x, y, 1, 60)
    d(near < 62 ? '#bf7161' : '#8a5060', x, y, 1, 1)
    d('#6a4050', x, y + 13 + (near >> 4), 1, 60)
    d('#96553f', x, y + 25 + (near >> 3), 1, 60)
    d('#c9743f', x, y + 37 + (near >> 2), 1, 60)
  }
  for (let i = 0; i < 150; i++) {
    const x = R(speck(i, 1, 32) * large)
    const y = 148 + R(speck(i, 2, 32) * 40)
    const near = Math.hypot(x - 96, (y - 196) * 1.4)
    const tall = 2 + R(speck(i, 3, 32) * 3)
    d(near < 40 ? '#ffcc87' : near < 75 ? '#e08c50' : '#8a5060', x, y - tall, 1, tall)
    if (i % 3 === 0) d(near < 60 ? '#ffcc87' : '#a45658', x + 1, y - tall, 1, 1)
  }
}

// Seen from the fire: backs, mostly, and the light on them. `x` is the middle, `tall` from foot to hair.
const people = [
  { x: 9, y: 166, tall: 27, coat: '#5d6fa4', hair: '#fce2bb', hat: 'wide' },
  { x: 19, y: 172, tall: 21, coat: '#a5524f', hair: '#a5524f', hat: 'lamp' },
  { x: 28, y: 165, tall: 29, coat: '#3f5a6b', hair: '#52405e', has: 'pole' },
  { x: 37, y: 173, tall: 23, coat: '#c9a45a', hair: '#fce2bb', hat: 'veil' },
  { x: 47, y: 167, tall: 25, coat: '#704a78', hair: '#dc7145' },
  { x: 55, y: 175, tall: 17, coat: '#d2854d', hair: '#f3bd6b', has: 'net' },
  { x: 63, y: 168, tall: 28, coat: '#2f6b6a', hair: '#fce2bb', hat: 'high' },
  { x: 73, y: 173, tall: 24, coat: '#8a4a5a', hair: '#52405e', hat: 'scarf' },
  { x: 82, y: 167, tall: 22, coat: '#6b7a4a', hair: '#f3bd6b' },
  { x: 111, y: 168, tall: 26, coat: '#b5604a', hair: '#fce2bb', hat: 'cap' },
  { x: 120, y: 174, tall: 20, coat: '#4a5a8a', hair: '#dc7145', hat: 'post', has: 'bag' },
  { x: 129, y: 167, tall: 30, coat: '#5b4a68', hair: '#52405e' },
  { x: 138, y: 173, tall: 24, coat: '#2f7f97', hair: '#a5524f', hat: 'round' },
  { x: 146, y: 173, tall: 24, coat: '#a8664e', hair: '#ac8a8a' },
  { x: 156, y: 166, tall: 27, coat: '#e0a85a', hair: '#52405e', hat: 'wide' },
  { x: 165, y: 172, tall: 22, coat: '#7b4a62', hair: '#f3bd6b', hat: 'scarf' },
  { x: 174, y: 167, tall: 28, coat: '#46618a', hair: '#fce2bb', has: 'pole' },
  { x: 184, y: 173, tall: 23, coat: '#a45658', hair: '#863d49', hat: 'round' },
]

function hatOf({ d }, hat, x, top) {
  if (hat === 'wide') {
    d('#8a5a3c', x - 5, top + 1, 11, 1)
    d('#c08a50', x - 2, top - 1, 5, 2)
  } else if (hat === 'lamp') {
    d('#c9a45a', x - 3, top - 1, 7, 3)
    d(cream, x + 3, top, 2, 2)
  } else if (hat === 'veil') {
    d('#e6cf9a', x - 5, top, 11, 1)
    d('#e6cf9a', x - 3, top - 1, 7, 1)
    d('#cbb086', x - 4, top + 1, 9, 6)
  } else if (hat === 'high') {
    d('#23244b', x - 4, top + 1, 9, 1)
    d('#33375f', x - 2, top - 4, 5, 5)
    d('#c0705a', x - 2, top, 5, 1)
  } else if (hat === 'cap') {
    d('#6b7a4a', x - 3, top - 1, 7, 3)
    d('#8f9a5a', x - 3, top - 1, 5, 1)
  } else if (hat === 'post') {
    d('#33375f', x - 3, top - 1, 7, 3)
    d(peach, x - 3, top + 1, 7, 1)
  } else if (hat === 'round') {
    d('#d8a06a', x - 3, top - 1, 7, 2)
    d('#d8a06a', x - 2, top - 2, 5, 1)
  }
}

function person(b, one) {
  const { d, line } = b
  const { x, y, tall, coat, hair, hat, has } = one
  const top = y - tall
  const neck = top + 7
  const low = y - 5
  // A dark edge first, so that nobody is lost in his neighbour.
  d('#2b2140', x - 4, top + 1, 9, 7)
  d('#2b2140', x - 5, neck, 11, low - neck + 1)
  d('#2b2140', x - 4, low, 9, 6)
  // Long shadows run away from the fire.
  d('#4b3350', x - 4, y, 9, 1)
  d(coat, x - 4, neck + 1, 9, low - neck - 1)
  d(coat, x - 3, neck, 7, 1)
  d('#2b2140', x, low - 4, 1, 4)
  d('#33284c', x - 3, low, 3, 5)
  d('#33284c', x + 1, low, 3, 5)
  // The side towards the fire is warm.
  const side = x < 96 ? 1 : -1
  d('#ffb870', x + 4 * side, neck + 1, 1, low - neck - 1)
  d(coat, x + 3 * side, neck + 1, 1, low - neck - 1)
  d(hair, x - 3, top + 1, 7, 6)
  d(hair, x - 2, top, 5, 1)
  d('#ffd9a0', x + 3 * side, top + 2, 1, 4)
  hatOf(b, hat, x, top)
  if (hat === 'scarf') {
    d('#dc7145', x - 4, neck - 1, 9, 2)
    d('#dc7145', x - 3 * side, neck + 1, 2, 7)
  }
  if (has === 'pole') line('#c08a50', x - 6 * side, y, x - 6 * side, top - 6)
  if (has === 'net') {
    line('#c08a50', x + 6 * side, y - 1, x + 6 * side, top - 6)
    d('#e6cf9a', x + 6 * side - 2, top - 10, 5, 1)
    d('#e6cf9a', x + 6 * side - 2, top - 10, 1, 5)
    d('#e6cf9a', x + 6 * side + 2, top - 10, 1, 5)
  }
  if (has === 'bag') {
    line('#6d3945', x - 3, neck + 1, x + 4, low - 5)
    d('#6d3945', x + 2, low - 6, 6, 6)
    d('#a8664e', x + 2, low - 6, 6, 2)
    d(cream, x + 4, low - 8, 3, 2)
  }
}

function fire({ d, disk }) {
  for (const [r, tone] of /** @type {[number, string][]} */ ([
    [27.4, '#d9803f'],
    [19.4, '#f0a04c'],
    [12.4, '#ffc66b'],
  ]))
    disk(tone, 96, 193, r, r * 0.55)
  for (let i = 0; i < 9; i++) {
    const tall = 9 + R(9 * S(((i + 0.5) / 9) * Math.PI)) + (i % 2 ? 3 : 0)
    d('#e5653f', 92 + i, 191 - tall, 1, tall)
    d('#ffb45c', 92 + i, 191 - R(tall * 0.66), 1, R(tall * 0.66))
    if (i > 1 && i < 7) d('#fff3bb', 92 + i, 191 - R(tall * 0.34), 1, R(tall * 0.34))
  }
  d('#3b2433', 84, 189, 25, 3)
  d('#a45658', 86, 189, 9, 1)
  d('#a45658', 99, 189, 8, 1)
  for (const [x, y] of [
    [94, 168],
    [99, 161],
    [97, 153],
    [92, 158],
    [101, 170],
    [98, 146],
  ])
    d('#ffcc87', x, y)
}

/** The whole picture, 192 by 192. */
export function paintLarge(b) {
  evening(b)
  clouds(b)
  hills(b)
  lake(b)
  pines(b)
  cabin(b)
  bridge(b)
  bank(b)
  for (const one of [...people].sort((a, z) => a.y - z.y)) person(b, one)
  fire(b)
}

// ---- the small one ----

/** The same as it hangs on the wall, 48 by 48: not made smaller but painted again. */
export function paintSmall({ d }) {
  for (const [i, tone] of [
    '#23244b',
    '#30305c',
    '#4a3b69',
    '#6d4a70',
    '#965a72',
    '#bd6c6c',
    '#e58f64',
    '#ffc27a',
  ].entries())
    d(tone, 0, i * 3, 48, 48)
  for (const [x, y] of [
    [4, 2],
    [15, 1],
    [25, 3],
    [34, 1],
    [19, 7],
    [30, 6],
    [11, 6],
  ])
    d(cream, x, y)
  d(cream, 40, 2, 2, 4)
  d(cream, 39, 3, 1, 2)
  d('#c97a78', 14, 11, 12, 1)
  d('#7d5278', 16, 10, 9, 1)
  d('#ec9c74', 28, 14, 10, 1)
  d('#ffbc80', 8, 16, 9, 1)
  // Hills, the sun, the lake.
  d('#fff3bb', 23, 21, 5, 3)
  d('#ffdc94', 24, 20, 3, 1)
  for (let x = 0; x < 48; x++) {
    const y = 22 - R(2.4 * Math.exp(-(((x - 17) / 6) ** 2)) + Math.exp(-(((x - 33) / 4) ** 2)))
    d(Math.abs(x - 25) < 3 ? '#bd6c6c' : '#7a4f70', x, Math.abs(x - 25) < 3 ? 23 : y, 1, 4)
  }
  d('#4a3b60', 17, 17, 1, 3)
  d('#4a3b60', 16, 17, 3, 1)
  d('#4a3b60', 31, 18, 1, 3)
  d(peach, 31, 18)
  for (const [i, tone] of ['#dd8564', '#b0686e', '#6d4a74', '#3d3d6b', '#28335f'].entries())
    d(tone, 0, 24 + i * 2, 48, 24)
  for (let y = 24; y < 36; y++)
    if (y % 2 === 0 || y < 27) d(y < 29 ? '#ffdc94' : '#f3a765', 24 - (y % 3), y, 3, 1)
  // Pines, and the cabin with its lamp.
  for (const [x, top, foot, wide] of [
    [1, 9, 36, 3],
    [5, 15, 35, 3],
    [9, 22, 35, 2],
    [47, 14, 30, 2],
    [34, 21, 31, 2],
  ])
    for (let y = top; y < foot; y++) {
      const half = R(((y - top) / (foot - top)) * wide + ((y - top) % 3) * 0.4)
      d('#2a2546', x - half, y, 2 * half + 1, 1)
    }
  d('#2c2a4a', 32, 30, 16, 8)
  d('#8a5a5c', 34, 30, 14, 1)
  d('#5d3a4c', 37, 22, 10, 8)
  for (let j = 0; j < 5; j++) d(j ? '#7b4350' : '#c0705a', 40 - j, 17 + j, 4 + 2 * j, 1)
  d('#8b4f50', 44, 15, 2, 4)
  for (const [x, y] of [
    [45, 13],
    [44, 12],
    [44, 10],
    [45, 9],
    [44, 7],
  ])
    d('#8b6684', x, y, 1, 1)
  d('#ffb45c', 38, 24, 3, 3)
  d('#ffe2a0', 38, 24, 2, 2)
  d('#ffb45c', 44, 24, 2, 3)
  d('#dc7145', 42, 25, 1, 5)
  // The bridge.
  for (let x = 7; x < 36; x++) {
    const y = 30 + R(S(((x - 7) / 28) * Math.PI))
    d('#3a2a45', x, y, 1, 1)
    d('#dc8a5c', x, y - 1, 1, 1)
    if (x % 5 === 2) d('#3a2a45', x, y - 3, 1, 6)
    if (x % 10 === 2) d('#ffe2a0', x, y - 4, 1, 1)
  }
  // The bank, and everybody on it.
  for (let x = 0; x < 48; x++) {
    const near = Math.abs(x - 24)
    d('#6a4050', x, 36, 1, 12)
    d(near < 15 ? '#bf7161' : '#8a5060', x, 36, 1, 1)
    d('#96553f', x, 42 + (near >> 3), 1, 6)
    d('#c9743f', x, 45 + (near >> 3), 1, 6)
  }
  for (const [i, { x, tall, coat, hair }] of people.entries()) {
    const u = R(x / 4.2) + (x > 96 ? 1 : 0)
    const foot = 42 + (i % 2)
    const high = R(tall / 4.6)
    d('#2b2140', u, foot, 1, 1)
    d(coat, u, foot - high + 1, 1, high - 1)
    d(hair, u, foot - high, 1, 1)
  }
  d('#f0a04c', 21, 46, 7, 2)
  d('#e5653f', 23, 43, 3, 4)
  d('#ffb45c', 23, 44, 2, 3)
  d('#fff3bb', 24, 45, 1, 2)
}
