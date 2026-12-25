import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, cream } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { leaf } from './roofs.js'
import { order } from './order.js'

// Pim's board on the wall of the post office. The evening is painted a second time for it, as large as four
// steps of hers, because nothing would be left of the large one at that size.
const R = Math.round
const S = Math.sin
const night = '#1e1734'
const card = { w: 24, h: 18 }
/** The window that is missing, on Nell's small card. */
const gap = { x: 12, y: 1, w: 3, h: 4 }

function air({ d, disk }) {
  const tones = ['#262650', '#373262', '#4f3d6f', '#6f4a74', '#955a74', '#bb686e', '#d97e66', '#f09a64']
  for (const [i, tone] of tones.entries()) d(tone, 0, i * 3 + (i ? 1 : 0), 96, 40)
  disk('#d97e66', 37, 10, 8, 6)
  disk('#f09a64', 37, 10, 6, 5)
  disk('#f4613f', 37, 10, 4)
  d('#ff8450', 35, 8, 4, 3)
  for (const [x, y] of [
    [52, 2],
    [68, 1],
    [74, 3],
    [94, 3],
    [46, 1],
  ])
    d(cream, x, y)
  d('#8a5a94', 68, 14, 28, 2)
  d('#6b4a88', 74, 13, 14, 1)
  d('#e08a86', 70, 16, 26, 1)
  // Far houses.
  for (let x = 26; x < 96; x++) d('#8f5670', x, 26 - R(1.4 * S(x * 0.24)), 1, 9)
  for (const [x, y] of [
    [28, 28],
    [31, 27],
    [55, 28],
    [77, 27],
    [80, 25],
    [84, 26],
    [92, 26],
    [94, 28],
  ])
    d('#ffcc87', x, y)
}

function over({ d, line }) {
  // Towers, and the line between them.
  for (const x of [59, 84]) {
    d(night, x - 3, 11, 1, 22)
    d(night, x + 3, 11, 1, 22)
    line('#7b4f66', x - 2, 14, x + 2, 20)
    line('#7b4f66', x + 2, 20, x - 2, 26)
    d(night, x - 4, 3, 9, 9)
    d('#ffc870', x - 3, 4, 7, 7)
    d('#5b4470', x - 2, 1, 5, 1)
    d('#5b4470', x - 4, 2, 9, 1)
    d('#8b5a68', x - 5, 11, 11, 1)
  }
  d('#4a9392', 57, 6, 3, 1)
  d('#efa06b', 57, 7, 3, 2)
  d('#efa06b', 61, 5, 1, 3)
  d('#857d96', 57, 9, 5, 2)
  d('#e8a24a', 84, 5, 3, 1)
  d('#e8a24a', 83, 6, 5, 1)
  d('#ffda9e', 84, 7, 3, 1)
  d(cream, 84, 8, 2, 1)
  d('#efa855', 84, 9, 4, 2)
  d('#4a9392', 81, 6, 1, 4)
  for (let x = 64; x < 80; x++) d(cream, x, 3 + R(5 * (1 - ((x - 71.5) / 8) ** 2)))
  d('#ef8a3c', 68, 8, 3, 3)
  d('#ef8a3c', 73, 8, 3, 3)
  d(cream, 69, 9)
  d(cream, 74, 9)
}

