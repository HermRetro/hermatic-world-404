// The Marsh, the Edge, Same Hill, the Thumbnail and Dead Air: what lies far to the west, far to the east and
// far up.
import { bands, dots, hoop, passing, ridge, wide } from './strokes.js'
import { speck } from '../../../../kit/paint/raster.js'

const S = Math.sin
const R = Math.round

// A walk of boards over black water, and in the water another house than above it.
const marsh = {
  seat: [54, 26],
  side: -1,
  sound: 'frog',
  still(b) {
    bands(b, [
      ['#1d2a38', 0],
      ['#26394a', 8],
      ['#33454f', 16],
    ])
    b.d('#566a6d', 6, 6, 30, 1)
    b.d('#566a6d', 44, 10, 28, 1)
    b.d('#44555c', 0, 13, 50, 2)
    for (const [u, h] of [
      [70, 24],
      [76, 21],
    ]) {
      b.d('#16262f', u, 27 - h, 3, h)
      b.line('#16262f', u, 27 - h + 5, u - 5, 27 - h)
    }
    b.d('#0e1b28', 0, 28, wide, 20)
    b.d('#3a6a70', 0, 28, wide, 1)
    // The house that is only in the water, hanging from its foot.
    b.d('#1d2c3a', 12, 32, 20, 9)
    for (let n = 0; n < 6; n++) b.d('#241f33', 11 + n * 2, 41 + n, 22 - n * 4, 1)
    b.d('#b9925c', 16, 34, 4, 4)
    b.d('#b9925c', 25, 34, 4, 4)
    b.d('#6d6262', 38, 26, 42, 2)
    b.d('#c9b48c', 38, 26, 42, 1)
    for (const u of [41, 58, 74]) b.d('#4a4450', u, 28, 2, 14)
  },
  live(p, t) {
    for (let n = 0; n < 15; n++) {
      const u = n * 3 - 2 + (n % 3)
      const h = 9 + ((n * 7) % 8)
      const lean = R(1.4 * S(t * 0.8 + n * 0.5))
      p.line(n % 2 ? '#44634f' : '#27443f', u, 29, u + lean, 29 - h)
      if (n % 3 === 0) p.d('#8a5a4c', u + lean, 27 - h, 1, 4)
    }
    // Small lights come over the water and go out one by one.
    for (let n = 0; n < 3; n++) {
      const way = passing(t, 13, 9, n * 3.7)
      if (way === null || way > 0.92) continue
      const [u, v] = [R(4 + n * 13 + way * 14), R(23 - 5 * S(way * 3) + S(t + n))]
      p.d('#8fc7b4', u - 1, v - 1, 3, 3)
      p.d('#dff2d2', u, v, 1, 1)
      p.d('#3a6a70', u - 2, 31 + n, 5, 1)
    }
    const ring = passing(t, 9, 3)
    if (ring !== null) p.d('#a9cfc4', 62 - R(ring * 7), 33, 2 + 2 * R(ring * 7), 1)
  },
}

// The end of the road. Somebody large goes on drawing what is not there yet.
const edge = {
  seat: [48, 34],
  side: -1,
  sound: 'pencil',
  still(b) {
    bands(b, [
      ['#d2abb8', 0],
      ['#e6c4c4', 10],
      ['#f1d8d0', 22],
      ['#f8e8dc', 34],
    ])
    b.d('#c4cfe6', 6, 0, 30, 48)
    for (let v = 3; v < 48; v += 4) b.d('#a5b6da', 6, v, 30, 1)
    b.d('#d58a92', 30, 0, 1, 48)
    b.d('#ab93ad', 41, 34, 39, 14)
    ridge(b, '#cfbcc2', () => 34, { from: 40, to: 38 })
    b.d('#fff3e2', 40, 34, 40, 1)
    for (let u = 41; u < 80; u += 3) b.d('#7c7290', u, 39 + ((u * 5) % 6), 1, 2 + (u % 3))
    for (let n = 0; n < 9; n++) b.d('#f8e8dc', 40, 47 - n, 9 - n, 1)
    for (const u of [57, 65]) b.d('#7c5a68', u, 31, 1, 3)
    b.d('#c9a08f', 55, 30, 13, 1)
    b.d('#a67a78', 55, 26, 13, 1)
    b.d('#7c5a68', 67, 25, 1, 9)
  },
  live(p, t) {
    // A line with a pen at its end; at the end of the paper it lifts, and begins again.
    const way = Math.min(1, (t % 14) / 10)
    const at = (u) => 20 + 6 * S(u * 0.21) - u * 0.22
    for (let u = 0; u < R(way * 26); u++) p.d('#4f63a8', 8 + u, R(at(u)), 1, 1)
    if (t % 14 > 12.5) return
    const [x, y] = [8 + R(way * 26), R(at(way * 26)) - (way === 1 ? 2 : 0)]
    p.line('#524d6d', x, y, x + 7, y - 9, 2)
    for (let n = 0; n < 9; n++) p.d('#fff6ea', x + 4 + (n >> 1), y - 12 + n, 7, 1)
    p.d('#a9b8dc', x + 4, y - 4, 7, 1)
    for (let n = 0; n < 30; n++) p.d('#dfe6f4', x + 9 + n, y - 13 - n, 8, 1)
    for (let n = 0; n < 30; n++) p.d('#a9b8dc', x + 16 + n, y - 13 - n, 1, 1)
  },
}

