// The wooden frame of a window, and its two shutters: shut, on their way, and folded back against the wall.
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { still } from '../../../kit/paint/decor.js'
import { pane } from '../../look/places.js'

export const [wide, tall] = [pane.wide * 16, pane.tall * 16]
const wood = ['#7d5269', '#523058', '#371f42', '#22152d']
const night = '#05070f'
const glow = ['#fff3bb', '#ffcc87', '#c57351']

export function sign(b, tone, cut, x, y, size, turned = false) {
  cut.forEach((line, v) =>
    [...line].forEach((one, u) => {
      if (one === '#') b.d(tone, x + (turned ? 6 - u : u) * size, y + v * size, size, size)
    }),
  )
}

// What the frame ends in above.
const heads = {
  flat(b, x, y) {
    b.d(wood[3], x - 5, y - 7, wide + 10, 5)
    b.d(wood[1], x - 4, y - 6, wide + 8, 3)
    b.d(wood[0], x - 4, y - 6, wide + 8, 1)
  },
  gable(b, x, y) {
    for (let n = 0; n < 14; n++) {
      const half = 43 - n * 3
      b.d(wood[3], x + wide / 2 - half - 1, y - 4 - n, 2 * half + 2, 1)
      b.d(n < 2 ? wood[2] : wood[1], x + wide / 2 - half + 2, y - 4 - n, 2 * half - 4, 1)
      for (const side of [-1, 1])
        b.d(wood[0], x + wide / 2 + side * half - (side > 0 ? 3 : 0), y - 4 - n, 3, 1)
    }
  },
  round(b, x, y) {
    for (let n = 0; n < 12; n++) {
      const half = Math.round(43 * Math.sqrt(1 - (n / 12.5) ** 2))
      b.d(wood[3], x + wide / 2 - half - 1, y - 4 - n, 2 * half + 2, 1)
      b.d(wood[1], x + wide / 2 - half + 1, y - 4 - n, 2 * half - 2, 1)
      b.d(wood[0], x + wide / 2 - half + 1, y - 4 - n, 3, 1)
      b.d(wood[0], x + wide / 2 + half - 4, y - 4 - n, 3, 1)
    }
    b.d(wood[0], x + 30, y - 15, 20, 1)
  },
  // Somebody has put up a wire to hear better.
  aerial(b, x, y) {
    heads.flat(b, x, y)
    b.d('#8f8c94', x + 40, y - 26, 1, 20)
    b.line('#8f8c94', x + 30, y - 30, x + 40, y - 20)
    b.line('#8f8c94', x + 50, y - 30, x + 40, y - 20)
  },
}

const builds = {
  slats(b, x, y, w, h) {
    for (let v = 4; v < h - 3; v += 4) {
      b.d(wood[2], x + 3, y + v, w - 6, 2)
      b.d(wood[0], x + 3, y + v + 2, w - 6, 1)
    }
  },
  boards(b, x, y, w, h, half) {
    for (let u = 7; u < w - 2; u += 8) b.d(wood[2], x + u, y + 1, 1, h - 2)
    for (const v of [5, h - 8]) {
      b.d(wood[2], x + 1, y + v + 3, w - 2, 1)
      b.d(wood[0], x + 1, y + v, w - 2, 1)
    }
    b.line(wood[2], x + (half ? w - 4 : 3), y + h - 9, x + (half ? 3 : w - 4), y + 9, 2)
  },
  panels(b, x, y, w, h) {
    for (const [v, high] of [
      [4, 24],
      [31, h - 35],
    ]) {
      b.d(wood[2], x + 4, y + v, w - 8, high)
      b.d(wood[1], x + 5, y + v + 1, w - 9, high - 1)
      b.d(wood[0], x + 5, y + v + high - 1, w - 9, 1)
    }
  },
}

const [above, aside, under] = [34, 10, 10]
/** The frame with nothing but the dark in it, its upper left corner at (x, y). */
function frame(head) {
  const image = still(wide + 2 * aside, tall + above + under, (b) => {
    const [x, y] = [aside, above]
    heads[head](b, x, y)
    b.d(wood[3], x - 4, y - 4, wide + 8, tall + 8)
    b.d(wood[1], x - 3, y - 3, wide + 6, tall + 6)
    b.d(wood[0], x - 3, y - 3, wide + 6, 1)
    b.d(wood[0], x - 3, y - 3, 1, tall + 6)
    b.d(night, x, y, wide, tall)
    // The sill.
    b.d(wood[3], x - 8, y + tall + 2, wide + 16, 6)
    b.d(wood[1], x - 7, y + tall + 3, wide + 14, 4)
    b.d(wood[0], x - 7, y + tall + 3, wide + 14, 1)
  })
  return (ctx, x, y) => image(ctx, x + wide / 2, y + tall + under)
}

