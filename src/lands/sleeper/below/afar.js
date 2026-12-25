import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { cream, ink, peach } from '../../../art/brush.js'
import { plain } from '../../kit/paint/raster.js'
import { pieces } from '../country/pieces.js'
import { sheet } from '../country/sheet.js'
import { tall, wide } from '../country/size.js'

// The train as it is from so far away that all of it fits into one look: ten carriages of fifty pixels, in every
// one the people who live in it, and the country as it is, a ring of pictures.
export const carriage = 50
const scale = carriage / wide
const high = Math.round(tall * scale)

const small = {}
/** A piece of the country, 50 pixels wide: every dot is the mean of what lies under it. */
export function littlePiece(letter) {
  if (small[letter]) return small[letter]
  const full = canvas(wide, tall)
  const from = full.getContext('2d')
  pieces[letter].flat(from, 0, 0)
  const { data } = from.getImageData(0, 0, wide, tall)
  const image = canvas(carriage, high)
  const ctx = plain(image)
  const to = ctx.createImageData(carriage, high)
  for (let y = 0; y < high; y++)
    for (let x = 0; x < carriage; x++) {
      const sum = [0, 0, 0, 0]
      // Every third dot is enough to tell what is there.
      for (let v = Math.floor(y / scale); v < Math.min(tall, (y + 1) / scale); v += 3)
        for (let u = Math.floor(x / scale); u < Math.min(wide, (x + 1) / scale); u += 3) {
          const n = 4 * (v * wide + u)
          if (data[n + 3] < 128) continue
          for (let k = 0; k < 3; k++) sum[k] += data[n + k]
          sum[3]++
        }
      if (sum[3] < 6) continue
      const n = 4 * (y * carriage + x)
      for (let k = 0; k < 3; k++) to.data[n + k] = sum[k] / sum[3]
      to.data[n + 3] = 255
    }
  ctx.putImageData(to, 0, 0)
  return (small[letter] = image)
}

// ---- The carriages

// Roof, wall, foot, from the tail to the front.
const paints = [
  ['#4d5a86', '#8a4650', '#43253a'],
  ['#4d5a86', '#7a4260', '#38203f'],
  ['#f0f6ee', '#7fb6c6', '#3f7f97'],
  ['#4d5a86', '#a45658', '#4b2a3d'],
  ['#b0564e', '#ffcc87', '#a85c50'],
  ['#4d5a86', '#a5643c', '#4b2a3d'],
  ['#4d5a86', '#555073', '#292747'],
  ['#7c4650', '#7c4650', '#3a2233'],
  ['#c9e0b8', '#4f8a78', '#1f4648'],
  ['#8993ae', '#454f78', '#1d2547'],
]
const roof = 6
export const rail = 27

const windows = [6, 17, 28, 39]
const train = sheet(10 * carriage, 44, (b) => {
  const { d, disk } = b
  for (const [n, [top, wall, foot]] of paints.entries()) {
    const x = n * carriage
    d(ink, x + 1, roof, carriage - 2, 18)
    d(wall, x + 2, roof + 3, carriage - 4, 12)
    d(foot, x + 2, roof + 14, carriage - 4, 3)
    d(top, x + 2, roof + 1, carriage - 4, 2)
    // Buffers and wheels.
    d(ink, x - 1, roof + 14, 3, 2)
    for (const u of [8, 13, 36, 41]) {
      disk(ink, x + u, rail - 2, 2)
      d('#8993ae', x + u, rail - 2)
    }
  }
  // What makes each of them out against the evening.
  const at = (n) => n * carriage
  d(ink, at(0) + 8, 1, 3, 6)
  d('#c57351', at(0) + 9, 2, 1, 5)
  for (const [u, v, w, h, tone] of /** @type {[number, number, number, number, string][]} */ ([
    [8, 2, 9, 5, '#a85c50'],
    [18, 3, 7, 4, '#5f8a86'],
    [26, 0, 10, 7, '#7a4260'],
    [37, 3, 6, 4, '#c99a5c'],
  ])) {
    d(ink, at(7) + u - 1, v - 1, w + 2, h + 1)
    d(tone, at(7) + u, v, w, h)
  }
  for (let v = 0; v < 6; v++) d(v % 2 ? '#b0564e' : '#8a4148', at(4) + 9 + v, roof - v, 32 - 2 * v, 1)
  d(ink, at(4) + 30, roof - 6, 4, 5)
  d('#a85c50', at(4) + 31, roof - 5, 2, 4)
  for (let u = 6; u < 46; u += 6) d('#2f6b5f', at(8) + u, roof + 1, 1, 2)
  d(ink, at(9) + 38, 0, 6, 7)
  d('#c57351', at(9) + 39, 1, 4, 6)
  d(peach, at(9) + 38, 0, 6, 1)
  d(ink, at(9) + 48, roof + 6, 4, 10)
  d('#d4a27c', at(9) + 48, roof + 7, 3, 1)
})

// ---- Somebody in every window