// Hill behind hill, on every one of them a lamp and a tree, and fog between them.
const samehill = {
  seat: [20, 37],
  side: 1,
  sound: 'snail',
  still(b) {
    bands(b, [
      ['#2b3756', 0],
      ['#415173', 7],
      ['#7a6478', 13],
      ['#a4726e', 17],
    ])
    for (const [n, tone] of ['#33446a', '#2b3a5e', '#24314f'].entries()) {
      const [x, y, r] = [70 - n * 21, 22 + n * 3, 13 + n * 3]
      b.disk(tone, x, y + 6, r, 7 + n)
      const top = y - 1 - n
      b.d('#1c2440', x - 1, top - 6 - n, 1 + (n >> 1), 7 + n)
      b.disk('#1c2440', x - 1, top - 8 - n, 2 + n, 2 + (n >> 1))
      b.d('#ffcc87', x + 5 + n, top - 2, 2, 2)
      b.d('#1c2440', x + 5 + n, top, 1, 2)
    }
    ridge(b, '#22294a', (u) => 37 + ((u - 20) / 26) ** 2, { edge: '#7b91a0' })
    // The bench, the lamp beside it.
    b.d('#8a5f68', 25, 32, 12, 1)
    b.d('#8a5f68', 25, 35, 12, 1)
    for (const u of [26, 35]) b.d('#41234b', u, 32, 1, 6)
    b.d('#694459', 6, 22, 1, 16)
    b.d('#c57351', 4, 17, 5, 1)
    b.d('#fff3bb', 5, 18, 3, 4)
    b.d('#c57351', 4, 22, 5, 1)
  },
  live(p, t) {
    for (let n = 0; n < 4; n++) {
      const u = R((t * (1.2 + n * 0.5) + n * 31) % 130) - 40
      p.d('#62769a', u, 24 + n * 3, 34, 2)
      p.d('#62769a', u + 5, 23 + n * 3, 20, 1)
      p.d('#8ea3bd', u + 7, 24 + n * 3, 16, 1)
    }
    hoop(p, '#5a5a70', 6, 20, 6)
    // The snail has been on its way for a long time.
    const x = 44 + R((t * 0.25) % 30)
    const y = R(37 + ((x - 20) / 26) ** 2)
    p.d('#a5f3ee', 42, y, x - 42, 1)
    p.d('#a98a94', x - 1, y - 1, 7, 1)
    p.d('#d8c3b4', x + 5, y - 3, 1, 2)
    p.disk('#9f514b', x + 1, y - 3, 2)
    p.d('#ffcc87', x + 1, y - 4, 1, 1)
  },
}