const [across, high] = [wide / 2 - 2, tall - 2]
// One shutter from inside or outside. The light that comes through its sign has two strengths.
function leaf({ build, cut }, half, face) {
  return still(across, high, (b) => {
    b.d(wood[face === 'back' ? 2 : 1], 0, 0, across, high)
    if (face === 'back') {
      // Its other side has two battens and no light behind it.
      for (const v of [7, high - 11]) {
        b.d(wood[3], 0, v, across, 4)
        b.d(wood[1], 0, v, across, 1)
      }
      sign(b, night, cut, Math.floor((across - 14) / 2), 14, 2, !half)
    } else {
      builds[build](b, 0, 0, across, high, half)
      b.d(wood[0], 0, 0, across, 1)
      const s = Math.floor((across - 14) / 2)
      b.d(wood[2], s - 2, 7, 18, 18)
      b.d(wood[1], s - 1, 8, 16, 16)
      sign(
        b,
        face === 'bright' ? glow[0] : face === 'quiet' ? '#a87f85' : glow[1],
        cut,
        s,
        9,
        2,
        half > 0,
      )
      b.d(glow[2], half ? 1 : across - 3, 29, 2, 5)
    }
    b.d(wood[3], half ? 0 : across - 1, 0, 1, high)
  })
}

const drawn = new Map()
const once = (key, make) => {
  if (!drawn.has(key)) drawn.set(key, make())
  return drawn.get(key)
}

// A shutter seen from the side is as narrow as it has turned. Widths go in steps of two.
function narrow(one, half, face, w) {
  return once([one.name, half, face, w].join(' '), () => {
    const image = canvas(w, high)
    const full = canvas(across, high)
    leaf(one, half, face)(full.getContext('2d'), across / 2, high)
    const ctx = image.getContext('2d')
    for (let u = 0; u < w; u++)
      ctx.drawImage(full, Math.floor(((u + 0.5) * across) / w), 0, 1, high, u, 0, 1, high)
    return image
  })
}

/** How far they swing, in parts of a half turn: past the wall they stay folded, or they would hide it. */
const swing = 0.62

/** The frame of a window with its upper left corner at (x, y). */
export const paintFrame = ({ ctx }, one, x, y) =>
  once('frame ' + one.head, () => frame(one.head))(ctx, x, y)

/** Its shutters, `open` from 0 to 1. `bright` is the light a tall flame has left behind. */
export function paintShutters(b, one, x, y, open, bright, quiet = false) {
  if (!open) {
    b.d(bright ? glow[1] : glow[2], x + wide / 2 - 1, y + 1, 2, tall - 2)
    b.d(bright ? glow[0] : glow[1], x + wide / 2 - 1, y + 10, 2, tall - 18)
    b.d(bright ? glow[1] : glow[2], x + wide / 2 - (bright ? 18 : 9), y + tall + 3, bright ? 36 : 18, 1)
  }
  const lean = Math.cos(open * swing * Math.PI)
  const w = Math.max(2, Math.round((Math.abs(lean) * across) / 2) * 2)
  const face = lean < 0 ? 'back' : bright ? 'bright' : quiet ? 'quiet' : 'front'
  for (const half of [0, 1]) {
    const hinge = half ? x + wide - 1 : x + 1
    const inward = lean >= 0 ? 1 : -1
    const left = half ? hinge - (inward > 0 ? w : 0) : hinge - (inward > 0 ? 0 : w)
    b.ctx.drawImage(narrow(one, half, face, w), left, y + 1)
  }
}

/** The edge of light round a window that has been passed with a tall flame. */
export function paintRim(b, x, y) {
  b.d(glow[1], x - 2, y - 2, wide + 4, 1)
  b.d(glow[1], x - 2, y + tall + 1, wide + 4, 1)
  for (const u of [x - 2, x + wide + 1]) b.d(glow[1], u, y - 2, 1, tall + 4)
  b.d(glow[0], x - 7, y + tall + 3, wide + 14, 1)
}
