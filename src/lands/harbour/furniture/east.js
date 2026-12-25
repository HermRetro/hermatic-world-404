import { ink } from '../../../art/brush.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { toy } from '../../kit/parts/toy.js'
import { at } from '../../kit/place.js'
import { prompts } from '../../words.js'
import { sail } from '../look/kites.js'
import { pinned } from '../look/flags.js'
import {
  blue,
  brass,
  cup,
  hangs,
  hemp,
  iron,
  jar,
  pale,
  sheet,
  shelf,
  silk,
  slab,
  stands,
  table,
  wood,
} from './carpentry.js'

// The eastern half: what is weighed, what flies, and what still waits for a ship.
const R = Math.round

/** Everything has a number, you too: small pictures on a board, and beside each the rings a balloon would need. */
const numbers = hangs(188, 35, 76, 52, (b, w, h) => {
  slab(b, 2, 4, w - 4, h - 8, ['#1b2344', '#243056', '#9f514b'])
  b.d(ink, 1, 3, w - 2, 2)
  const chalk = '#dfe3da'
  const rings = (x, y, n) => {
    for (let u = 0; u < n; u++) {
      b.d(chalk, x + u * 7, y + 1, 5, 1)
      b.d(chalk, x + u * 7, y + 5, 5, 1)
      b.d(chalk, x + u * 7, y + 2, 1, 3)
      b.d(chalk, x + u * 7 + 4, y + 2, 1, 3)
    }
  }
  // Her: a head with two ears.
  b.disk(chalk, 13, 13, 3)
  b.d(chalk, 9, 11, 2, 4)
  b.d(chalk, 16, 11, 2, 4)
  b.d(chalk, 11, 17, 5, 5)
  rings(22, 13, 1)
  // A crate.
  b.d(chalk, 9, 27, 10, 1)
  b.d(chalk, 9, 36, 10, 1)
  b.d(chalk, 9, 27, 1, 10)
  b.d(chalk, 18, 27, 1, 10)
  b.line(chalk, 10, 28, 17, 35, 1)
  rings(22, 29, 1)
  // A stone.
  b.disk(chalk, 46, 15, 6, 5)
  b.disk('#243056', 47, 16, 4, 3)
  rings(56, 13, 2)
  // A house with smoke. Somebody has written the number out and rubbed it off again.
  b.d(chalk, 41, 31, 11, 1)
  b.line(chalk, 41, 31, 46, 26, 1)
  b.line(chalk, 51, 31, 46, 26, 1)
  b.d(chalk, 42, 31, 1, 7)
  b.d(chalk, 50, 31, 1, 7)
  b.d(chalk, 42, 37, 9, 1)
  for (const [u, v, l] of [
    [56, 29, 10],
    [58, 32, 11],
    [55, 35, 9],
  ])
    b.d('#5b678c', u, v, l, 2)
})

const scales = [
  numbers,
  stands(
    194,
    33,
    42,
    24,
    (b, w, h) => {
      for (const [x, y] of [
        [3, h - 11],
        [22, h - 11],
        [12, h - 21],
      ]) {
        b.disk(ink, x + 8, y + 6, 10, 6)
        b.disk(hemp[1], x + 8, y + 6, 9, 5)
        b.d(hemp[2], x + 2, y + 2, 9, 1)
        b.d(ink, x + 6, y - 2, 5, 3)
      }
    },
    { dx: -4 },
  ),
  // A lamp for the west, where the pails come up.
  at(162, 26, lamp({ look: 'lantern', hang: true, cord: 22 })),
]

/** The cell in the head of the needle: somebody has tried to keep a storm in jars. */
const cell = [
  hangs(
    208,
    15,
    46,
    36,
    (b, w, h) => {
      shelf(b, 1, h - 12, 44)
      for (const [n, x] of [7, 18, 29, 40].entries()) {
        jar(b, x, h - 12, 15, 0.45 + (n % 2) * 0.2, '#4a5fa8')
        b.d(brass[2], x, h - 33, 1, 5)
        b.disk(brass[1], x, h - 34, 1)
      }
    },
    {
      light: { y: -22, radius: 58, power: 0.5, color: 0x8fb4ff },
      live({ x, y }, b, w, t) {
        // A slow glow that goes from jar to jar.
        const n = w.reduced ? 1 : Math.floor(t * 0.8) % 4
        b.d('#dfeeff', R(x) - 18 + n * 11, y - 24, 4, 4)
      },
    },
  ),
  stands(
    210,
    17,
    18,
    34,
    (b, w, h) => {
      // An umbrella that was used for it. Once.
      b.line(ink, 9, 3, 11, h, 2)
      for (const u of [-7, -4, 3, 7]) b.line(iron[2], 9, 5, 9 + u, 15, 1)
      b.d('#33244a', 3, 9, 4, 4)
      b.d(silk[0], 11, 7, 3, 5)
    },
    { dx: -4 },
  ),
]