// Coat, head, and what one knows them by from so far off.
const folk = {
  owl: ['#41608a', '#c9a27c', (d, x, y) => (d('#41608a', x - 2, y - 3, 5, 1), d(cream, x, y - 1))],
  toad: ['#7a4260', '#7f9a62', (d, x, y) => d('#7f9a62', x - 2, y - 2, 5, 1)],
  mouse: ['#c75b55', '#a89a9c', (d, x, y) => (d('#a89a9c', x - 2, y - 3), d('#a89a9c', x + 1, y - 3))],
  sheep: ['#e8dcc9', '#4b3c52', (d, x, y) => d('#fff3e0', x - 1, y - 3, 3, 1)],
  cold: ['#5a7f9a', '#e8eef0', (d, x, y) => d('#ed965b', x + 1, y - 1, 2, 1)],
  post: ['#5f8a86', '#d9a98c', (d, x, y) => d('#5a3158', x - 2, y - 3, 4, 1)],
  bear: ['#a85c50', '#8a5c44', (d, x, y) => (d('#8a5c44', x - 2, y - 3), d('#8a5c44', x + 1, y - 3))],
  marten: ['#3f7f7a', '#c58a5c', (d, x, y) => d('#5c344a', x - 1, y - 3, 1, 1)],
  mole: ['#4b3c52', '#3a2a3a', (d, x, y) => d('#f0a0a8', x + 1, y - 1)],
  tall: ['#5f6aa0', '#c9a27c', (d, x, y) => d('#c9a27c', x - 1, y - 4, 3, 2)],
  cal: ['#4a6a72', '#d9a98c', (d, x, y) => d('#c75b55', x - 2, y - 3, 4, 1)],
  wyn: ['#dca440', '#c98a6c', (d, x, y) => d('#5c344a', x - 2, y - 3, 4, 2)],
}
const seats = [
  ['owl', null, null, 'owl'],
  ['toad', 'mouse', 'sheep', 'mouse'],
  [null, 'cold', null, null],
  [null, 'post', null, 'mouse'],
  ['post', null, 'toad', null],
  ['marten', 'bear', null, 'mouse'],
  ['mole', null, 'tall', 'sheep'],
  [null, 'mouse', null, 'cold'],
  ['cal', null, 'wyn', null],
  ['mole', null, null, 'cal'],
]

function somebody(d, x, y, who, up) {
  const [coat, skin, extra] = folk[who]
  d(coat, x - 2, y + 1, 5, 3)
  d(skin, x - 1, y - 2, 3, 3)
  extra(d, x, y)
  if (up) d(skin, x + 3, y - 2, 1, 4)
}

/**
 * The whole train with its left end at `x` and its roofs at `y`. `glow(n)` says how warmly carriage `n` is lit,
 * 0 to 1, and `waves(n)` whether somebody there has a hand up.
 */
export function wholeTrain({ d, ctx }, x, y, glow, waves) {
  train.flat(ctx, x, y)
  for (let n = 0; n < 10; n++) {
    const left = x + n * carriage
    for (const [m, u] of windows.entries()) {
      d(ink, left + u - 4, y + roof + 4, 9, 9)
      d(glow(n) > 0.6 ? cream : glow(n) > 0.25 ? peach : '#a5643c', left + u - 3, y + roof + 5, 7, 7)
      const who = seats[n][m]
      if (who) somebody(d, left + u, y + roof + 8, who, waves(n))
    }
  }
}

// ---- Who pulls

const skin = ['#242644', '#3a3656', '#555073', '#77708c', '#a9a2c0']
const [long, tallest] = [104, 34]
const spine = (x) => 4 + 13 * Math.abs((x - 60) / 44) ** 2.4
const body = sheet(long, tallest, (b) => {
  const { d, disk } = b
  // Head low, one ear laid back.
  disk(ink, 13, 20, 10, 8)
  disk(ink, 5, 23, 5, 5)
  for (let x = 14; x < 104; x++) {
    const top = Math.round(spine(x))
    const foot = 27 - Math.round(5 * Math.abs((x - 60) / 44) ** 4)
    d(ink, x, top - 1, 1, foot - top + 2)
    d(skin[2], x, top, 1, foot - top)
    d(skin[4], x, top, 1, 1)
    d(skin[3], x, top + 1, 1, 3)
    d(skin[1], x, foot - 4, 1, 4)
    if ((x * 7 + 3) % 11 < 2) d(skin[1], x, top + 5, 1, 9)
  }
  disk(skin[2], 13, 20, 9, 7)
  disk(skin[3], 12, 17, 7, 3)
  disk(skin[2], 5, 23, 4, 4)
  disk(ink, 22, 16, 5, 4)
  disk('#7a4260', 22, 16, 3, 2)
  d(ink, 8, 19, 3, 1)
  for (let x = 40; x < 84; x++) {
    const top = Math.round(spine(x)) - 1
    d('#7a4260', x, top, 1, 16)
    d('#ffc08a', x, top + 2, x % 3 ? 1 : 0, 1)
    d('#ffc08a', x, top + 13, x % 3 ? 1 : 0, 1)
    if (x % 5 < 2) d('#5a3158', x, top + 5, 1, 5)
  }
})
const steps = [
  [24, 0],
  [40, 0.5],
  [74, 0.25],
  [90, 0.75],
]

/** Agnes, her feet at `y`, `x` the middle of her; `phi` is how far the country has gone. */
export function littleAgnes({ d, ctx }, x, y, phi, still) {
  const left = Math.round(x - long / 2)
  const beat = still ? 0.1 : phi / 190
  for (const far of [true, false]) {
    for (const [u, part] of steps) {
      const k = (((beat + part + (far ? 0.4 : 0)) % 1) + 1) % 1
      const down = k < 0.72
      const go = Math.round(7 * ((down ? k / 0.72 : 1 - (k - 0.72) / 0.28) - 0.5))
      const lift = down ? 0 : Math.round(3 * Math.sin(((k - 0.72) / 0.28) * Math.PI))
      const v = left + u + go + (far ? 5 : 0)
      d(ink, v - 5, y - 14 - lift, 10, 14)
      d(skin[far ? 1 : 2], v - 4, y - 14 - lift, 8, 13)
      if (!far) d('#c9b8b0', v - 3, y - 2 - lift, 5, 1)
    }
    if (far) body.flat(ctx, left, y - tallest - 4)
  }
}
