import { drift, speck, tint } from '../../kit/paint/raster.js'
import { col, mod, row } from './place.js'
import { drawnLine, plot } from './plot.js'

// Blue paper behind the rooms: sheets pinned over sheets, and on them whatever has been tried out there. It is
// lighter than the ground is deep and duller than any edge she can stand on.
const { floor, min, sin, cos, PI } = Math
const inks = (...all) => all.map((one) => tint(one))

const [wide, tall] = [336, 208]
/** The uppermost sheet at a place: how it is tinted, and whether this is its rim or the shadow beside it. */
function sheetAt(x, y) {
  const [i, j] = [floor(x / wide), floor(y / tall)]
  let [best, tone, rim, grid] = [-1, 0, 0, 0]
  for (let b = j - 1; b <= j + 1; b++)
    for (let a = i - 1; a <= i + 1; a++) {
      const high = speck(a, b, 61)
      if (high < best) continue
      const u = x - a * wide - speck(a, b, 62) * 90 - (y - b * tall) * (speck(a, b, 63) - 0.5) * 0.1
      const v = y - b * tall - speck(a, b, 64) * 60 - (x - a * wide) * (speck(a, b, 65) - 0.5) * 0.08
      const [w, h] = [wide * 0.86, tall * 0.88]
      if (u < 0 || v < 0 || u >= w + 4 || v >= h + 4) continue
      if (u >= w || v >= h) {
        // Its shadow falls on whatever lies below it.
        if (u > 3 && v > 3) rim = 2
        continue
      }
      best = high
      tone = speck(a, b, 66)
      rim = u < 1 || v < 1 ? 1 : 0
      grid = speck(a, b, 67) < 0.4 ? 1 : 0
    }
  return { tone, rim, grid }
}

const paper = inks('#15264f', '#193163', '#1c386f', '#203f7b', '#254788')
const ruled = inks('#182b58', '#1d376c', '#204079', '#254886', '#2b5194')
const thin = inks('#24457a', '#295089', '#2d5893', '#33629f', '#3b6dab')
const thick = inks('#2f5c98', '#3a6dab', '#477fbd', '#5b92c4', '#6fa4d8')

/** Darkest in corners and where paper has got damp, 0 to 4. */
function level(x, y, gap, extra = 0) {
  const cloud = drift(x * 0.013, y * 0.019, 71) * 0.64 + drift(x * 0.047, y * 0.057, 72) * 0.36
  const n = (min(1, gap / 44) * 0.55 + (cloud - 0.5) * 0.7 + 0.2 + extra) * 5
  return n < 0 ? 0 : n > 4 ? 4 : floor(n)
}

const none = (..._at) => null
const blue = (lines = none, more = none) => ({
  tone(x, y, gap) {
    const sheet = sheetAt(x, y)
    const n = level(x, y, gap, (sheet.tone - 0.5) * 0.34)
    const own = more(x, y, n)
    if (own !== null) return own
    const line = lines(x, y)
    if (line) return line === drawnLine ? thick[n] : thin[n]
    if (sheet.rim === 1) return thin[n]
    if (sheet.rim === 2) return paper[0]
    return sheet.grid && (mod(x, 24) === 0 || mod(y, 24) === 4) ? ruled[n] : paper[n]
  },
})

/** The Margin and the Curl: what a pair of compasses tried. */
export const margin = () =>
  blue(
    plot({ at: [0, 14], cols: 46, rows: 46 }, (pen) => {
      pen
        .round([33, 49], 5.2, { dots: [9, 4] })
        .round([33, 49], 3.4)
        .line([25, 49], [41, 49], { dots: [12, 5] })
      pen.round([28, 27], 9, { from: 1.6, to: 3.6, dots: [7, 4] })
      pen.line([20, 34], [40, 22], { dots: [10, 6] }).measure([36, 24], [36, 30])
    }),
  )

