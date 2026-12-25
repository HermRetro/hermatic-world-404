import { ink, plum, rose, peach, cream } from '../../art/brush.js'
import { star } from '../details.js'
import { beam, bloom, deck, post } from './craft.js'

export function timber(b, floor, roof = false) {
  const { left, right, y } = floor
  const { d, line, rnd } = b
  const x = left - 18,
    w = right - left + 36
  const height = roof ? 102 : 137
  const top = y - height
  d('#281831', x, top, w, height)
  for (let v = y - 10; v >= top; v -= 10) {
    const tone = rnd() < 0.5 ? '#4b293d' : '#552b3d'
    d(tone, x, v, w, 9)
    d('#703548', x, v, w)
    for (let i = 0; i < w - 19; i += 17) {
      d('#352039', x + i, v + 2 + rnd() * 6, 2 + rnd() * 12)
      d('#623143', x + i + rnd() * 9, v + 2 + rnd() * 4, 5)
    }
    for (let i = x + 26 + rnd() * 50; i < x + w - 4; i += 78) {
      d('#2b1b32', i, v, 2, 10)
      d('#86424a', i - 3, v + 4, 2)
    }
  }
  for (let i = x + 50; i < x + w - 34; i += 82) post(b, i, top, y, 31)
  for (const i of [x + 4, x + w - 5]) post(b, i, top, y)
  for (let i = 0; i < 3; i++) d('#170f282d', x, top, w, 14 + i * 10)
  beam(b, x - 3, top - 1, w + 6)
  if (roof) {
    const mid = x + w / 2
    for (let i = x - 19; i <= x + w + 19; i++) {
      const rise = (w / 2 + 19 - Math.abs(i - mid)) * 0.38
      const r = top - Math.round(rise)
      if (i >= x && i < x + w) {
        d('#311e34', i, r, 1, top - r)
        d(i % 10 === 0 ? '#201932' : '#48263b', i, r, 1, top - r - 1)
      }
      const tile = Math.floor(Math.abs(i - mid) / 12)
      d(ink, i, r - 7, 1, 17)
      d('#9f454b', i, r - 5, 1, 8)
      d(tile % 3 ? '#da6953' : '#b55752', i, r - 5, 1, 5)
      d(peach, i, r - 5)
      if (Math.abs(i - mid) % 12 < 1) d('#652c40', i, r - 4, 1, 8)
      d('#87414b', i, r + 6, 1, 2)
    }
    for (const side of [-1, 1]) line('#251a32', mid - 3, top - 69, mid + side * 67 - 3, top, 6)
    post(b, mid, top - 68, top + 5)
    beam(b, x - 7, top - 2, w + 14)
  }
  deck(b, floor)
}

export function windowPane(b, x, y, night, sun = true) {
  const { d, disk, pine, rnd } = b
  d(ink, x - 27, y - 65, 55, 66)
  d('#b35b51', x - 25, y - 63, 51, 63)
  const sky = night
    ? ['#20294d', '#374776', '#536195', '#877ca8', '#526185']
    : ['#805276', '#c36972', '#ef8666', '#ffcb81', '#946580']
  for (let i = 0; i < 4; i++) d(sky[i], x - 23, y - 61 + i * 11, 47, 11)
  if (sun) disk(night ? '#cce3eb' : '#ffdf8f', x + 11, y - 43, 8)
  if (sun && night) disk(sky[1], x + 8, y - 46, 7)
  for (let i = -23; i <= 23; i++) {
    const v = Math.round(y - 20 - 4 * Math.sin(0.16 * i) - rnd() * 3)
    d(sky[4], x + i, v, 1, y - 15 - v)
  }
  d(night ? '#39446a' : '#694e6b', x - 23, y - 18, 47, 16)
  if (sun)
    for (let i = 0; i < 17; i++)
      d(night ? '#91b8d4' : '#ffb77c', x + 7 + rnd() * 9, y - 17 + rnd() * 13, 2 + rnd() * 4)
  for (let i of sun ? [-18, -12, -6, 20] : [-17, -9, 3, 10, 17])
    pine(x + i, y - 4, 15 + rnd() * (sun ? 19 : 38), plum)
  b.view?.(x - 23, y - 61, 47, 57)
  d(ink, x - 1, y - 62, 3, 60)
  d(ink, x - 24, y - 34, 49, 3)
  d(rose, x - 24, y - 31, 49)
  d('#fff6c21c', x - 22, y - 60, 4, 55)
  beam(b, x - 31, y - 4, 63)
  bloom(b, x, y - 31, 42, night ? '#90bafa' : '#ffb467')
}

