import { cream, ink, peach } from '../../../../art/brush.js'
import { speck } from '../../paint/raster.js'

// What can be seen through the eight great holes in the old road's pictures: the land the piece fell into,
// eighty by eighty. `shift` moves it slowly as she walks by, `t` lets it live.
const R = Math.round
const S = Math.sin
const side = 80

const bands = (d, ...list) => {
  for (let i = 0; i < list.length; i += 2) d(list[i + 1], 0, list[i], side, side - list[i])
}

// Light from far below, and things on their way down to it.
function falling({ d }, shift, t) {
  bands(d, 0, '#101b3c', 22, '#1a2f5c', 44, '#2d548a', 60, '#6fa3cc', 71, '#d8f0f6')
  for (const [n, y] of [21, 43, 59, 70].entries())
    for (let x = n; x < side; x += 4) d(['#1a2f5c', '#2d548a', '#6fa3cc', '#d8f0f6'][n], x, y, 2, 1)
  for (let i = 0; i < 9; i++) {
    const deep = 1 + (i % 3)
    const x = R(speck(i, 1, 71) * 76 + shift * deep * 0.5)
    const y = R((speck(i, 2, 71) * 104 + t * (5 + 4 * deep)) % 104) - 12
    const tone = ['#3d6fa4', '#25467c', '#131f40'][deep - 1]
    // A chair, a door, a letter, a cup.
    if (i % 4 === 0) {
      d(tone, x, y, 1, 7)
      d(tone, x, y + 3, 4, 1)
      d(tone, x + 3, y + 3, 1, 4)
    } else if (i % 4 === 1) {
      d(tone, x, y, 5, 8)
      d(peach, x + 3, y + 4)
    } else if (i % 4 === 2) d(tone, x, y, 6, 4)
    else {
      d(tone, x, y, 4, 4)
      d(tone, x + 4, y + 1, 1, 2)
    }
  }
}

// Fog, and one yellow lamp in it.
function fog({ d, disk }, shift, t) {
  bands(d, 0, '#5b6a80', 26, '#6a7a8e', 50, '#76879a', 66, '#5d6f74')
  const x = 46 + R(shift)
  for (const [r, tone] of /** @type {[number, string][]} */ ([
    [17.4, '#7f8a92'],
    [12.4, '#a09a88'],
    [7.4, '#d0b47c'],
  ]))
    disk(tone, x, 34, r)
  d('#fff3bb', x - 2, 31, 5, 6)
  d('#3b4860', x - 3, 29, 7, 2)
  d('#3b4860', x, 38, 1, 32)
  for (let i = 0; i < 6; i++) {
    const u = ((R(speck(i, 1, 72) * 120 + t * (1.5 + (i % 3)) + shift * (i % 3)) % 130) + 130) % 130
    d(i % 2 ? '#93a4b0' : '#84949f', u - 40, 12 + i * 11, 38, 4)
    d(i % 2 ? '#93a4b0' : '#84949f', u - 34, 11 + i * 11, 22, 1)
  }
  d('#4c5f5a', 0, 72, side, 8)
  d('#7d9078', 0, 72, side, 1)
}

// Hills nobody has been near enough to finish.
function coarse({ d }, shift) {
  const n = 8
  const far = R(shift / 4) * 2
  const near = R(shift / 2) * 2
  for (let j = 0; j < side / n; j++)
    d(
      ['#f3cf96', '#f0bd86', '#e6a57c', '#d98c78', '#c97a78', '#b86e78'][Math.min(5, j)],
      0,
      j * n,
      side,
      n,
    )
  for (let i = -4; i < side / n + 4; i++) {
    const [hill, bank] = [4 + R(1.6 * S(i * 0.9 + 1)), 6 + R(1.5 * S(i * 0.7 + 3))]
    for (let j = hill; j < side / n; j++)
      d((i + j) % 2 ? '#81799b' : '#8f87a6', i * n + far, j * n, n, n)
    for (let j = bank; j < side / n; j++)
      d(['#57794f', '#6b8c58', '#4a6a4c'][(i * 5 + j * 3 + 60) % 3], i * n + near, j * n, n, n)
  }
}

// Books, the upper ones dry, the lower ones under water.
function shelves({ ctx, d }, shift, t) {
  bands(d, 0, '#2b1f38')
  const spines = ['#a4463a', '#2f6b6a', '#c9a45a', '#5b3f78', '#8a5a3c', '#3f5a8a']
  for (let row = 0; row < 4; row++) {
    const y = row * 20
    for (let x = -12, i = 0; x < side + 12; i++) {
      const w = 3 + R(speck(i, row, 73) * 4)
      const h = 11 + R(speck(i, row, 74) * 6)
      if (speck(i, row, 75) > 0.08) {
        d(spines[R(speck(i, row, 76) * 5)], x + R(shift * 0.6), y + 18 - h, w - 1, h)
        d(peach, x + R(shift * 0.6), y + 21 - h, w - 1, 1)
      }
      x += w
    }
    d('#6b4238', 0, y + 18, side, 2)
    d('#a87850', 0, y + 18, side, 1)
  }
  const top = 41 + R(S(t * 0.8))
  ctx.globalAlpha = 0.62
  d('#1b4a72', 0, top, side, side)
  ctx.globalAlpha = 1
  d('#a5f3ee', 0, top, side, 1)
  for (let i = 0; i < 4; i++) {
    const x = R(((speck(i, 5, 77) * side + t * (3 + i)) % 96) - 8)
    d('#e98563', x, 52 + i * 7, 4, 2)
    d('#e98563', x - 2, 51 + i * 7, 1, 4)
  }
}

