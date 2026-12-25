import { ink } from '../../../art/brush.js'
import { drift, speck } from '../../kit/paint/raster.js'
import { sheet } from '../country/sheet.js'

// What hangs under every carriage between its wheels. Underneath they are least alike: each has collected
// what fits those who live in it. Zero is the lower edge of the frame, 176 px from the carriage's left end.
export const from = 176
const [wide, high] = [296, 30]

function chest({ d }, x, w, [light, face, dark] = ['#4d5a86', '#303a63', '#1d2547']) {
  d(ink, x, 0, w, 19)
  d(face, x + 1, 0, w - 2, 17)
  d(light, x + 1, 2, w - 2, 1)
  d(dark, x + (w >> 1), 3, 1, 14)
  for (const u of [8, w - 12]) d('#c57351', x + u, 8, 4, 3)
}
// A net or a rack on straps.
function strapped({ d }, x, w, y, tone = '#7c4650') {
  for (const u of [2, w - 5]) d(tone, x + u, 0, 3, y)
  d(ink, x, y - 1, w, 5)
  d(tone, x, y, w, 3)
}
function bucket({ d }, x, y, tone, drip) {
  d('#8993ae', x + 5, 0, 1, y)
  d(ink, x, y - 1, 13, 13)
  d('#4d5a86', x + 1, y, 11, 11)
  d('#8993ae', x + 1, y, 2, 11)
  d(tone, x + 1, y, 11, 3)
  if (drip) d(tone, x + 9, y + 3, 2, 5)
}

