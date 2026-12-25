import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { label } from '../../kit/parts/notes/label.js'
import { prompts } from '../../words.js'
import { labels } from '../texts.js'
import { onlyIf } from './onlyif.js'

// In the loft hangs the only heron Osa has ever tried to draw as a boat. One corner of it lifts whenever the stones
// turn. Once the mill runs all day the nail gives up, and one sees what has been hanging behind it.
const R = Math.round
const paper = ['#8d7f78', '#c9b9a0', '#e8dcbc']
const pen = '#3a3656'
const [wide, tall] = [58, 52]
const falls = 1.4

const sheet = (draw, tone) =>
  still(wide, tall, (b, w, h) => {
    b.d(ink, 0, 0, w, h)
    b.d(tone, 1, 1, w - 2, h - 2)
    b.d(paper[2], 1, 1, w - 7, h - 9)
    b.d(paper[0], 1, h - 2, w - 2, 1)
    draw(b)
  })
const heron = sheet((b) => {
  // All of her on one sheet: the hull is far too short, and the legs go over the edge.
  b.line(pen, 14, 20, 20, 27)
  b.line(pen, 20, 27, 38, 27)
  b.line(pen, 38, 27, 47, 18)
  b.line(pen, 14, 20, 47, 18)
  b.line(pen, 41, 18, 38, 7)
  b.line(pen, 38, 7, 42, 4)
  b.line(pen, 42, 4, 54, 8)
  b.line(pen, 54, 8, 43, 8)
  b.d(pen, 42, 6)
  for (const x of [25, 32]) {
    b.line(pen, x, 27, x + 3, 39)
    b.line(pen, x + 3, 39, x, 51)
  }
  for (let n = 0; n < 4; n++) b.line('#6b7f94', 18 + n * 6, 21, 22 + n * 6, 25)
}, paper[1])
const girl = sheet((b) => {
  // A narrow one with a bow at her stern, and headphones over the mast.
  b.line(pen, 8, 31, 15, 39)
  b.d(pen, 15, 39, 28)
  b.line(pen, 43, 39, 51, 29)
  b.line(pen, 8, 31, 51, 29)
  b.d(pen, 28, 10, 1, 21)
  b.disk(pen, 28, 12, 6)
  b.disk(paper[2], 28, 12, 5)
  b.d(pen, 26, 11, 1, 2)
  b.d(pen, 30, 11, 1, 2)
  b.line(pen, 22, 8, 25, 5)
  b.d(pen, 25, 5, 7)
  b.line(pen, 32, 5, 35, 8)
  b.d('#9f514b', 20, 9, 3, 6)
  b.d('#9f514b', 34, 9, 3, 6)
  for (const x of [23, 29]) b.disk('#d9655a', x, 3, 2)
  b.d('#a3aaa8', 4, 42, 50)
}, paper[1])

const kind = {
  layer: -3,
  reach: 14,
  start(it, w) {
    it.stirred = -9
    it.fell = w.kept(it) ? -99 : null
  },
  hear(it, w, { name }) {
    if (name === 'stone') it.stirred = w.time
  },
  prompt: (it) => (it.fell === null || it.done ? prompts.touch : null),
  use(it, w) {
    it.stirred = w.time
    w.noise('paper', it.x, it.y - 20)
    return 'operate'
  },
  step(it, w) {
    if (it.fell === null && w.on(it.land, 'waterworks/main')) {
      // Only before her eyes, or it would have fallen for nobody.
      if (Math.abs(w.hero.x - it.x) > 220 || Math.abs(w.hero.y - it.y) > 110) return
      it.fell = w.time
      w.keep(it)
      w.noise('paper', it.x, it.y - 30)
    }
    if (it.fell !== null && !it.done && w.time - it.fell > falls) {
      it.done = true
      w.call('knock', it.x, it.y, it, 90)
    }
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const up = y - 26
    const age = w.time - it.stirred
    if (it.fell !== null) girl(b.ctx, x, up)
    if (it.fell === null) {
      const lift =
        age < 2.6 && !w.reduced
          ? R(3 * Math.abs(Math.sin(age * 5)) * (1 - age / 2.6))
          : age < 2.6
            ? 2
            : 0
      heron(b.ctx, x, up)
      if (lift) {
        // The lower corner, and under it a hand's breadth of another drawing.
        for (let v = 0; v < lift * 3; v++)
          b.d(v % 3 ? paper[2] : pen, x + wide / 2 - v - 1, up - lift * 3 + v, v, 1)
        b.line(paper[0], x + wide / 2 - lift * 3, up - 1, x + wide / 2 - 1, up - lift * 3, 1)
      }
      return
    }
    // It leans on the wall below, on the shelf where it came to lie.
    const u = Math.min(1, (w.time - it.fell) / falls)
    heron(
      b.ctx,
      x + (w.reduced ? 0 : R(9 * Math.sin(u * 7) * (1 - u))) + R(50 * u),
      up + R((y + 64 - up) * u * u),
    )
  },
}

/** Whether the heron has come down. */
export const fallen = (w) => w.found.has('marsh/heron-picture')
/** Both drawings with what is written under the first of them. */
export const heronPicture = [
  { id: 'heron-picture', kind, w: wide, h: 74, free: true },
  onlyIf((w) => !fallen(w), label({ text: labels.stilt, look: 'card', up: 10, dx: 22 })),
]
/** What is written under the second one. */
export const boatLabel = onlyIf(fallen, label({ text: labels.boat, look: 'card', up: 4, width: 84 }))
