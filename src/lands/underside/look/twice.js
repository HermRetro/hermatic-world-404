import { ink } from '../../../art/brush.js'
import { penOf } from './pair.js'

// Whatever the bath house has it has twice: once on its floor and once, the other way up, on its ceiling. A
// drawing here is made for the floor and turned over for the other one, so the two are always the same.
const plum = ['#24152f', '#41234b', '#5f3258', '#8f4d63']
const rose = ['#7a3357', '#b34a5f', '#e0706a', '#ffb29a']
const brass = ['#5c344a', '#a85c50', '#ed965b', '#ffcc87']
const glass = ['#24506a', '#4a9392', '#8cc7b0', '#dfe8c4']

/** A row of changing cabins with louvred doors; the one at `open` stands ajar. */
export const cabins = (count, open = -1) => ({
  wide: count * 28 + 6,
  tall: 62,
  paint(p, wide) {
    p(ink, 0, 0, wide, 60)
    p(plum[1], 1, 0, wide - 2, 58)
    p(brass[0], 0, 56, wide, 5)
    p(brass[1], 0, 57, wide, 3)
    p(brass[3], 0, 60, wide, 1)
    for (let n = 0; n < count; n++) {
      const x = 5 + n * 28
      p(plum[0], x - 1, 3, 26, 50)
      if (n === open) {
        // Somebody hung up a towel and has not come back for it.
        p(plum[1], x + 7, 3, 17, 49)
        p(glass[2], x + 13, 26, 7, 17)
        p(glass[3], x + 13, 26, 7, 2)
        p(glass[1], x + 13, 31, 7, 2)
        p(brass[2], x + 16, 43, 1, 3)
      }
      const door = n === open ? 6 : 24
      p(rose[0], x, 5, door, 47)
      p(rose[1], x, 5, 2, 47)
      if (n === open) continue
      p(rose[1], x, 50, 24, 2)
      for (let j = 0; j < 7; j++) p(j % 2 ? rose[1] : plum[1], x + 4, 11 + j * 3, 16, 1)
      p(plum[0], x + 10, 40, 4, 5)
      p(rose[2], x + 10, 40, 4, 1)
      p(brass[3], x + 20, 26, 2, 3)
    }
  },
})

/** A basin on a foot, its tap, and a round mirror over it. */
export const basin = {
  wide: 30,
  tall: 58,
  paint(p) {
    p(ink, 10, 0, 10, 17)
    p(glass[1], 11, 0, 8, 17)
    p(glass[2], 11, 0, 3, 17)
    p(ink, 1, 15, 28, 9)
    p(glass[2], 2, 16, 26, 7)
    p(glass[3], 2, 21, 26, 2)
    p(glass[1], 5, 16, 20, 1)
    p(brass[0], 13, 23, 4, 8)
    p(brass[2], 14, 23, 2, 8)
    p(brass[2], 14, 29, 7, 2)
    for (let j = 0; j < 20; j++) {
      const half = Math.round(Math.sqrt(100 - (j - 9.5) ** 2))
      p(brass[1], 15 - half - 1, 36 + j, 2 * half + 2, 1)
      p(j > 9 ? glass[0] : '#1d4058', 15 - half + 1, 36 + j, 2 * half - 2, 1)
      if (j > 4 && j < 15) p(glass[1], 15 - half + 4 + (15 - j) / 2, 36 + j, 3, 1)
    }
  },
}

/** A clock as tall as she is. The hands show the same time to both floors, each in its own way. */
export const clock = {
  wide: 22,
  tall: 66,
  paint(p) {
    p(ink, 1, 0, 20, 64)
    p(rose[0], 2, 1, 18, 62)
    p(rose[1], 2, 1, 3, 62)
    p(brass[1], 0, 0, 22, 4)
    p(brass[1], 0, 61, 22, 3)
    p(brass[3], 0, 64, 22, 1)
    p(plum[0], 7, 8, 8, 28)
    p(brass[2], 10, 14, 1, 20)
    p(brass[3], 8, 11, 5, 5)
    p(ink, 3, 41, 16, 17)
    p(glass[3], 4, 42, 14, 15)
    p(ink, 10, 48, 1, 8)
    p(ink, 6, 49, 5, 1)
  },
}

/** Pipes along the wall of the showers: one great wheel in the middle, and the same branches up and down. */
export const pipes = {
  w: 150,
  h: 236,
  paint({ d }, wide, tall) {
    const p = penOf(d, tall, false)
    const tube = (x, y, w, h) => {
      p(ink, x - 1, y - 1, w + 2, h + 2)
      p(brass[1], x, y, w, h)
      if (w > h) p(brass[2], x, y + h - 2, w, 1)
      else p(brass[2], x + 1, y, 1, h)
    }
    const sleeve = (x, y, across) => (across ? p(brass[3], x - 1, y, 9, 2) : p(brass[3], x, y - 1, 2, 9))
    const [middle, half] = [tall / 2, wide / 2]
    tube(half - 3, 0, 7, tall)
    for (const s of [-1, 1]) {
      const y = middle + s * 74
      tube(20, y - 3, wide - 40, 6)
      for (const x of [20, wide - 26]) {
        const [from, to] = s > 0 ? [y, tall] : [0, y]
        tube(x, from, 6, to - from)
        sleeve(x, s > 0 ? tall - 14 : 12, true)
      }
      sleeve(half - 3, y + 8, true)
      sleeve(half - 3, y - 10, true)
      sleeve(40, y - 4, false)
      sleeve(wide - 42, y - 4, false)
    }
    // The wheel that would turn it off, if it had not been painted over so often.
    for (let j = -19; j <= 19; j++) {
      const w = Math.round(Math.sqrt(361 - j * j))
      const hole = Math.abs(j) < 14 ? Math.round(Math.sqrt(196 - j * j)) : 0
      for (const s of [-1, 1]) {
        const x = s < 0 ? half - w : half + hole
        p(rose[1], x, middle + j, w - hole + 1, 1)
        p(s < 0 ? rose[2] : rose[0], s < 0 ? x : x + w - hole, middle + j, 1, 1)
      }
      if (Math.abs(j) < 14) p(rose[1], half - 2, middle + j, 4, 1)
    }
    p(rose[1], half - 14, middle - 2, 28, 4)
    p(brass[3], half - 3, middle - 3, 6, 6)
  },
}

/** A rose as wide as a room, for the shower that is as tall as a house. */
export const showerhead = {
  wide: 84,
  tall: 26,
  paint(p, wide) {
    p(ink, 28, 0, 28, 6)
    p(brass[1], 29, 0, 26, 6)
    p(brass[2], 29, 0, 4, 6)
    for (let j = 0; j < 14; j++) {
      const half = 16 + Math.round(24 * Math.sin((Math.PI * j) / 28))
      p(ink, wide / 2 - half - 1, 5 + j, 2 * half + 2, 1)
      p(brass[1], wide / 2 - half, 5 + j, 2 * half, 1)
      p(brass[2], wide / 2 - half, 5 + j, 5, 1)
      p(brass[0], wide / 2 + half - 6, 5 + j, 6, 1)
    }
    p(ink, 0, 18, wide, 6)
    p(brass[2], 1, 19, wide - 2, 4)
    p(brass[3], 1, 22, wide - 2, 1)
    for (let x = 6; x < wide - 4; x += 6) p(brass[0], x, 19, 2, 2)
  },
}
