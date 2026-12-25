import { still } from '../../kit/paint/decor.js'

// What gives light here. Everybody hung up what he had: tin shades from the works, lanterns from the line, a bell, a
// jar, a roll of music. Every drawing hangs by the middle of its upper edge; `at` is how far below that its light
// sits, `half` how far above its foot the cord ends.
const ink = '#17101c'
const [deep, dark, face, light, rim, cream] = [
  '#3a2030', '#5c344a', '#a8624a', '#ed965b', '#ffcc87', '#fff3bb',
] // prettier-ignore
const steel = ['#2f2a3c', '#605878', '#a9a2c0']

/** The shade from the works, its lit rim left out where it does not burn. */
const tin = (lit, tones = ['#2f6d63', '#4fa088', '#1f4a4a']) =>
  still(30, 16, ({ d }) => {
    d(ink, 12, 0, 6, 3)
    for (let v = 2; v < 11; v++) {
      const w = 4 + v * 1.1
      d(ink, 15 - w - 1, v, 2 * w + 2, 1)
      d(tones[0], 15 - w, v, 2 * w, 1)
      d(tones[1], 15 - w + 1, v, w * 0.5, 1)
      d(tones[2], 15 + w * 0.5, v, w * 0.5, 1)
    }
    d(ink, 1, 11, 28, 2)
    d(lit ? cream : '#243c42', 5, 11, 20, 2)
    if (lit) d(rim, 11, 13, 8, 2)
  })