// The same grotto the other way up, and a fish where the sky would be.
function under({ d }, shift, t) {
  bands(d, 0, '#2f7f97', 14, '#1f5a7d', 17, '#213855', 40, '#1b1d3b')
  d('#a7fff4', 0, 16, side, 1)
  for (const [x, wide, tall] of [
    [22, 13, 34],
    [58, 11, 30],
  ])
    for (let j = 0; j < tall; j++) {
      const w = j > tall - wide ? R(Math.sqrt(wide * wide - (j - tall + wide) ** 2)) : wide
      const u = x + R(shift * 0.6)
      d('#478994', u - w - 3, 17 + j, 2 * w + 6, 1)
      d('#0f1530', u - w, 17 + j, 2 * w, 1)
    }
  for (let x = 4; x < side; x += 13)
    for (let j = 0; j < 9 + (x % 5) * 2; j++) d('#2a5069', x - 3 + (j >> 2), 79 - j, 7 - 2 * (j >> 2), 1)
  const x = R(40 + 24 * S(t * 0.24))
  const way = Math.cos(t * 0.24) > 0 ? 1 : -1
  d('#e98563', x - 4, 7, 9, 4)
  d('#ffcf8c', x - 3, 7, 7, 1)
  d('#a4463a', x - 7 * way, 6, 3, 6)
  d(ink, x + 3 * way, 8)
}

// Dust that does not fall, and a bird that does not fly on.
function halted({ d }, shift) {
  bands(d, 0, '#8d5270', 24, '#b56a6e', 44, '#d98a68', 58, '#4a3656')
  for (let i = 0; i < 40; i++) {
    const deep = 1 + (i % 2)
    const x = (((R(speck(i, 1, 78) * 90 + shift * deep * 0.6) % 90) + 90) % 90) - 5
    d(deep > 1 ? '#fff3bb' : '#f0c090', x, R(speck(i, 2, 78) * 76), 1, 1)
  }
  const x = 38 + R(shift)
  for (const [u, v, w] of [
    [-13, 21, 4],
    [-10, 23, 5],
    [-6, 25, 5],
    [-2, 27, 7],
    [3, 25, 5],
    [6, 23, 5],
    [10, 21, 4],
  ])
    d('#2b2a4d', x + u, v, w, 2)
  d('#2b2a4d', x + 3, 28, 4, 2)
  d(peach, x + 7, 28, 2, 1)
  d('#33264a', 0, 66, side, 14)
  d('#8d5270', 0, 58, side, 1)
}

// Blue paper with the dome on it as it was drawn before it was built.
function plan({ d, line }, shift) {
  bands(d, 0, '#2f5597')
  for (let i = 4; i < side; i += 12) {
    d('#3b66aa', i + (R(shift) % 12), 0, 1, side)
    d('#3b66aa', 0, i, side, 1)
  }
  const cx = 40 + R(shift * 0.7)
  let [px, py] = [cx - 34, 56]
  for (let n = 1; n <= 24; n++) {
    const a = Math.PI * (1 - n / 24)
    const [x, y] = [cx + R(34 * Math.cos(a)), 56 - R(36 * S(a))]
    line('#f4f1e6', px, py, x, y)
    ;[px, py] = [x, y]
  }
  for (const u of [-17, 0, 17]) line('#a9c4e8', cx + u, 56, cx + R(u * 0.4), 22)
  d('#f4f1e6', cx - 38, 57, 77, 1)
  d('#f4f1e6', cx - 38, 61, 77, 1)
  d('#a9c4e8', cx - 34, 70, 69, 1)
  d('#a9c4e8', cx - 34, 68, 1, 5)
  d('#a9c4e8', cx + 34, 68, 1, 5)
}

// Grey snow, standing on the hills it has made.
function grey({ d }, shift, t) {
  bands(d, 0, '#33343c', 34, '#44454e', 62, '#8b8c92')
  for (let x = 0; x < side; x++) d('#a9aab0', x, 60 + R(3 * S((x - shift) * 0.09)), 1, 20)
  const beat = Math.floor(t * 2.5)
  for (let i = 0; i < 70; i++) {
    const y = R(speck(i, 1, 79) * 62)
    const x = R(speck(i, 2 + (i % 4 ? 0 : beat), 79) * 78 + shift * (i % 2)) % side
    d(i % 3 ? '#7b7c84' : '#d8d8d8', x, y, i % 5 ? 1 : 2, 1)
  }
  const x = 20 + R(shift)
  d('#1f2028', x, 40, 2, 24)
  d('#1f2028', x - 5, 42, 12, 1)
  d('#1f2028', x - 3, 46, 8, 1)
  d(cream, x, 38, 2, 2)
}

/** The view through each great hole, by the land its piece lies in: `(b, shift, t) => void`. */
export const greatViews = {
  overflow: falling,
  samehill: fog,
  thumbnail: coarse,
  seam: shelves,
  underside: under,
  still: halted,
  unfinished: plan,
  deadair: grey,
}