export function trunk({ d }, x, y) {
  d(ink, x - 23, y - 24, 47, 24)
  d('#a45848', x - 21, y - 22, 43, 20)
  d('#6a3743', x - 21, y - 14, 43, 12)
  for (let i = 0; i < 4; i++) d('#87404a', x - 21, y - 13 + i * 3, 43)
  for (const n of [-17, 14]) {
    d('#382c46', x + n, y - 22, 4, 20)
    d('#b06b65', x + n + 1, y - 20, 1, 17)
    d(peach, x + n + 1, y - 18, 2)
  }
  d(peach, x - 21, y - 22, 43)
  d(ink, x - 21, y - 15, 43, 2)
  d(peach, x - 3, y - 17, 7, 7)
  d(ink, x, y - 15, 2, 3)
}

export function desk(b, x, y) {
  const { d, line } = b
  for (const n of [-28, 28]) post(b, x + n, y - 27, y)
  beam(b, x - 38, y - 30, 77)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 16; i++) {
      const v = y - 35 - i * 0.23
      d('#cc835e', x + side * i, v, 1, 5 + i * 0.23)
      d('#ffe39e', x + side * i, v, 1, 3)
    }
    line(cream, x, y - 35, x + side * 16, y - 39, 2)
    line('#934d50', x + side * 4, y - 34, x + side * 12, y - 36)
  }
  d(ink, x + 20, y - 40, 11, 10)
  d('#427881', x + 21, y - 39, 9, 8)
  d('#aef0c3', x + 22, y - 37, 2, 4)
  line(peach, x + 25, y - 39, x + 32, y - 53)
  line(cream, x + 28, y - 48, x + 32, y - 55, 3)
}

export function mural({ d, line, rnd }, x, y) {
  d(ink, x - 51, y - 27, 103, 55)
  d('#ae6656', x - 49, y - 25, 99, 51)
  d(peach, x - 49, y - 25, 99)
  d('#233052', x - 47, y - 23, 95, 47)
  for (let i = 0; i < 73; i++) d('#617293', x - 45 + rnd() * 90, y - 22 + rnd() * 41)
  const points = [
    [-36, 10],
    [-18, -9],
    [0, 7],
    [13, -13],
    [36, 0],
  ]
  for (let i = 1; i < points.length; i++) {
    const [u, v] = points[i - 1],
      [a, b] = points[i]
    line('#a4858e', x + u, y + v, x + a, y + b)
  }
  for (const [u, v] of points) star({ d }, x + u, y + v, 2)
}

export function pot({ d, line, disk }, x, y) {
  for (let i = -3; i <= 3; i++) {
    const a = x + i * 4,
      v = y - 30 + Math.abs(i) * 4
    line('#417065', x, y - 8, a, v, 2)
    disk(i % 2 ? '#40816d' : '#5caa74', a, v, 3, 4)
    d('#c4d47d', a - 2, v - 3, 3, 2)
    if (i % 2) d('#f49260', a, v - 5, 3, 3)
  }
  d(ink, x - 8, y - 12, 17, 12)
  d('#ab5048', x - 6, y - 10, 13, 9)
  d('#df7550', x - 5, y - 10, 5, 8)
  d(rose, x - 9, y - 13, 19, 4)
  d(peach, x - 9, y - 13, 19)
}

export function barrel({ d }, x, y) {
  for (let j = 0; j < 35; j++) {
    const w = 14 + Math.round(2 * Math.sin((Math.PI * j) / 34))
    const v = y - 35 + j
    d(ink, x - w, v, 2 * w + 1)
    for (let i = -2; i <= 2; i++)
      d(['#74384b', '#c87758', '#a7564a', '#79404b', '#533044'][i + 2], x + i * (w - 2) * 0.4 - 2, v, 5)
  }
  for (let a of [34, 27, 10, 4]) {
    d(ink, x - 16, y - a, 33, 4)
    d('#64526a', x - 15, y - a + 1, 31, 2)
    d('#da8d71', x - 10, y - a + 1, 9)
    d(peach, x - 8, y - a + 1, 3)
  }
}
