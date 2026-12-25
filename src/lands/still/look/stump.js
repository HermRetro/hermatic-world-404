import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'
import { once } from '../../kit/behind/marks.js'
import { measure, write } from '../../kit/text/write.js'
import { broken } from '../tower/times.js'
import {
  block,
  brass,
  dark,
  face,
  gold,
  grey,
  ink,
  light,
  linen,
  part,
  R,
  rim,
  stone,
  wood,
  worn,
} from './tones.js'
import { pane } from './window.js'

// The stump was an inn. Above somebody slept, below somebody took the keys, and both went up to supper.

/** The head and the foot of a bed. The mattress between them is a thing of its own. */
export const bedstead = () => ({
  ...{ w: 74, h: 34 },
  kind: decor({
    w: 74,
    h: 34,
    layer: -2,
    paint(b) {
      for (const [u, v] of [
        [2, 0],
        [66, 12],
      ]) {
        block(b, u, v + 3, 5, 31 - v, wood, face, light)
        b.d(ink, u - 2, v, 9, 4)
        b.d(gold, u - 1, v + 1, 7, 2)
      }
      block(b, 7, 6, 4, 20, dark, wood, face)
      // A pillow with a dent, and a blanket that has been thrown back.
      b.d(ink, 9, 10, 17, 9)
      b.d(linen, 10, 11, 15, 7)
      b.d(worn, 14, 12, 7, 4)
      for (let n = 0; n < 5; n++) {
        b.d(ink, 48 + n * 3, 13 + (n % 2), 4, 9 + n * 2)
        b.d(n % 2 ? '#8a5257' : '#b06a5c', 48 + n * 3, 14 + (n % 2), 3, 7 + n * 2)
      }
    },
  }),
})

/** A stool for a night table: a candle that has burned down, a glass, and a book lying on its face. */
export const nightstand = () => ({
  w: 20,
  h: 34,
  kind: decor({
    w: 20,
    h: 34,
    paint(b) {
      block(b, 3, 17, 14, 16, wood, face, light)
      b.d(ink, 5, 23, 11, 1)
      b.d(light, 10, 20, 2, 1)
      b.d(ink, 3, 11, 5, 6)
      b.d(rim, 4, 12, 3, 4)
      b.d(ink, 5, 9, 1, 3)
      for (let n = 0; n < 5; n++)
        b.d(n % 2 ? '#a45658' : '#7a3d4c', 10 + n, 13 + Math.abs(n - 2), 1, 4 - Math.abs(n - 2))
    },
  }),
})

/** The window of an inn room: drawn over the hole in the wall, whose upper corners the mason has closed. */
export const window = ({ w, h, cross = 0.45, blind = false }) => ({
  w,
  h,
  kind: {
    layer: -5,
    paint(it, b) {
      const [x, y] = [R(it.x - w / 2), R(it.y - h)]
      frame(w, h, cross, blind)(b, x, y)
    },
  },
})
const frames = new Map()
function frame(w, h, cross, blind) {
  const name = `${w}/${h}/${blind}`
  if (!frames.has(name))
    frames.set(
      name,
      once(w + 14, h + 8, (b) => {
        pane(b, 7, 0, w, h, { wall: '#4f3c4a', bars: w > 40 ? 1 : 0, cross })
        // Shutters, one of which hangs from its lower hinge.
        if (!blind) return
        for (let v = 6; v < h - 4; v += 4) b.d(v % 8 ? wood : face, 8, v, 5, 3)
      }),
    )
  const image = frames.get(name)
  return (b, x, y) => b.ctx.drawImage(image(), x - 7, y)
}

/** A cage on a cord. Its bird sits in it until something comes through the roof, and afterwards on top of it. */
export const cage = ({ cord }) => ({
  w: 24,
  h: 28,
  kind: {
    layer: -2,
    paint(it, b, w) {
      const { d } = b
      const { t } = it.land.kept
      const free = t > broken.stumpRoof - 0.4
      const sway = w.reduced
        ? 0
        : R(
            2 *
              Math.sin(t * 2.6) *
              part(t, broken.workshop, broken.workshop + 0.3) *
              (1 - part(t, 19, 25)),
          )
      const [x, foot] = [R(it.x) + sway, R(it.y)]
      d(ink, R(it.x), foot - 27 - cord, 1, cord)
      d(ink, R(it.x) - 3, foot - 28 - cord, 7, 3)
      d(ink, x - 1, foot - 28, 3, 3)
      for (let u = -8; u <= 8; u += 4) {
        const top = R(Math.abs(u) * 0.55)
        d(ink, x + u - 1, foot - 25 + top, 3, 23 - top)
        d(u < 0 ? light : gold, x + u, foot - 25 + top, 1, 23 - top)
      }
      d(ink, x - 10, foot - 3, 21, 4)
      d(gold, x - 9, foot - 2, 19, 1)
      d(brass, x - 7, foot - 10, 15, 1)
      // The door stands open from then on.
      if (free) {
        d('#4f3c4a', x + 1, foot - 14, 3, 8)
        d(gold, x + 9, foot - 14, 4, 1)
        d(gold, x + 12, foot - 14, 1, 8)
      }
      const [u, v] = free ? [x + 2, foot - 27] : [x - 1, foot - 10]
      const looks = Math.floor(t / 1.7) % 2 ? 1 : -1
      d(ink, u - 4, v - 7, 9, 7)
      d('#d99a5f', u - 3, v - 6, 7, 5)
      d(light, u - 2, v - 3, 4, 2)
      d(ink, u + looks * 2, v - 5, 1, 1)
      d('#c57351', u + looks * 5 - (looks < 0 ? 1 : 0), v - 4, 2, 1)
      if (free && Math.floor(t * 0.7) % 3 === 0 && !w.reduced) d('#c57351', u - looks * 6, v - 4, 3, 2)
    },
  },
})