/** Under the needle, out of the wind: here the kites are glued. */
const workshop = [
  stands(
    212,
    35,
    58,
    40,
    (b, w, h) => {
      table(b, 29, h, 54, 19)
      const top = h - 19
      sail(b, 20, top - 9, 14, 9, 8, 0, ['#ead9b4', '#cfc6b4', '#ead9b4', silk[2]])
      slab(b, 39, top - 7, 8, 7, blue)
      b.line(wood[2], 42, top - 7, 47, top - 17, 1)
      b.disk(ink, 52, top - 4, 4)
      b.disk(silk[1], 52, top - 4, 3)
      // Canes under the table.
      for (const v of [5, 3]) b.d(hemp[2], 10, h - v - 3, 38, 1)
    },
    { dx: 2 },
  ),
  hangs(
    208,
    35,
    34,
    38,
    (b) => {
      b.d(iron[2], 15, 0, 3, 3)
      sail(b, 16, 17, 13, 14, 18, 3, [blue[1], '#ead9b4', '#ead9b4', blue[1]])
    },
    { dy: -2 },
  ),
  at(210, 35, lamp({ look: 'storm', dx: -10 })),
]

/** Out of the wind and a long way from everybody. */
const windShelf = [
  stands(
    206,
    23,
    34,
    28,
    (b, w, h) => {
      b.line(ink, 5, h - 1, 26, h - 24, 3)
      b.line(ink, 28, h - 1, 9, h - 15, 3)
      b.line(wood[1], 5, h - 1, 26, h - 24, 1)
      b.line(wood[1], 28, h - 1, 9, h - 15, 1)
      for (let u = 0; u < 19; u++) {
        const v = R(6 * Math.sin((u / 19) * Math.PI) - u * 0.95)
        b.d(ink, 8 + u, h - 9 + v, 1, 4)
        b.d(Math.floor(u / 3) % 2 ? silk[1] : '#ead9b4', 8 + u, h - 8 + v, 1, 2)
      }
    },
    { dx: -4 },
  ),
  at(
    204,
    23,
    toy({
      id: 'shelf-telescope',
      w: 26,
      h: 36,
      layer: -2,
      word: prompts.look,
      lasts: 2.4,
      // Down there, small as a crumb, is a chimney she knows.
      does: (it, w) => void w.glance(it.x - 420, it.y + 260, 2.2),
      paint(b, x, y) {
        for (const u of [-8, 0, 8]) b.line(ink, x, y - 20, x + u, y - 1, 2)
        for (let n = 0; n < 24; n++) {
          const v = y - 28 + R(n * 0.35)
          const r = n > 17 ? 4 : 3
          b.d(ink, x + 11 - n, v - r - 1, 1, 2 * r + 2)
          b.d(brass[1], x + 11 - n, v - r, 1, 2 * r)
          b.d(brass[2], x + 11 - n, v - r, 1, 1)
        }
        b.d(silk[1], x - 3, y - 22, 4, 8)
      },
    }),
  ),
]