function houses({ d, disk }) {
  // Number 3, with a green hat in the roof.
  d('#6b4965', 0, 19, 26, 15)
  d('#4a2f48', 11, 20, 1, 14)
  d('#4a2f48', 21, 20, 1, 14)
  for (let v = 0; v < 10; v++) {
    d(v % 3 === 2 ? '#823a40' : '#b9523c', 0, 9 + v, 21 + R(v * 0.7), 1)
    d('#e98550', 2 + ((v * 7) % 17), 9 + v, 3, 1)
  }
  d('#ffbd7a', 0, 9, 21, 1)
  d(night, 0, 19, 28, 1)
  d('#8a4a50', 3, 5, 3, 4)
  d('#b9523c', 11, 7, 4, 1)
  d('#b9523c', 9, 8, 8, 1)
  d(night, 8, 9, 10, 8)
  d('#ffc870', 9, 10, 8, 6)
  d('#4a9392', 11, 10, 3, 1)
  d('#4a9392', 10, 11, 6, 1)
  d('#efa06b', 11, 12, 3, 1)
  d('#a9543f', 11, 13, 3, 1)
  d('#4c8570', 10, 14, 5, 2)
  d(cream, 15, 13, 2, 2)
  d(night, 13, 22, 8, 7)
  d('#ffc870', 14, 23, 6, 5)
  d('#ffe7a6', 14, 23, 3, 3)
  d('#7b4350', 16, 23, 1, 5)
  d('#3f6d78', 23, 26, 3, 8)
  d('#ffc870', 23, 24, 3, 1)
  // The house behind, and a hat between its chimneys.
  d('#573c5f', 41, 20, 13, 13)
  d('#5b4470', 41, 16, 12, 4)
  d('#d9827a', 41, 16, 11, 1)
  for (const x of [43, 47, 50]) d('#ffc870', x, 22, 2, 2)
  d('#857d96', 43, 7, 2, 2)
  d('#efc05a', 42, 9, 4, 1)
  d('#efa855', 40, 10, 8, 1)
  d('#5a5978', 41, 11, 6, 5)
  d(cream, 42, 12)
  d(cream, 44, 12)
  d('#ca6a55', 49, 13, 2, 3)
  // Number 4.
  for (const [y, half] of [
    [12, 1],
    [13, 2],
    [15, 3],
    [16, 4],
  ]) {
    d(night, 37 - half - 1, y, 2 * half + 3, 34 - y)
    d('#9a5f6c', 37 - half, y, 2 * half + 1, 34 - y)
    d(y === 12 ? '#ffbd7a' : '#c9836c', 37 - half, y, 2 * half + 1, 1)
  }
  d('#d98a5e', 35, 18, 5, 6)
  // Number 5, a pilot and a kettle.
  d('#4f5680', 58, 18, 17, 16)
  for (let v = 0; v < 6; v++) {
    d(v % 3 === 2 ? '#823a40' : '#b9523c', 61 - R(v * 0.8), 12 + v, 11 + R(v * 1.6), 1)
    d('#e98550', 60 + ((v * 5) % 11), 12 + v, 3, 1)
  }
  d('#ffbd7a', 61, 12, 11, 1)
  d(night, 57, 18, 19, 1)
  d(night, 64, 19, 7, 6)
  d('#ffc870', 65, 19, 5, 5)
  d('#98544e', 66, 20, 3, 1)
  d('#99e3ca', 66, 21, 2, 1)
  d('#efa06b', 66, 22, 3, 2)
  disk('#4a9392', 61, 23, 1)
  d('#efa855', 59, 25, 4, 1)
  d('#b9523c', 71, 28, 3, 6)
  d('#ffc870', 72, 29, 1, 2)
  d(cream, 73, 23, 3, 2)
}

/** Somebody small: hat, face, coat, and what the feet stand in. */
function one({ d }, x, y, [hat, face, coat, legs], wide = 5, tall = 8) {
  d(night, x - 2, y - tall, 5, tall)
  d(hat, x - (wide >> 1), y - tall, wide, 2)
  d(face, x - 1, y - tall + 2, 3, 2)
  d(coat, x - 2, y - tall + 4, 5, tall - 6)
  d(legs, x - 1, y - 2, 3, 2)
}