/** Seven umbrellas for a town in which it only rains after supper. */
export const umbrellas = () => ({
  w: 26,
  h: 40,
  kind: decor({
    w: 26,
    h: 40,
    paint(b) {
      for (const [n, tone] of ['#a45658', '#5e5470', '#c57351', '#7f6474'].entries()) {
        const u = 6 + n * 4
        const lean = n - 2
        for (let v = 0; v < 26; v++) b.d(ink, u + R((lean * (26 - v)) / 10) - 1, 8 + v, 4, 1)
        for (let v = 5; v < 26; v++) b.d(tone, u + R((lean * (26 - v)) / 10), 8 + v, 2, 1)
        const top = u + R(lean * 2.6)
        b.d(ink, top - 1, 5, 5, 4)
        b.d(gold, top, 6, 3, 1)
      }
      block(b, 4, 23, 18, 17, '#7f6474', worn, light)
      b.d(ink, 4, 28, 18, 1)
      b.d(ink, 4, 35, 18, 1)
    },
  }),
})

/** The counter, with a bell for whoever is not there. The keys hang over it, but for one. */
export const counter = () => ({
  w: 62,
  h: 74,
  kind: decor({
    w: 62,
    h: 74,
    layer: -3,
    paint(b) {
      const { d, disk } = b
      block(b, 8, 4, 46, 22, dark, wood, light)
      for (let n = 0; n < 10; n++) {
        const [u, v] = [12 + (n % 5) * 9, 7 + (n > 4 ? 10 : 0)]
        d(ink, u, v, 5, 1)
        if (n === 7) continue
        disk(gold, u + 2, v + 3, 1)
        d(gold, u + 2, v + 4, 1, 4)
        d(gold, u + 3, v + 6, 1, 1)
      }
      block(b, 2, 48, 58, 25, wood, face, light)
      d(ink, 0, 45, 62, 5)
      d(face, 1, 46, 60, 3)
      d(light, 1, 46, 60, 1)
      for (const u of [7, 25, 43]) {
        d(ink, u, 53, 14, 16)
        d('#a05a4d', u + 1, 54, 12, 14)
      }
      // A bell, the book with a pen in it, and a bill on its spike.
      d(ink, 8, 43, 11, 3)
      disk(ink, 13, 42, 5, 4)
      disk(gold, 13, 42, 4, 3)
      d(ink, 13, 37, 1, 2)
      d(ink, 27, 40, 20, 6)
      d(linen, 28, 41, 9, 4)
      d(worn, 38, 41, 8, 4)
      d(ink, 41, 34, 1, 8)
      d(ink, 53, 36, 1, 10)
      d(linen, 50, 41, 7, 3)
    },
  }),
})

/** What hangs out over the bridge, so that people find the door. It swings a little when the house is hit. */
export const innSign = ({ text }) => ({
  w: 64,
  h: 44,
  kind: {
    layer: -3,
    paint(it, { ctx, d }, w) {
      const { t } = it.land.kept
      const [x, y] = [R(it.x), R(it.y) - 44]
      board.image ??= painted(text)
      d(ink, x - 30, y, 64, 4)
      d(brass, x - 29, y + 1, 62, 2)
      d(light, x - 29, y + 1, 62, 1)
      for (let n = 0; n < 9; n++) d(ink, x + 31 - n, y + 4 + n, 3, 2)
      const hit = part(t, broken.stumpFloor, broken.stumpFloor + 0.2) * (1 - part(t, 18, 23))
      const sway = w.reduced ? 0 : R(2 * Math.sin(t * 4) * hit)
      for (const u of [-20, 18]) d(ink, x + u + R(sway / 2), y + 4, 2, 5)
      ctx.drawImage(board.image, x - 28 + sway, y + 9)
    },
  },
})
const board = { image: null }
function painted(text) {
  const image = canvas(56, 34)
  const b = brush(image.getContext('2d'), 71)
  block(b, 1, 1, 54, 32, wood, face, light)
  b.d(ink, 4, 4, 48, 26)
  b.d(dark, 5, 5, 46, 24)
  const words = text.split(' ')
  const rows = [words.slice(0, -1).join(' '), words.at(-1)]
  for (const [n, row] of rows.entries())
    write(b, row, 28 - R(measure(row, 'small') / 2), 8 + n * 11, { font: 'small', color: rim })
  // A table, and six strokes for those who sit at it.
  return image
}

/** Slippers, side by side, their toes to the door. */
export const slippers = () => ({
  w: 16,
  h: 6,
  kind: decor({
    w: 16,
    h: 6,
    paint({ d }) {
      for (const u of [0, 8]) {
        d(ink, u, 1, 8, 5)
        d(grey, u + 1, 3, 6, 2)
        d('#a45658', u + 4, 2, 3, 3)
      }
      d(stone, 0, 5, 16, 1)
    },
  }),
})
