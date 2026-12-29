import { cream, ink, peach, plum, rose, violet } from '../../art/brush.js'

import { gleam } from '../../art/found.js'

const brass = '#d88b4a'
const silver = '#a9e7dc'

// Salvage belongs to the landscape that produced it. Taking the useful part
// leaves behind the split timber, empty shell, spindle or broken mounting.
const sources = {
  coast({ d, disk, line }, x, y, taken) {
    d(ink, x - 7, y - 15, 15, 16)
    d(brass, x - 6, y - 14, 13, 12)
    d(plum, x - 5, y - 13, 11, 10)
    d(peach, x - 7, y - 15, 15)
    d(ink, x - 4, y - 18, 9, 3)
    line(ink, x - 5, y - 15, x, y - 22)
    line(ink, x, y - 22, x + 5, y - 15)
    if (!taken) {
      disk(rose, x, y - 7, 4, 3)
      d(cream, x, y - 12, 2, 7)
    }
  },
  shore({ d, line }, x, y, taken) {
    for (let j = -1; j <= 1; j++) {
      line('#32706a', x + j * 7, y, x + j * 12, y - 8, 2)
      d('#569783', x + j * 12, y - 10, 3, 5)
    }
    if (taken) return
    d(ink, x - 2, y - 16, 5, 5)
    for (let j = 0; j < 10; j++) {
      const w = 2 + Math.floor(Math.sqrt(j)) + Math.max(0, j - 7)
      d(ink, x - w - 1, y - 13 + j, w * 2 + 3)
      d(brass, x - w, y - 13 + j, w * 2 + 1)
      d(peach, x - w + 1, y - 13 + j, 2)
    }
    d(cream, x - 6, y - 5, 12)
    d(ink, x - 7, y - 3, 15)
    d(brass, x - 1, y - 2, 3, 2)
  },
  drowned({ d, disk, line }, x, y, taken) {
    disk(ink, x, y - 4, 13, 5)
    for (let j = -3; j <= 3; j++) {
      const top = y - 19 + Math.abs(j) * 2
      line(violet, x, y - 3, x + j * 4, top, 3)
      line('#97b0ce', x, y - 3, x + j * 4, top)
    }
    disk(plum, x, y - 5, 10, 3)
    if (!taken) {
      disk(silver, x, y - 9, 5)
      disk('#edffff', x - 1, y - 10, 3)
    }
    d('#599695', x - 9, y - 4, 19, 2)
  },
  amber({ d, line, post }, x, y, taken) {
    post(x - 6, y, 28)
    line(ink, x - 8, y - 20, x + 14, y - 23, 3)
    if (!taken) {
      for (let j = 0; j < 16; j++) {
        const h = 13 - Math.floor(j / 2) + (j % 4)
        d(j % 5 === 0 ? rose : cream, x - 4 + j, y - 20 - j / 8, 1, h)
      }
    }
  },
  ember({ d, disk }, x, y, taken) {
    d(ink, x - 13, y - 13, 26, 14)
    for (let i = 0; i < 4; i++) d(i === 0 ? rose : '#6d3940', x - 12, y - 12 + 3 * i, 22, 2)
    disk(ink, x + 8, y - 6, 6)
    disk(brass, x + 8, y - 6, 5)
    disk(plum, x + 8, y - 6, 3)
    disk(peach, x + 8, y - 6, 2)
    if (!taken) {
      disk('#f1943d', x - 3, y - 12, 4, 6)
      d(cream, x - 5, y - 15, 2, 4)
    }
  },
  root({ d, disk }, x, y, taken) {
    for (const [u, h] of [
      [-8, 9],
      [7, 5],
      [0, 17],
    ]) {
      d(plum, x + u - 2, y - h, 5, h + 1)
      d('#83cdbb', x + u, y - h, 2, h)
      disk(ink, x + u, y - h, 7, 4)
      disk(taken ? violet : '#398e88', x + u, y - h - 1, 6, 3)
      if (!taken) d(silver, x + u - 3, y - h - 3, 5, 2)
    }
  },
  rail({ d, disk }, x, y, taken) {
    d(ink, x - 11, y - 9, 23, 10)
    d(rose, x - 10, y - 8, 21, 3)
    d(violet, x - 1, y - 14, 3, 14)
    if (taken) return
    for (let i = 0; i < 8; i++)
      d(brass, x - 2 + Math.cos((i * Math.PI) / 4) * 8, y - 12 + Math.sin((i * Math.PI) / 4) * 8, 4, 4)
    disk(peach, x, y - 10, 7)
    disk(plum, x, y - 10, 5)
    disk(brass, x, y - 10, 2)
  },
  frost({ d, rock }, x, y, taken) {
    rock(x, y, 14, 11, [ink, plum, '#6782a0', '#a1c6d8'])
    d(ink, x - 9, y - 12, 19, 4)
    if (taken) return
    // Chipped flint wedged between two halves of a dark stone.
    for (let i = 0; i < 16; i++) {
      const a = x + 4 - Math.round(i * 0.64),
        h = y - 25 + i
      const w = Math.min(i + 2, Math.round(i * 0.57) + 5, 19 - i)
      d(ink, a - 2, h, w + 4, 2)
      d('#92c9de', a, h, w)
      d(cream, a, h, 2)
      d('#3e5d7e', a + w - 2, h, 2)
    }
    d('#ffbd64', x - 6, y - 12, 5, 2)
    d('#fff7d2', x + 2, y - 19, 3)
  },
  cloud({ disk, post, line }, x, y, taken) {
    post(x, y, 20)
    if (taken) return
    for (let j = 0; j < 3; j++) {
      disk(ink, x, y - 4 - j * 4, 10, 3)
      disk(peach, x, y - 5 - j * 4, 9, 2)
    }
    line(brass, x - 5, y - 16, x + 1, y - 2, 2)
  },
  glass({ d, rock }, x, y, taken) {
    rock(x, y, 8, 9, [ink, plum, rose, peach])
    if (!taken)
      for (let i = 0; i < 13; i++) {
        const w = 7 - Math.abs(6 - i)
        d(ink, x - w - 1, y - 21 + i, w * 2 + 3)
        d(silver, x - w, y - 21 + i, w)
        d('#4989bf', x, y - 21 + i, w + 1)
      }
  },
  silent({ d, disk }, x, y, taken) {
    d(ink, x - 12, y - 6, 25, 7)
    disk(ink, x, y - 12, 12)
    disk(rose, x, y - 12, 10)
    disk(plum, x, y - 12, 9)
    if (!taken)
      for (let i = 0; i < 42; i++) {
        const r = i * 0.18
        d(peach, x + Math.cos(i / 3) * r, y - 12 + Math.sin(i / 3) * r, 2, 2)
      }
  },
  basin({ d, line, disk }, x, y, taken) {
    for (const dir of [-1, 1]) {
      line(ink, x, y - 16, x + 10 * dir, y - 1, 3)
      line(rose, x, y - 15, x + 10 * dir, y)
    }
    disk(ink, x, y - 20, 9)
    disk(brass, x, y - 20, 8)
    disk(taken ? plum : '#4280a5', x, y - 20, 6)
    if (!taken) d(silver, x - 4, y - 24, 5, 3)
  },
}

export function salvage(b, id, x, y, t, taken) {
  if (!taken) b.disk('#ffd98620', x, y - 13, 17, 15)
  sources[id](b, x, Math.round(y), taken)
  if (taken) return
  const top = y - 36 + Math.round(2 * Math.sin(t * 2))
  gleam(b, x, top, t)
}
