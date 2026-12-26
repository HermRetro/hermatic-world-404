import { cream, ink, peach } from '../../../art/brush.js'
import { tinySketch } from '../../sketchbook.js'

// What she has pinned to the wood. Nothing covers a painted square, the
// reading lamp, or the corner she can carry home in her pocket.
const red = '#e9554c'
const amber = '#e59856'
const jade = '#61c4b1'
const dark = '#26324b'

function umbrella({ d, disk }, x, y, gotPost) {
  d(ink, x - 1, y - 17, 3, 15)
  d(peach, x, y - 16, 1, 14)
  d(peach, x - 3, y - 3, 4)
  d(peach, x - 3, y - 5, 1, 3)
  for (let i = -10; i <= 10; i++) {
    const h = Math.round(7 * Math.sqrt(1 - (i / 10) ** 2))
    const a = i < -4 || i > 3
    d(ink, x + i, y - h - 9, 1, h + 3)
    d(a ? '#30788d' : jade, x + i, y - h - 8, 1, h)
    d(a ? jade : '#ade5c2', x + i, y - h - 8)
  }
  for (const n of [-7, 0, 7]) disk(dark, x + n, y - 7, 2, 1)
  if (!gotPost) return
  d(ink, x + 5, y - 7, 10, 7)
  d(cream, x + 6, y - 6, 8, 5)
  d('#cc7b5d', x + 7, y - 5, 6)
  d(red, x + 9, y - 4, 2, 2)
}

function farStar({ disk, d }, x, y) {
  disk(ink, x, y - 9, 8)
  disk(amber, x, y - 9, 7)
  disk(dark, x, y - 9, 6)
  disk('#4d6887', x - 1, y - 10, 4)
  for (let i = -6; i <= 6; i++) {
    const n = Math.max(0, Math.round(6 / (1 + Math.abs(i) * 2)) - (i ? 1 : 0))
    d(i < 0 ? cream : peach, x - n, y - 9 + i, 2 * n + 1)
  }
  d(cream, x - 4, y - 14, 3)
  d(cream, x + 3, y - 11)
}

function seat({ d }, x, y) {
  for (const u of [-9, 7]) {
    d(ink, x + u - 1, y + 4, 4, 14)
    d('#df9759', x + u, y + 4, 2, 13)
  }
  for (const v of [3, 7, 12]) {
    d(ink, x - 13, y + v - 1, 27, 5)
    d('#a9554c', x - 12, y + v, 25, 3)
    d(peach, x - 12, y + v, 25)
  }
  d('#542c43', x - 5, y + 2, 6, 16)
  d(red, x - 4, y + 2, 4, 15)
  for (const n of [4, 6, 14, 16]) d(cream, x - 4, y + n, 4)
  d(red, x - 4, y + 17, 1, 3)
  d(red, x - 2, y + 17, 1, 2)
}

function flowers({ d, line, disk }, x, y) {
  for (const [u, v] of [
    [-7, 4],
    [7, 6],
    [1, 3],
  ]) {
    line('#35605b', x, y + 14, x + u, y + v, 2)
    line(jade, x, y + 14, x + u, y + v)
    disk(ink, x + u, y + v, 3)
    d(cream, x + u - 1, y + v - 2, 3, 5)
    d(cream, x + u - 2, y + v - 1, 5, 3)
    d(amber, x + u, y + v)
  }
  d(ink, x - 6, y + 10, 13, 4)
  d(ink, x - 5, y + 14, 10, 6)
  d('#cd6c50', x - 4, y + 13, 8, 6)
  d(peach, x - 5, y + 11, 11, 2)
  d('#863e4e', x + 2, y + 14, 2, 5)
}

function pinned({ d, disk }, x, y, sketch, tied) {
  if (tied) {
    for (let u = -30; u < 31; u++) {
      const v = 4 + Math.round(9 * (1 - (u / 30) ** 2))
      d('#69273b', x + u, y + v, 1, 3)
      d(red, x + u, y + v)
    }
    for (const end of [-30, 30]) {
      disk(ink, x + end, y + 4, 2)
      disk(peach, x + end, y + 4, 1)
    }
  }
  if (!sketch) return
  d(ink, x - 11, y + 5, 22, 17)
  d('#c38869', x - 10, y + 6, 20, 15)
  d('#ffedc4', x - 10, y + 6, 20, 14)
  tinySketch(d, sketch, x - 8, y + 9)
  disk(ink, x, y + 5, 3)
  disk(red, x, y + 5, 2)
  d(cream, x - 1, y + 4, 2)
}

export function keepsakes(b, g, x, y, size) {
  const found = g.wild.found
  const shore = found.has('marsh/lower-ebb')
  const post = found.has('page:lower-ebb')
  const wool = found.has('road/shared-bench')
  const pot = found.has('deadair/flowers')
  const sketch = g.notes?.entries.findLast((entry) => entry.sketch)?.sketch
  const tied = !!g.notes?.threads.length
  const mid = x + size / 2
  const bottom = y + size

  if (size === 48) {
    const { d } = b
    if (shore) {
      d(jade, x + 5, y - 5, 6, 2)
      d(peach, x + 8, y - 3, 1, 2)
      if (post) d(cream, x + 10, y - 3, 3, 2)
    }
    if (g.restored) {
      d(cream, x + 38, y - 6, 1, 5)
      d(peach, x + 36, y - 4, 5)
    }
    if (wool) {
      d(peach, x + 5, bottom + 2, 7, 2)
      d(red, x + 7, bottom + 1, 2, 5)
    }
    if (pot) {
      d(cream, x + 37, bottom + 1, 4, 2)
      d(amber, x + 38, bottom + 3, 2, 3)
    }
    if (tied) d(red, mid - 6, bottom + 2, 13)
    if (sketch) {
      d(cream, mid - 2, bottom + 2, 5, 4)
      d(red, mid, bottom + 1, 1, 2)
    }
    return
  }
  const side = Math.round(size / 6)
  if (shore) umbrella(b, x + side, y, post)
  if (g.restored) farStar(b, x + size - side, y)
  if (wool) seat(b, x + 23, bottom)
  if (pot) flowers(b, x + size - 23, bottom)
  pinned(b, mid, bottom, sketch, tied)
}