/** First Things: hills somebody drew first, one behind the other, under a sun with rays. */
export const quiet = () =>
  blue(
    plot({ at: [38, 16], cols: 48, rows: 24 }, (pen) => {
      const hill = (from, to, foot, high, bend) =>
        pen.curve((u) => [from + (to - from) * u, foot - high * sin(PI * u) ** bend], 300)
      hill(59, 77, 34.6, 8.5, 1.4)
      hill(70, 84, 34.8, 5.2, 1.2)
      for (let n = 1; n < 5; n++) hill(60 + n * 1.3, 76 - n * 1.3, 34.6, 8.5 - n * 1.7, 1.4)
      pen.ink(drawnLine).round([73.5, 22.5], 1.7)
      for (let n = 0; n < 12; n++) {
        const [u, v] = [cos((n * PI) / 6), sin((n * PI) / 6)]
        pen.line(
          [73.5 + 2.3 * u, 22.5 + 2.3 * v],
          [73.5 + (n % 2 ? 2.9 : 3.5) * u, 22.5 + (n % 2 ? 2.9 : 3.5) * v],
        )
      }
      pen.ink(1).line([58, 35], [84, 35], { dots: [14, 6] })
    }),
  )

// Round marks in a row where pots have stood: four of them are still used, and there are eight more.
function stood(x, y) {
  const n = floor((x - col(49)) / 17)
  if (n < 0 || n > 11) return 0
  const far = Math.hypot(x - col(49) - n * 17 - 6, y - row(47) - 5)
  return far > 5.4 || far < (n < 4 ? 3.6 : 4.4) ? 0 : n < 4 ? 2 : 1
}

/** The Ink Room: a wall of flat drawers up to the height of a head and a half, pinned sheets above. */
export const drawers = () => {
  const front = inks('#131f45', '#172750', '#1b2f5c', '#203869', '#254276')
  const side = inks('#1f3563', '#274173', '#2f4e84', '#385b95', '#4268a5')
  const brass = inks('#5c344a', '#7a4550', '#8a4f52', '#a85c50', '#a85c50')
  const [top, foot] = [row(46), row(54)]
  return blue(
    plot({ at: [36, 38], cols: 48, rows: 10 }, (pen) => {
      pen
        .round([60, 43], 3)
        .round([60, 43], 2.2, { dots: [4, 3] })
        .line([54, 43], [66, 43], { dots: [9, 4] })
      pen.box([72, 41.5], [77, 45]).line([72, 45], [77, 41.5])
    }),
    (x, y, n) => {
      if (y < top || y > foot + 40) return null
      const [u, v] = [mod(x - col(38), 80), mod(y - top, 21)]
      if (y - top < 4) return side[y - top < 1 ? 4 : n]
      if (u < 4) return u === 0 ? side[n] : front[n]
      if (v < 2) return v ? front[0] : side[n]
      // Some have lost their label, one or the other stands open a finger wide.
      const which = speck(floor((x - col(38)) / 40), floor((y - top) / 21), 76)
      const mark = stood(x, y)
      if (mark) return side[mark > 1 ? 4 : 2]
      if (which > 0.86 && v > 16) return v > 18 ? front[0] : side[n]
      if (which < 0.3) return front[n]
      if (v > 8 && v < 12 && mod(u, 40) > 19 && mod(u, 40) < 27) return v === 11 ? front[0] : brass[n]
      return front[n]
    },
  )
}

/** The Dog Room: one line that never leaves the paper, round and round, as somebody draws who is on the telephone. */
export const wandering = () =>
  blue(
    plot({ at: [80, 40], cols: 42, rows: 15 }, (pen) => {
      pen.curve((u) => {
        const t = u * 34
        return [
          82 + 36 * u + 1.7 * sin(t * 1.55),
          48.4 + 2.6 * cos(t * 1.55) * (0.5 + 0.5 * sin(u * 9 + 1)) + sin(u * 5),
        ]
      }, 1400)
      pen.line([80, 53.2], [122, 53.2], { dots: [18, 7] })
    }),
  )