function company(p) {
  const { d, disk } = p
  d('#6a4664', 0, 33, 96, 2)
  one(p, 6, 34, ['#f0e2cf', '#c77a56', '#4a9392', '#30546a'])
  disk('#efa855', 11, 25, 2)
  d('#ffe7a6', 11, 25)
  d('#904754', 9, 28)
  one(p, 38, 34, ['#4a9392', '#c77a56', '#ba4e5d', '#30546a'])
  d('#d48a59', 35, 30, 1, 3)
  d('#ba4e5d', 41, 27, 1, 3)
  for (let x = 42; x < 60; x++) d(cream, x, R(26 - (x - 42) * 0.25 + 2.6 * S(((x - 42) / 17) * Math.PI)))
  d('#99e3ca', 44, 28, 2, 3)
  d('#f3e0d0', 47, 28, 4, 4)
  d('#ba4e5d', 52, 27, 2, 3)
  d('#e17c50', 55, 26, 2, 3)
  // Pim, who is sitting, and his sack.
  d('#98544e', 60, 30, 5, 4)
  d(cream, 61, 29, 2, 1)
  one(p, 67, 35, ['#70558c', '#ffda9e', '#5c4678', '#3a3656'], 4)
  // The lamp at the end, Sol, and a white dog.
  d(night, 76, 24, 1, 10)
  d('#ffe7a6', 76, 21, 1, 3)
  one(p, 81, 36, ['#4a9392', '#efa06b', '#63548a', '#3f3760'], 5)
  d('#99e3ca', 78, 29, 1, 2)
  d('#fbeee0', 88, 31, 6, 3)
  d('#ffffff', 86, 29, 4, 4)
  d('#ffffff', 90, 28, 1, 2)
  d('#c5aeb4', 85, 29, 1, 3)
  d('#11172f', 87, 30)
}

function ashore(p) {
  const { d, disk } = p
  d('#4b3859', 0, 35, 96, 9)
  d('#eda06c', 0, 34, 77, 1)
  for (let y = 37; y < 43; y += 2) for (let x = (y >> 1) % 2; x < 96; x += 5) d('#60476a', x, y, 3, 1)
  for (let v = 0; v < 5; v++) d(v % 2 ? '#4b3859' : '#c98066', 77 - (v >> 1), 35 + v * 2, 20, 1)
  d('#6d4a62', 0, 43, 96, 10)
  d('#7f5669', 0, 47, 96, 6)
  d('#191430', 2, 38, 4, 5)
  d('#8a5a4c', 3, 40, 2, 2)
  d('#0e1030', 63, 38, 3, 3)
  for (const [x, w] of [
    [7, 35],
    [51, 34],
  ]) {
    d('#d97e55', x, 49, w, 1)
    d(night, x, 50, w, 1)
    d('#7b4350', x + 2, 50, 2, 2)
    d('#7b4350', x + w - 4, 50, 2, 2)
  }
  one(p, 12, 51, ['#efa855', '#ffda9e', '#40679a', '#2c4a72'])
  d('#b9694f', 17, 47, 14, 2)
  d('#ffd08a', 18, 46, 12, 1)
  d(night, 24, 45, 1, 4)
  d('#cfd9e0', 19, 47, 5, 1)
  one(p, 36, 51, ['#e17c50', '#ffda9e', '#ae5567', '#543751'], 8, 9)
  d(cream, 34, 42)
  d(cream, 37, 42)
  one(p, 55, 51, ['#e8d3c0', '#efa06b', '#ba4e5d', '#4a9392'])
  d(cream, 57, 43)
  d('#efa06b', 59, 45, 1, 2)
  d('#efa06b', 61, 45, 1, 2)
  d('#ffe7a6', 59, 49, 2, 2)
  d('#40364f', 69, 47, 6, 2)
  d('#40364f', 73, 45, 3, 2)
  one(p, 82, 51, ['#fce2bb', '#ffda9e', '#98544e', '#3a3656'])
  d('#3f3a63', 77, 46, 3, 1)
  d('#7b4350', 76, 47, 5, 1)
  disk('#efa855', 82, 48, 1)
}

