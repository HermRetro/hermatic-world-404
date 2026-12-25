import { drift } from '../../kit/paint/raster.js'
import { gravel, ink, plaster, water } from '../look/tones.js'
import { inSea } from './piece.js'

// What has fallen into the tank in the course of the years, and was never as large as it is here.
/** A marble. There is a thread of light in it, and nobody knows how that was done. */
const marble = inSea(
  76,
  74,
  ({ d, disk }) => {
    const [x, y, r] = [38, 36, 34]
    disk(ink, x, y, r + 1)
    disk('#17505f', x, y, r)
    // The twist inside: two ribbons round one another.
    for (let v = -r + 3; v < r - 2; v++) {
      const half = Math.sqrt(r * r - v * v) - 3
      for (const [turn, tone] of /** @type {[number, string][]} */ ([
        [0, '#d98a86'],
        [2.1, '#ffcc87'],
        [4.2, '#5fb3ae'],
      ])) {
        const u = half * 0.62 * Math.sin(v * 0.085 + turn)
        const wide = 3 + 4 * Math.abs(Math.cos(v * 0.085 + turn))
        d(tone, x + u - wide / 2, y + v, wide, 1)
      }
    }
    for (let n = 0; n < 60; n++) {
      const a = 2.4 + (n / 60) * 1.7
      d('#2f7f97', x + (r - 3) * Math.cos(a), y - (r - 3) * Math.sin(a), 2, 2)
    }
    disk('#e8fff0', x - 13, y - 17, 6, 4)
    disk('#e8fff0', x - 20, y - 8, 2, 3)
    for (let n = 0; n < 8; n++) d(gravel[1 + (n % 4)], 14 + n * 6, 70 + (n % 2), 6, 4)
  },
  { light: { x: 0, y: -36, radius: 62, color: 0xffb08a, power: 0.45 } },
)

/** A coin, on its edge. Nobody has ever wished for anything here, it only fell. */
const coin = inSea(52, 56, ({ d, disk }, w, h) => {
  disk(ink, 25, 27, 24, 26)
  disk('#7d5a3c', 26, 27, 23, 25)
  disk('#c9964c', 23, 27, 21, 25)
  disk('#a8743c', 23, 27, 17, 21)
  // On it a fish wears a crown.
  disk('#e6b86c', 21, 29, 9, 6)
  for (let n = 0; n < 7; n++) d('#e6b86c', 30 + n, 29 - n, 1, 2 * n + 1)
  d(ink, 16, 27, 2, 2)
  for (const u of [15, 19, 23]) d('#e6b86c', u, 18, 2, 5)
  d('#e6b86c', 15, 21, 10, 2)
  for (let n = 0; n < 16; n++) d('#ffdf9a', 5 + n * 0.4, 12 + n * 1.6, 1, 1)
  for (let n = 0; n < 9; n++) d(gravel[(n % 4) + 1], 3 + n * 5, h - 4 - (n % 2), 6, 5)
})

/** A thimble, upside down, and who lives in it has put a curtain up. */
const thimble = inSea(
  40,
  46,
  ({ d, disk }, w, h) => {
    for (let v = 0; v < 40; v++) {
      const half = 10 + v * 0.18
      d(ink, 20 - half - 1, h - 41 + v, 2 * half + 2, 1)
      d('#8a9aa8', 20 - half, h - 41 + v, 2 * half, 1)
      d('#c7d6d2', 20 - half, h - 41 + v, 4, 1)
      d('#5b6c80', 20 + half - 4, h - 41 + v, 4, 1)
      if (v > 6 && v < 34 && v % 4 === 0)
        for (let u = -half + 3; u < half - 2; u += 4)
          d('#4a5a70', 20 + u + ((v / 4) % 2) * 2, h - 41 + v, 1, 1)
    }
    disk(ink, 20, h - 41, 11, 4)
    d(ink, 13, h - 17, 14, 17)
    d(ink, 15, h - 20, 10, 4)
    d('#ffcc87', 14, h - 15, 12, 15)
    for (const u of [14, 21]) d('#9f514b', u, h - 15, 4, 12)
    d('#73303a', 13, h - 17, 14, 2)
  },
  { light: { x: 0, y: -8, radius: 26, color: 0xffcc87, power: 0.5 } },
)