/** Rounds: pencil, wiped and drawn again so often that the paper has gone grey. */
export const pencil = () => {
  const wiped = inks('#1c2b52', '#22335d', '#2a3d69', '#324775', '#3b5181')
  const lead = inks('#33416a', '#3c4b75', '#475681', '#53628c', '#616f98')
  const scribble = plot({ at: [118, 38], cols: 38, rows: 18 }, (pen) => {
    for (const [c, r, w, h, n] of [
      [121, 45, 6, 3, 13],
      [130, 43, 5, 4, 11],
      [137, 46, 6, 2.4, 14],
      [141, 41, 4, 2.6, 9],
      [122, 50, 4, 2, 9],
      [132, 49.5, 7, 2, 17],
    ])
      pen.path(
        Array.from({ length: n * 2 }, (_, i) => [c + (w * i) / (n * 2), r + (i % 2 ? h : 0) - i * 0.03]),
      )
  })
  return blue(undefined, (x, y, n) => {
    if (scribble(x, y)) return speck(x, y, 73) < 0.85 ? lead[n] : null
    // Long soft strokes where the rubber went, all the same way.
    return drift(x * 0.011 + y * 0.018, y * 0.055 - x * 0.02, 74) > 0.62 ? wiped[n] : null
  })
}

/** The Hall: circles, guide lines and measures round the place where two towers want to stand. */
export const hall = () =>
  blue(
    plot({ at: [80, 6], cols: 80, rows: 32 }, (pen) => {
      pen.round([110, 24], 13, { dots: [16, 7] }).round([110, 24], 7.6, { dots: [5, 5] })
      pen.line([86, 13], [126, 13], { dots: [11, 6] }).line([88, 24], [160, 24], { dots: [22, 9] })
      pen.line([96, 9], [104, 9], { dots: [5, 4] }).line([90, 36], [128, 12], { dots: [3, 6] })
      pen
        .measure([97.5, 9], [97.5, 35.6])
        .measure([124, 13], [124, 35.6])
        .measure([100, 7.6], [108, 7.6])
      pen.round([141, 21], 6.5, { from: 2.2, to: 3.9, dots: [9, 4] })
      pen.ink(drawnLine).path([
        [84, 35.5],
        [84, 31],
        [87, 28.6],
        [90, 31],
        [90, 35.5],
      ])
      pen.box([86, 32.4], [88, 35.5])
    }),
  )

/** The Street: fronts of houses, each begun by somebody else. */
export const fronts = () =>
  blue(
    plot({ at: [152, 20], cols: 46, rows: 17 }, (pen) => {
      const house = (c, w, eaves, roof, windows, door) => {
        pen.path(
          [
            [c, 36],
            [c, eaves],
            [c + w, eaves],
            [c + w, 36],
          ],
          { over: 3 },
        )
        pen.path(
          [
            [c - 0.5, eaves],
            [c + w * 0.5, roof],
            [c + w + 0.5, eaves],
          ],
          { over: 4 },
        )
        for (const [u, v] of windows) {
          pen.box([c + u, v], [c + u + 1.3, v + 1.8]).line([c + u + 0.65, v], [c + u + 0.65, v + 1.8])
        }
        if (door !== null)
          pen.path([
            [c + door, 36],
            [c + door, 33],
            [c + door + 1.6, 33],
            [c + door + 1.6, 36],
          ])
      }
      house(
        154,
        5.4,
        28,
        25,
        [
          [0.8, 29.4],
          [3.2, 29.4],
        ],
        1.9,
      )
      house(
        160.4,
        6,
        26,
        25.6,
        [
          [0.8, 27.4],
          [3.6, 27.4],
          [0.8, 30.6],
          [3.6, 30.6],
        ],
        null,
      )
      house(
        167.4,
        5,
        29,
        24.6,
        [
          [1.8, 27],
          [0.6, 30.4],
          [3, 30.4],
        ],
        2.8,
      )
      house(
        173.2,
        6.6,
        27,
        26.4,
        [
          [0.8, 28.6],
          [2.8, 28.6],
          [4.8, 28.6],
        ],
        4,
      )
      house(
        191.6,
        5,
        28.4,
        25.4,
        [
          [0.8, 29.8],
          [3, 29.8],
        ],
        null,
      )
      pen.line([152, 27], [198, 27], { dots: [9, 8] })
    }),
  )

/** The Cellar: bricks, but only where somebody had the patience. */
export const cellar = () => {
  const joint = inks('#1d3563', '#234074', '#2a4c84', '#315893', '#3a66a4')
  return blue(undefined, (x, y, n) => {
    if (drift(x * 0.021, y * 0.027, 75) < 0.47) return null
    const line = floor(y / 12)
    return mod(y, 12) === 0 || mod(x + (mod(line, 2) ? 14 : 0), 28) === 0 ? joint[n] : null
  })
}