function afloat(p) {
  const { d } = p
  for (const [i, tone] of ['#7d5a86', '#5a578a', '#44507f', '#334272', '#2b3966'].entries())
    d(tone, 0, 53 + i * 4, 96, 20)
  d('#f3d3c0', 0, 53, 96, 1)
  for (let y = 54; y < 72; y++)
    if (y % 3) d(y < 60 ? '#ff7a4c' : '#e5573f', 34 - (y % 2), y, 6 + (y % 2) * 2, 1)
  for (const [x, y] of [
    [15, 55],
    [59, 55],
    [68, 56],
    [76, 55],
    [48, 55],
  ])
    d('#ffb45c', x, y, 4, 1)
  // Ren, up to the chin.
  d('#e5483f', 9, 55, 2, 1)
  d('#e5483f', 12, 55, 2, 1)
  d('#4f8a5c', 9, 56, 5, 1)
  d('#c0603f', 10, 57, 3, 2)
  d(night, 9, 59, 6, 6)
  d('#efa855', 9, 60, 5, 5)
  d('#30546a', 11, 61, 3, 3)
  d('#c9b6cc', 6, 65, 11, 1)
  d('#6d6a8c', 9, 67, 5, 2)
  // Osa and a boat of paper.
  d('#efb860', 27, 55, 3, 1)
  d('#d99648', 25, 56, 7, 1)
  d('#c77a56', 27, 57, 3, 2)
  d('#4a9392', 26, 59, 5, 3)
  d('#8b4a4c', 21, 62, 13, 2)
  d('#e98a5c', 20, 61, 1, 2)
  d('#e98a5c', 34, 61, 1, 2)
  d('#ffc870', 22, 58, 1, 2)
  d('#ffffff', 37, 65, 5, 1)
  d('#ffffff', 38, 66, 3, 1)
  d('#ffffff', 39, 63, 1, 2)
  // The jetty.
  for (let y = 48; y < 67; y++) d(y % 2 ? '#9a5a56' : '#7b4350', 90, y, 5, 1)
  d('#f0a06a', 53, 67, 43, 1)
  d('#7b4350', 53, 68, 43, 1)
  for (const x of [66, 78, 93]) d('#8b4a4c', x, 69, 2, 3)
  d('#8b4a4c', 53, 57, 2, 15)
  d('#c9adab', 56, 58, 2, 2)
  d('#e17c50', 56, 60, 2, 4)
  d(cream, 56, 61, 2, 1)
  d('#e17c50', 58, 63, 1, 1)
  for (let i = 0; i < 5; i++) d('#ffffff', 60, 59 + i, 1 + i, 1)
  d('#dcd8ea', 62, 64, 1, 2)
  // Two on one seat.
  d('#d97e55', 80, 64, 12, 1)
  one(p, 83, 67, ['#555073', '#efa06b', '#3a3656', '#22243f'], 6, 10)
  one(p, 89, 67, ['#4a9392', '#c77a56', '#cf554a', '#30546a'], 5, 9)
  d(cream, 89, 57)
  d('#e8ab90', 82, 69, 3, 1)
  d('#b97f7c', 88, 69, 3, 1)
}

function twig({ d }) {
  for (let x = 0; x < 30; x++) d('#2c2036', x, 2 + R((x / 30) ** 2 * 5), 1, x < 14 ? 2 : 1)
  for (const [x, y, w] of [
    [0, 0, 8],
    [10, 0, 8],
    [21, 2, 5],
    [27, 7, 3],
  ]) {
    d('#1f2440', x, y, w, 2)
    d('#4a5c56', x + 1, y, 2, 1)
    d('#e8b04a', x + w - 2, y + 1, 1, 1)
  }
  d('#ffd23f', 18, 7, 2, 1)
  for (const [x, y] of [
    [31, 8],
    [33, 9],
    [36, 8],
    [38, 10],
    [40, 9],
  ]) {
    d('#2a1430', x, y, 2, 1)
    d('#ffd23f', x + 1, y)
  }
}

let done = null
function small() {
  if (done) return done
  done = canvas(96, 72)
  const p = brush(done.getContext('2d'), 404)
  for (const part of [air, over, houses, twig, company, ashore, afloat]) part(p)
  return done
}