/** The Quay. What is left of a feast: the kiosk, the ring for whoever falls in, and one string of flags. */
const quay = [
  // Where the way from the Bilge comes in, the wall is held by a post.
  stands(
    203,
    55,
    14,
    72,
    (b, w, h) => {
      slab(b, 3, 3, 8, h - 3, wood)
      slab(b, 0, 1, 14, 5, wood)
    },
    { dx: -8 },
  ),
  stands(208, 55, 52, 62, (b, w, h) => {
    slab(b, 5, 12, 42, h - 12, blue)
    for (let u = 13; u < 46; u += 8) b.d(blue[0], u, 30, 1, h - 31)
    // The awning, and the shutter that is down.
    for (let u = 0; u < 50; u++) {
      const tone = Math.floor(u / 5) % 2 ? '#ead9b4' : silk[1]
      b.d(ink, 1 + u, 4, 1, 12)
      b.d(tone, 1 + u, 5, 1, 9 + (u % 5 < 3 ? 1 : 0))
    }
    slab(b, 11, 18, 30, 15, wood)
    for (let v = 21; v < 32; v += 3) b.d(wood[0], 11, v, 30, 1)
    slab(b, 7, 34, 38, 3, wood)
    sheet(b, 17, 41, 16, 14, '#fff3bb')
  }),
  hangs(
    217,
    51,
    26,
    30,
    (b) => {
      b.d(ink, 12, 0, 2, 5)
      for (let n = 0; n < 60; n++) {
        const a = (n * Math.PI) / 30
        b.d(ink, 12 + Math.cos(a) * 10 - 2, 15 + Math.sin(a) * 10 - 2, 6, 6)
      }
      for (let n = 0; n < 60; n++) {
        const a = (n * Math.PI) / 30
        b.d(n % 15 < 7 ? silk[2] : pale[2], 12 + Math.cos(a) * 10 - 1, 15 + Math.sin(a) * 10 - 1, 4, 4)
      }
    },
    { dx: 8, dy: -10, era: 'now' },
  ),
  // It once went on for the whole wall: SHIP WHERE, SHIP WHERE.
  hangs(
    222,
    49,
    130,
    26,
    (b, w) => {
      const y = (u) => 1 + R(9 * Math.sin((u / w) * Math.PI))
      for (let u = 0; u < w; u++) b.d(hemp[1], u, y(u), 1, 1)
      for (const [n, word] of ['ship', 'where', '', 'where', 'ship', ''].entries()) {
        const u = 6 + n * 21
        if (word) pinned(b, word, u, y(u + 7) + 2)
        else b.d(silk[0], u + 3, y(u + 3) + 1, 3, 4)
        b.d('#11172f66', u, y(u + 7) + 2, 14, 9)
      }
    },
    { dy: 2, era: 'now' },
  ),
  stands(
    200,
    55,
    40,
    30,
    (b, w, h) => {
      for (const [x, tall] of [
        [2, 20],
        [21, 17],
      ]) {
        slab(b, x, h - tall, 15, tall, wood)
        for (const v of [tall - 4, 5]) b.d(iron[1], x - 1, h - v, 17, 2)
        b.d(wood[0], x + 5, h - tall, 1, tall)
        b.d(wood[0], x + 10, h - tall, 1, tall)
      }
      b.disk(ink, 9, h - 23, 6, 3)
      b.disk(hemp[1], 9, h - 23, 5, 2)
    },
    { dx: -6 },
  ),
]

/** Under the dock it is dry and warm, and somebody sees to it that it stays so. */
const keel = [
  stands(260, 66, 48, 20, (b, w, h) => {
    b.disk(ink, 24, h - 3, 23, 9)
    b.disk('#a86f4c', 24, h - 2, 22, 8)
    for (let n = 0; n < 70; n++) {
      const u = R((b.rnd() - 0.5) * 42)
      const top = Math.abs(u) / 22
      b.d(
        ['#ffcc87', '#d48a59', '#ead9b4'][n % 3],
        24 + u - 2,
        h - 1 - R(b.rnd() * 9 * Math.sqrt(Math.max(0, 1 - top * top))),
        4,
        1,
      )
    }
    b.d(silk[1], 14, h - 11, 19, 3)
    b.d(silk[2], 14, h - 11, 19, 1)
  }),
  stands(254, 66, 26, 24, (b, w, h) => {
    table(b, 13, h, 22, 12)
    cup(b, 8, h - 12, -1, silk)
    jar(b, 18, h - 12, 9, 0.7, '#d48a59')
  }),
  stands(261, 63, 28, 14, (b, w, h) => {
    for (const u of [2, 10, 18]) {
      slab(b, u, h - 8, 7, 8, hemp)
      b.d('#ead9b4', u, h - 9, 7, 2)
    }
  }),
]

/** One lamp for whoever is still waiting on the platform. */
const platform = at(264, 28, lamp({ look: 'lantern', hang: true, cord: 12 }))

export const east = [scales, cell, workshop, windShelf, quay, keel, platform]