// A landscape one could put in one's pocket, before a sky that is too coarse for it.
const thumbnail = {
  seat: [46, 32],
  side: -1,
  sound: 'creak',
  still(b) {
    const sky = ['#8a4a5b', '#c57351', '#d98a5f', '#ed965b', '#ffbe74', '#ffcc87']
    for (let r = 0; r < 6; r++)
      for (let c = 0; c < 10; c++) {
        const which = r + (speck(c, r, 3) < 0.3 ? 1 : 0) - (speck(c, r, 4) < 0.2 ? 1 : 0)
        b.d(sky[Math.max(0, Math.min(5, which))], c * 8, r * 8, 8, 8)
      }
    b.disk('#fff3bb', 13, 21, 5)
    ridge(b, '#b5654a', (u) => 30 - 5 * S((u - 4) * 0.055))
    for (const [u, v] of [
      [30, 27],
      [36, 28],
      [72, 27],
    ]) {
      b.disk('#5d4a55', u, v, 3)
      b.d('#41234b', u, v + 2, 1, 3)
    }
    // The mill, which will not wait.
    for (let n = 0; n < 15; n++)
      b.d(n % 5 ? '#472a3c' : '#6d3945', 62 - (n >> 2), 18 + n, 6 + 2 * (n >> 2), 1)
    b.disk('#33203a', 65, 17, 4, 3)
    b.d('#ffcc87', 64, 25, 2, 3)
    ridge(b, '#33443a', (u) => 32 + (u > 50 ? 1 : 0) + (u < 20 ? 2 : 0))
    for (let u = 0; u < 80; u++) {
      const v = 32 + (u > 50 ? 1 : 0) + (u < 20 ? 2 : 0)
      b.d('#7d7f49', u, v, 1, 2 + (u % 3 ? 0 : 1))
      b.d('#d2c678', u, v, 1, 1)
      if (u % 7 === 3) b.d('#a9a25a', u, v - 2, 1, 2)
    }
    for (let n = 0; n < 16; n++) b.d('#23263f', (n * 17) % 80, 38 + ((n * 5) % 9), 4, 2)
  },
  live(p, t) {
    for (let n = 0; n < 4; n++) {
      const a = t * 0.7 + (n * Math.PI) / 2
      const [u, v] = [Math.cos(a), Math.sin(a)]
      p.line('#33203a', 65, 16, R(65 + 11 * u), R(16 + 11 * v))
      p.line(
        '#fff3bb',
        R(65 + 4 * u - 1.5 * v),
        R(16 + 4 * v + 1.5 * u),
        R(65 + 10 * u - 1.5 * v),
        R(16 + 10 * v + 1.5 * u),
      )
    }
    // A square of the sky has not made up its mind.
    if (t % 9 > 6) p.d('#ffbe74', 24, 8, 8, 8)
  },
}

const cell = 2
// Snow on every channel. One set is still on.
const deadair = {
  seat: [54, 36],
  side: -1,
  sound: 'static',
  still(b) {
    b.d('#151d38', 0, 0, wide, 48)
    for (let r = 0; r < 24; r++)
      for (let c = 0; c < 40; c++)
        if (speck(c, r, 21) < 0.42) b.d('#2b3657', c * cell, r * cell, cell, cell)
    ridge(b, '#2b3657', (u) => 36 + (u < 22 ? 0 : 2 * Math.max(0, S((u - 22) * 0.1))), {
      edge: '#7f8fbf',
    })
    for (let n = 0; n < 60; n++) b.d('#44527e', (n * 29) % 80, 39 + ((n * 5) % 9), 2, 1)
    // The set on its foot.
    b.d('#3a3656', 6, 32, 12, 4)
    b.d('#11172f', 3, 18, 18, 14)
    b.d('#605878', 4, 19, 16, 12)
    b.line('#605878', 12, 18, 8, 13)
    b.line('#605878', 12, 18, 17, 12)
    b.d('#c57351', 17, 21, 2, 2)
  },
  live(p, t) {
    // A calm band goes down through the snow, as slowly as on any old screen.
    const v = R((t * 5) % 70) - 16
    p.d('#1a2340', 22, v, 58, Math.min(12, 35 - v))
    p.d('#44527e', 22, v + 12, v + 12 < 35 ? 58 : 0, 1)
    ;['#fff3bb', '#5fb3a5', '#6aa36f', '#a5688f', '#c57351'].forEach((tone, n) =>
      p.d(tone, 6 + n * 2, 21, 2, 8),
    )
    p.d('#11172f', 6, 27 - R((t * 0.8) % 6), 10, 1)
    // Flakes, few enough to count.
    dots(
      p,
      '#c9d4e8',
      Array.from({ length: 7 }, (_, n) => [
        24 + ((n * 17 + R(2 * S(t * 0.7 + n))) % 54),
        R(t * (3 + (n % 3)) + n * 11) % 36,
      ]),
    )
  },
}

export const far = { marsh, edge, samehill, thumbnail, deadair }