/** The seventeenth, three by four: hair, a face between two round things, and a light. */
function tiny({ d }, x, y) {
  d('#2a2140', x, y, 3, 1)
  d('#fff3bb', x + 2, y)
  d('#eeb68e', x, y + 1, 2, 2)
  d('#99e3ca', x, y + 1)
  d('#fff3bb', x + 2, y + 1)
  d('#ffb84e', x + 2, y + 2)
  d('#d9655a', x, y + 3, 3, 1)
}

// None of them hangs quite straight.
// Nell's is pinned further left, for the sake of the window.
const pin = (n) => (order[n] === 'nell' ? 5 : 9 + R(speck(n, 3, 111) * 6))
const askew = (n) => [R(speck(n, 1, 111) * 2) - 1, R(speck(n, 2, 111) * 2) - 1]
const step = { x: card.w + 2, y: card.h + 3 }
export const size = { w: 4 * step.x + 12, h: 4 * step.y + 12 }

/**
 * The pin board with its upper left corner at `x`, `y`, `size` large. `has(who)` says which cards have come;
 * `has('pim')` closes the window and `has('leaf')` pins up what came with the first of them.
 */
export function board(b, x, y, has) {
  const { d, ctx } = b
  const { w, h } = size
  d(night, x, y, w, h)
  d('#98544e', x + 1, y + 1, w - 2, h - 2)
  d('#e69468', x + 1, y + 1, w - 2, 1)
  d('#e69468', x + 1, y + 1, 1, h - 2)
  d('#603449', x + 2, y + h - 2, w - 3, 1)
  d('#603449', x + 3, y + 3, w - 6, h - 6)
  d('#8a5c44', x + 4, y + 4, w - 8, h - 8)
  for (let i = 0; i < 260; i++) {
    const [u, v] = [R(speck(i, 1, 112) * (w - 11)), R(speck(i, 2, 112) * (h - 10))]
    d(speck(i, 3, 112) > 0.5 ? '#a87553' : '#6d4538', x + 4 + u, y + 4 + v, 1 + (i % 2), 1)
  }
  for (const [n, who] of order.entries()) {
    const [col, row] = [n % 4, n >> 2]
    const [u, v] = [x + 7 + col * step.x, y + 8 + row * step.y]
    if (!has(who)) {
      d('#3c2422', u + pin(n), v, 1, 1)
      d('#a87553', u + pin(n), v + 1, 1, 1)
      continue
    }
    const [dx, dy] = askew(n)
    const [left, top] = [u + dx, v + dy]
    d('#4b302d', left, top + 1, card.w + 1, card.h)
    if (who !== 'nell')
      ctx.drawImage(small(), col * card.w, row * card.h, card.w, card.h, left, top, card.w, card.h)
    else around(ctx, left, top, col, row)
    if (who === 'nell' && has('pim')) tiny(b, left + gap.x, top + gap.y)
    // A pin of its own.
    d(night, left + pin(n), top - 1, 2, 3)
    d(['#d9655a', '#efa855', '#99e3ca'][n % 3], left + pin(n), top - 1, 2, 2)
    d(cream, left + pin(n), top - 1)
  }
  if (has('leaf')) {
    d('#3c2422', x + 7, y + 6, 1, 1)
    leaf(b, x + 4, y + 4)
  }
}

// Nell's card has a hole, and the cork of the board is seen through it.
function around(ctx, left, top, col, row) {
  const [X, Y] = [col * card.w, row * card.h]
  for (const [u, v, w, h] of [
    [0, 0, card.w, gap.y],
    [0, gap.y, gap.x, gap.h],
    [gap.x + gap.w, gap.y, card.w - gap.x - gap.w, gap.h],
    [0, gap.y + gap.h, card.w, card.h - gap.y - gap.h],
  ])
    ctx.drawImage(small(), X + u, Y + v, w, h, left + u, top + v, w, h)
}