const paint = {
  // A broom, a shovel and the tool chest.
  0(b) {
    chest(b, 92, 72)
    for (const [y, tone] of /** @type {[number, string][]} */ ([
      [5, '#a5743c'],
      [12, '#8993ae'],
    ])) {
      b.d(ink, 182, y - 1, 78, 4)
      b.d(tone, 182, y, 78, 2)
    }
    for (let n = 0; n < 7; n++) b.d(n % 2 ? '#ffcc87' : '#a5743c', 260 + n * 2, 2 + (n % 2), 2, 9)
    b.d('#4d5a86', 258, 10, 18, 7)
    for (const x of [196, 244]) b.d('#7c4650', x, 0, 3, 17)
  },
  // A luggage net for those who have nowhere else to put it, and whoever sleeps in it.
  1(b) {
    for (let x = 60; x < 236; x++) {
      const sag = Math.round(23 * Math.sin((Math.PI * (x - 60)) / 176) ** 0.6)
      b.d('#a5743c', x, sag, 1, 2)
      if (x % 7 === 0) for (let y = 2; y < sag; y += 6) b.d('#6d3945', x, y, 1, 4)
    }
    for (const [x, w, h, tone] of /** @type {[number, number, number, string][]} */ ([
      [92, 34, 12, '#8a4650'],
      [128, 22, 9, '#4a6a72'],
      [186, 26, 11, '#a5743c'],
    ])) {
      b.d(ink, x, 21 - h, w, h)
      b.d(tone, x + 1, 22 - h, w - 2, h - 2)
      b.d('#ffcc87', x + (w >> 1) - 2, 23 - h, 4, 2)
    }
    b.disk(ink, 168, 14, 13, 7)
    b.disk('#8a7a88', 168, 14, 12, 6)
    b.disk('#8a7a88', 157, 11, 4)
    b.d(ink, 153, 12, 3, 1)
  },
  // Ice as thick as an arm.
  2(b) {
    for (let x = 6; x < 290; x += 3) {
      const long = Math.round(3 + 25 * drift(x * 0.05, 1, 80) ** 2 * (0.5 + 0.5 * speck(x, 2, 80)))
      b.d('#3f7f97', x, 0, 3, long)
      b.d('#a9d3d8', x, 0, 1, Math.max(2, long - 4))
    }
    b.d('#f0f6ee', 0, 0, 296, 2)
    chest(b, 100, 84, ['#f0f6ee', '#3f7f97', '#24476b'])
    for (let x = 104; x < 182; x += 6) b.d('#a9d3d8', x, 18, 2, 4 + (x % 5))
  },
  // Letters that slipped through, hung up to be sent on. The left end stays free for the way up.
  3(b) {
    b.line('#a5743c', 112, 3, 262, 6, 1)
    for (let n = 0; n < 9; n++) {
      const [x, y] = [120 + n * 16, 4 + (n % 3)]
      b.d(ink, x - 1, y, 13, 10)
      b.d(n % 4 === 1 ? '#a9d3d8' : '#e8dcc0', x, y + 1, 11, 8)
      b.d('#a5743c', x + 2, y + 5, 6, 1)
      b.d('#c75b55', x + 8, y + 2, 2, 2)
      b.d('#ffcc87', x + 5, y - 2, 1, 4)
    }
  },
  // The garden has come through the floor.
  4(b) {
    for (let n = 0; n < 34; n++) {
      const x = 4 + n * 8.6
      const long = 6 + Math.round(22 * speck(n, 1, 81))
      for (let v = 0; v < long; v++)
        b.d(v < long * 0.6 ? '#7c4650' : '#a85c50', x + 4 * Math.sin(v * 0.3 + n), v, v < 6 ? 3 : 2, 1)
    }
    strapped(b, 116, 70, 18)
    for (const [n, x] of [122, 140, 158, 172].entries()) {
      b.d(ink, x, 8, 11, 10)
      b.d('#a85c50', x + 1, 9, 9, 9)
      b.d('#ffcc87', x + 1, 9, 9, 1)
      for (let k = 0; k < 3; k++) b.d('#5d8a5e', x + 1 + k * 4, 3 + ((n + k) % 3), 2, 6)
    }
  },
  // The cellar.
  5(b) {
    strapped(b, 70, 102, 19)
    for (let n = 0; n < 6; n++) {
      const x = 76 + n * 16
      b.disk(ink, x + 5, 12, 6)
      b.disk(['#2f6b5f', '#7a4260', '#4a6a72'][n % 3], x + 5, 12, 5)
      b.disk('#c9e0b8', x + 4, 11, 1)
    }
    for (let n = 0; n < 11; n++) {
      b.disk(ink, 190 + (n % 2) * 6, 3 + n * 2, 5, 4)
      b.disk(n % 3 ? '#d4a27c' : '#c57351', 190 + (n % 2) * 6, 3 + n * 2, 4, 3)
    }
    b.disk(ink, 236, 13, 25, 13)
    b.disk('#7c4650', 236, 13, 24, 12)
    for (const x of [220, 250]) b.d('#8993ae', x, 3, 3, 20)
    b.d('#ffcc87', 235, 18, 3, 5)
  },
  // What five sleepers have hung up to dry.
  6(b) {
    b.line('#a9b4c4', 20, 1, 280, 1, 1)
    for (const [n, x] of [96, 118, 136, 160, 178, 196, 222, 240].entries()) {
      const tone = ['#c9a0a8', '#7a4260', '#8fa8d0', '#ffcc87'][n % 4]
      if (n % 3 === 0) {
        b.d(ink, x - 1, 1, 18, 19)
        b.d(tone, x, 2, 16, 17)
        for (let v = 5; v < 18; v += 4) b.d('#3f3a62', x, v, 16, 1)
      } else {
        b.d(ink, x - 1, 1, 8, 17)
        b.d(ink, x - 1, 13, 14, 6)
        b.d(tone, x, 2, 6, 15)
        b.d(tone, x, 14, 12, 4)
      }
    }
  },
  // Two cases more, for which there was no room upstairs.
  7(b) {
    for (const [x, w, tone, lit] of /** @type {[number, number, string, string][]} */ ([
      [62, 78, '#8a4650', '#d4825f'],
      [150, 58, '#a5743c', '#e0b070'],
      [216, 42, '#4a6a72', '#7fa0a0'],
    ])) {
      b.d(ink, x, 0, w, 23)
      b.d(tone, x + 1, 0, w - 2, 21)
      b.d(lit, x + 1, 1, w - 2, 1)
      for (const u of [9, w - 13]) b.d('#3a2233', x + u, 0, 4, 21)
      b.d('#ffcc87', x + (w >> 1) - 3, 8, 6, 4)
    }
  },
  // Buckets of paint: evening, hill, sheep. A shaft comes down on the right of them.
  8(b) {
    for (const [n, tone] of ['#d4744a', '#3f8a7a', '#f0f6ee', '#8a62a0', '#dca440'].entries())
      bucket(b, 40 + n * 24, 5 + ((n * 5) % 8), tone, n % 2 === 0)
    b.line('#8993ae', 162, 6, 204, 6, 3)
    b.line('#8993ae', 162, 6, 162, 20, 3)
    b.d('#c57351', 159, 19, 8, 4)
  },
  // Where the works of the engine would be there is a cat's place.
  9(b) {
    chest(b, 40, 58)
    strapped(b, 124, 64, 20, '#a85c50')
    b.disk(ink, 154, 15, 21, 7)
    b.disk('#77708c', 154, 15, 20, 6)
    b.disk(ink, 139, 11, 7)
    b.disk('#77708c', 139, 11, 6)
    for (const x of [134, 142]) b.d('#77708c', x, 3, 3, 4)
    b.d('#ffcc87', 136, 11, 2, 1)
    b.d('#c57351', 126, 19, 60, 2)
  },
}

export const bellies = Array.from({ length: 10 }, (_, n) => sheet(wide, high, paint[n], 90 + n))