/** Half a comb. The small fish use it as a railing. */
const comb = inSea(94, 40, ({ d }, w, h) => {
  for (let n = 0; n < 12; n++) {
    const x = 5 + n * 7
    const long = n === 4 || n === 9 ? 12 : 28
    d(ink, x - 1, h - long - 1, 6, long + 1)
    d('#a4566a', x, h - long, 4, long)
    d('#d98a86', x, h - long, 1, long)
  }
  d(ink, 2, h - 40, 86, 15)
  d('#a4566a', 3, h - 39, 84, 13)
  d('#ffc4a8', 3, h - 39, 84, 2)
  d('#694459', 3, h - 28, 84, 2)
  for (let n = 0; n < 6; n++) d(ink, 86 - (n % 2) * 3, h - 40 + n * 2.5, 6, 3)
})

/** A rider of tin, or of what is left of one. He still rides at something. */
const rider = inSea(58, 66, ({ d, disk, line }, w, h) => {
  const [low, mid, high] = ['#33506a', '#6f8c98', '#b7cfc8']
  d(ink, 8, h - 5, 44, 5)
  d('#3f8f6a', 9, h - 4, 42, 3)
  for (const [x, lean] of [
    [17, -4],
    [22, 3],
    [38, -3],
    [42, 6],
  ]) {
    line(ink, x, h - 24, x + lean, h - 5, 5)
    line(mid, x + 1, h - 24, x + 1 + lean, h - 6, 2)
  }
  disk(ink, 30, h - 28, 17, 9)
  disk(mid, 30, h - 28, 15, 7)
  disk(high, 28, h - 31, 11, 2)
  line(ink, 42, h - 32, 49, h - 47, 8)
  line(mid, 43, h - 32, 50, h - 46, 5)
  d(ink, 46, h - 52, 12, 9)
  d(mid, 47, h - 51, 10, 6)
  line(low, 13, h - 30, 7, h - 18, 3)
  d(ink, 23, h - 52, 13, 20)
  d('#9f514b', 24, h - 51, 11, 17)
  d(plaster[3], 24, h - 44, 11, 2)
  // His head has come off, and a snail sits there instead.
  disk(ink, 29, h - 57, 7)
  disk('#c5925a', 29, h - 57, 5)
  disk('#8a5a4c', 30, h - 57, 2)
  d('#e6d2a8', 21, h - 54, 5, 3)
  d('#e6d2a8', 20, h - 58, 1, 4)
  line(ink, 34, h - 46, 54, h - 58, 2)
  line(high, 34, h - 46, 54, h - 58, 1)
})

/** What the filter could not swallow: a plug with its chain. If somebody ever pulls the other one! */
const plug = inSea(64, 34, ({ d, disk }, w, h) => {
  disk(ink, 18, h - 9, 17, 9)
  disk('#4a5a70', 18, h - 9, 15, 7)
  disk('#6f8c98', 17, h - 12, 12, 3)
  d(ink, 14, h - 23, 9, 8)
  d('#c9964c', 15, h - 22, 7, 5)
  for (let n = 0; n < 9; n++) {
    const y = h - 20 + 14 * Math.min(1, n / 5) + drift(n, 2, 5) * 2
    disk(ink, 24 + n * 4, y, 3, 2)
    disk(n % 2 ? '#8fb0a8' : water[4], 24 + n * 4, y, 1)
  }
})

export const sunk = [
  marble(66, 57),
  coin(110, 57),
  thimble(70, 57),
  comb(87, 57),
  rider(162, 57),
  plug(124, 57),
  // One of each upstairs, where the light falls on it.
  coin(68, 37),
  thimble(157, 37),
]