/** All sorts by name: `{ draw, tall, at, color?, power?, cord? }`. */
export const lamps = {
  tin: { draw: tin(true), tall: 16, at: 20 },
  // Somebody has run into it with a ladder. It still burns, on one side.
  bent: {
    tall: 20,
    at: 20,
    draw: still(34, 20, ({ d }) => {
      d(ink, 14, 0, 6, 3)
      for (let v = 2; v < 12; v++) {
        const [a, b] = [4 + v * 1.1, 4 + v * 0.7]
        const drop = Math.round(v * 0.35)
        d(ink, 17 - a - 1, v, a + 1, 1)
        d('#2f6d63', 17 - a, v, a, 1)
        d('#4fa088', 17 - a + 1, v, a * 0.5, 1)
        d(ink, 17, v + drop, b + 2, 2)
        d('#1f4a4a', 17, v + drop, b, 1)
        if (v > 5 && v < 8) d('#8a4d45', 19, v + drop, 4, 1)
      }
      d(ink, 3, 12, 15, 2)
      d(cream, 5, 12, 13, 2)
      d(ink, 17, 14, 13, 3)
      d(rim, 18, 14, 8, 2)
      d(rim, 11, 14, 8, 3)
      d(cream, 13, 15, 4, 2)
    }),
  },
  // This one has gone out for good, and lives on as a home for spiders.
  dead: {
    tall: 34,
    at: 0,
    power: 0,
    draw: still(34, 34, ({ d, line }) => {
      d(ink, 16, 0, 6, 3)
      for (let v = 2; v < 12; v++) {
        const w = 4 + v * 1.1
        const lean = Math.round(v * 0.5)
        d(ink, 19 - w - lean - 1, v, 2 * w + 2, 1)
        d('#25494a', 19 - w - lean, v, 2 * w, 1)
        d('#3a6d66', 19 - w - lean + 1, v, w * 0.5, 1)
      }
      for (const [x, y] of [[7, 5], [18, 8], [22, 5]]) d(ink, x, y, 3, 2) // prettier-ignore
      d(ink, 1, 12, 26, 2)
      d('#3a2d33', 3, 12, 22, 1)
      // Its glass has broken off, the wire still holds a bit of it.
      line('#605878', 14, 14, 16, 24, 1)
      d(ink, 13, 23, 6, 5)
      d('#46506e', 14, 24, 4, 3)
      d('#a9a2c0', 14, 24, 1, 1)
      for (let v = 0; v < 13; v += 2) d('#6b6378', 25 - v * 0.4, 13 + v, 1, 1)
      for (let u = 0; u < 9; u += 2) d('#6b6378', 16 + u, 21 - u * 0.5, 1, 1)
    }),
  },
  // Only the hook is left. Whoever took it needed it more.
  gone: {
    tall: 9,
    at: 0,
    power: 0,
    draw: still(12, 9, ({ d }) => {
      d(ink, 4, 0, 4, 4)
      d(steel[1], 5, 0, 2, 3)
      d(ink, 5, 3, 3, 5)
      d(ink, 2, 6, 6, 3)
      d(steel[2], 6, 3, 1, 4)
      d(steel[1], 3, 7, 4, 1)
      d(steel[2], 3, 5, 1, 2)
    }),
  },
  // From the pits: glass in a cage, on a chain.
  cage: {
    tall: 24,
    at: 14,
    chain: true,
    color: 0xffc27a,
    draw: still(18, 24, ({ d, disk }) => {
      d(ink, 6, 0, 6, 3)
      d(ink, 3, 3, 12, 5)
      d(steel[1], 4, 4, 10, 3)
      d(steel[2], 4, 4, 10, 1)
      disk(ink, 9, 14, 7, 8)
      disk(rim, 9, 14, 5, 6)
      disk(cream, 8, 13, 3, 4)
      for (const x of [2, 6, 11, 15]) d(ink, x, 7, 1, 14)
      for (const y of [11, 17]) d(ink, 2, y, 14, 1)
      d(steel[2], 2, 8, 1, 9)
      d(ink, 5, 21, 8, 3)
      d(steel[1], 6, 21, 6, 1)
    }),
  },
  // From the railway, with a red glass to one side and a green one to the other.
  signal: {
    tall: 30,
    at: 18,
    color: 0xffd9a0,
    draw: still(26, 30, ({ d, disk }) => {
      for (const [u, v] of [[8, 5], [9, 3], [11, 1], [13, 1], [15, 3], [16, 5]]) d(steel[1], u, v, 2, 3) // prettier-ignore
      d(ink, 6, 6, 14, 5)
      d(dark, 7, 7, 12, 3)
      d(rim, 7, 7, 8, 1)
      d(ink, 4, 11, 18, 15)
      d(deep, 5, 12, 16, 13)
      d(dark, 5, 12, 3, 13)
      disk(ink, 13, 18, 6)
      disk(rim, 13, 18, 5)
      disk(cream, 12, 17, 3)
      d(ink, 0, 14, 5, 8)
      d('#c5553f', 1, 15, 3, 6)
      d('#ff9a7a', 1, 15, 1, 3)
      d(ink, 21, 14, 5, 8)
      d('#2f8a72', 22, 15, 3, 6)
      d('#8fe0c0', 24, 15, 1, 3)
      d(ink, 3, 26, 20, 4)
      d(face, 4, 27, 18, 2)
      d(rim, 4, 27, 12, 1)
    }),
  },
  // A bell that did not ring true.
  bell: {
    tall: 22,
    at: 22,
    draw: still(26, 22, ({ d }) => {
      d(ink, 10, 0, 6, 5)
      d(light, 11, 1, 4, 3)
      for (let v = 4; v < 19; v++) {
        const w = 3 + 7 * Math.min(1, (v - 3) / 6) ** 0.6 + (v > 15 ? v - 15 : 0)
        d(ink, 13 - w - 1, v, 2 * w + 2, 1)
        d(face, 13 - w, v, 2 * w, 1)
        d(light, 13 - w + 1, v, w * 0.6, 1)
        d(dark, 13 + w * 0.5, v, w * 0.5, 1)
        if (v === 14) d(rim, 13 - w, v, 2 * w, 1)
      }
      // The crack.
      for (const [x, y] of [[16, 11], [17, 12], [16, 13], [17, 14], [18, 15], [17, 16], [18, 17]]) d(ink, x, y) // prettier-ignore
      d(ink, 1, 18, 24, 2)
      d(cream, 5, 18, 16, 2)
      d(rim, 10, 20, 6, 2)
    }),
  },
  // Two jam jars on one wire.
  jars: {
    tall: 34,
    at: 22,
    color: 0xffb35c,
    draw: still(30, 34, ({ d }) => {
      const jar = (x, y, tall) => {
        for (const u of [-3, 3]) d(steel[1], x + u, y - 4, 1, 5)
        d(steel[1], x - 2, y - 5, 5, 1)
        d(ink, x - 5, y, 11, 3)
        d(steel[2], x - 4, y + 1, 9, 1)
        d(ink, x - 6, y + 3, 13, tall)
        d('#a9603f', x - 5, y + 3, 11, tall - 1)
        d('#ed965b', x - 4, y + 6, 9, tall - 5)
        d(cream, x - 2, y + tall - 7, 4, 7)
        d('#ffffff', x - 4, y + 4, 1, 5)
      }
      d(steel[1], 14, 0, 1, 14)
      d(steel[1], 8, 2, 7, 1)
      d(steel[1], 8, 2, 1, 3)
      jar(8, 8, 13)
      jar(20, 15, 15)
      d(steel[1], 14, 9, 7, 1)
      d(steel[1], 20, 9, 1, 3)
    }),
  },
  // A strip of music, rolled up. What is punched into it shines.
  roll: {
    tall: 34,
    at: 18,
    color: 0xffc98a,
    draw: still(26, 34, ({ d }) => {
      d(ink, 7, 0, 12, 4)
      d(light, 8, 1, 10, 2)
      d(ink, 4, 4, 18, 26)
      d('#d9a273', 5, 4, 16, 26)
      d('#f3d3a8', 7, 4, 9, 26)
      d('#b8754a', 18, 4, 3, 26)
      for (const [x, y, w] of [
        [7, 7, 3],
        [12, 10, 4],
        [9, 13, 2],
        [15, 15, 3],
        [7, 18, 5],
        [13, 21, 3],
        [9, 24, 2],
        [15, 26, 3],
      ]) {
        // prettier-ignore
        d('#ffffff', x, y, w, 2)
        d(rim, x, y + 2, w, 1)
      }
      d(ink, 6, 29, 14, 4)
      d(light, 7, 30, 12, 2)
      // Its end has come loose.
      d(ink, 21, 24, 4, 8)
      d('#d9a273', 21, 25, 3, 6)
    }),
  },
  // Out of the shop: a balloon with somebody in its basket.
  balloon: {
    tall: 38,
    at: 14,
    color: 0xffb87a,
    draw: still(28, 38, ({ d, disk }) => {
      disk(ink, 14, 13, 13)
      for (let v = -12; v <= 12; v++) {
        const w = Math.sqrt(144 - v * v)
        for (const [n, tone] of [
          '#9f514b',
          '#ffcc87',
          '#c57351',
          '#fff3bb',
          '#c57351',
          '#ffcc87',
          '#9f514b',
        ].entries())
          // prettier-ignore
          d(tone, 14 - w + (n * 2 * w) / 7, 13 + v, (2 * w) / 7 + 1, 1)
      }
      d(ink, 14 - 5, 25, 10, 2)
      for (const u of [9, 18]) d(ink, u, 26, 1, 5)
      d(ink, 8, 30, 12, 8)
      d('#8a5a3c', 9, 31, 10, 6)
      d(rim, 9, 31, 10, 1)
      d(ink, 12, 26, 4, 4)
      d('#f3d3a8', 13, 27, 2, 3)
    }),
  },
  // And a house whose windows are lit, upstairs one that is not.
  house: {
    tall: 32,
    at: 20,
    color: 0xffd28a,
    draw: still(28, 32, ({ d }) => {
      for (let v = 0; v < 12; v++) {
        d(ink, 14 - v - 2, v + 1, 2 * v + 4, 1)
        d('#9f514b', 14 - v - 1, v + 1, 2 * v + 2, 1)
        d('#c57351', 14 - v - 1, v + 1, v, 1)
      }
      d(ink, 3, 13, 22, 19)
      d('#35507c', 4, 13, 20, 17)
      d('#4b6a9a', 4, 13, 7, 17)
      for (const [x, y, on] of [
        [7, 15, 1],
        [17, 15, 0],
        [7, 23, 1],
        [17, 23, 1],
      ]) {
        // prettier-ignore
        d(ink, x - 1, y - 1, 6, 7)
        d(on ? rim : '#22314f', x, y, 4, 5)
        if (on) d(cream, x, y, 4, 2)
      }
      d(ink, 12, 22, 4, 9)
      d('#6d3945', 13, 23, 2, 8)
    }),
  },
  // A flame behind glass, on an arm that comes out of the wall. `cord` is not asked for.
  gas: {
    tall: 30,
    at: 9,
    wall: true,
    color: 0xffd09a,
    draw: still(20, 30, ({ d, disk }) => {
      disk(ink, 10, 9, 8, 9)
      disk('#e08a4c', 10, 9, 6, 7)
      disk(rim, 9, 9, 4, 6)
      d(cream, 8, 6, 4, 8)
      d(ink, 5, 17, 10, 3)
      d(light, 6, 17, 8, 2)
      d(ink, 8, 20, 4, 6)
      d(face, 9, 20, 2, 5)
      disk(ink, 10, 26, 4, 3)
      disk(face, 10, 26, 3, 2)
      d(rim, 8, 25, 3, 1)
    }),
  },
  // Behind the clock: the glass has come out of its shade, and has been falling ever since.
  fell: {
    tall: 54,
    at: 48,
    draw: (() => {
      const off = tin(false)
      const glass = still(12, 16, ({ d, disk }) => {
        d(ink, 4, 0, 5, 4)
        d(steel[2], 5, 0, 3, 3)
        disk(ink, 6, 9, 6)
        disk(rim, 6, 9, 5)
        disk(cream, 5, 8, 3)
      })
      return (ctx, x, y) => {
        off(ctx, x, y - 38)
        glass(ctx, x + 3, y + 2)
      }
    })(),
  },
  // And a candle whose smoke has stopped on its way up.
  candle: {
    tall: 40,
    at: 24,
    color: 0xffd9a0,
    draw: still(26, 40, ({ d }) => {
      for (const u of [5, 20]) d(steel[1], u, 6, 1, 28)
      for (let v = 0; v < 6; v++) for (const s of [-1, 1]) d(steel[1], 12.5 + s * v * 1.3, v, 2, 2)
      // The smoke: a thread that curls and goes nowhere.
      for (let v = 0; v < 14; v++) d('#c3c8d8', 12 + Math.round(3 * Math.sin(v * 0.6)), 4 + v, 2, 1)
      d(rim, 11, 19, 4, 6)
      d(cream, 12, 21, 2, 4)
      d(ink, 9, 25, 8, 9)
      d('#f4e3c0', 10, 25, 6, 9)
      d('#c9a58a', 14, 26, 2, 8)
      d(ink, 3, 34, 20, 4)
      d(face, 4, 34, 18, 2)
      d(rim, 4, 34, 14, 1)
    }),
  },
}
