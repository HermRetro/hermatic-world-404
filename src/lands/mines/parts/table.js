import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { iron, wood } from '../../kit/parts/rides/art.js'
import { small } from './hung.js'

// The Fifth Cup. A table laid for five, tea that still steams, cards that have been dealt, and behind it five
// hooks with four lamps that burn. When she sits down at the last place the fifth one burns as well, and is the
// smallest of them.
const R = Math.round
const [wide, high, apart] = [132, 21, 24]
const settles = 1

const seatOf = (it, n) => it.x + (n - 2) * apart

function steam(b, x, y, w, n) {
  for (let k = 0; k < 3; k++) {
    const u = w.reduced ? 0.3 + k * 0.2 : (w.time * 0.35 + k / 3 + n * 0.21) % 1
    b.ctx.globalAlpha = 0.65 * (1 - u)
    b.d('#efe4e0', x + R(2 * Math.sin(u * 5 + n + k)), y - R(u * 14), 1, 2)
  }
  b.ctx.globalAlpha = 1
}

function stool(b, x, y) {
  b.d(ink, x - 7, y - 11, 14, 4)
  b.d(wood.dark, x - 6, y - 10, 12, 2)
  b.d(wood.light, x - 6, y - 10, 12, 1)
  for (const u of [-5, 3]) {
    b.d(ink, x + u - 1, y - 7, 4, 7)
    b.d(wood.face, x + u, y - 7, 2, 7)
  }
}

function cup(b, x, y, n) {
  b.d(ink, x - 5, y - 8, 9, 8)
  b.d('#efe4e0', x - 4, y - 7, 7, 6)
  if (n === 4) for (const v of [-7, -5, -3]) b.d('#11172f', x - 4, y + v, 7, 1)
  else b.d(['#4fb8c9', '#c57aa8', '#ed965b', '#8f62b8'][n], x - 4, y - 5, 7, 2)
  b.d(ink, x + 4, y - 6, 3, 1)
  b.d(ink, x + 6, y - 5, 1, 3)
}

const kind = {
  layer: -1,
  always: false,
  step(it, w) {
    const h = w.hero
    if (w.on(it.land, it.sets) || !(h.sit > settles) || Math.abs(h.y - it.y) > 4) return
    if (Math.abs(h.x - seatOf(it, 4)) > 12) return
    w.set(it.land, it.sets, true, true)
    it.lit = w.time
    w.noise('gleam-light', seatOf(it, 4), it.y - 34)
  },
  light: (it) => ({ x: it.x, y: it.y - 34, radius: 110 }),
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const five = w.on(it.land, it.sets)
    b.d(ink, x - 60, y - 48, 120, 4)
    b.d(wood.dark, x - 59, y - 47, 118, 2)
    b.d(wood.face, x - 59, y - 47, 118, 1)
    for (let n = 0; n < 5; n++) {
      const u = R(seatOf(it, n))
      b.d(iron.light, u, y - 44, 1, 3)
      if (n < 4) small(b, u, y - 41, false)
      else if (five) tiny(b, u, y - 41)
      if (n < 4 || five) emit(b.ctx, u, y - 34, n < 4 ? 40 : 34, 0xffcc87, 0.55)
      stool(b, u, y)
    }
    // The cloth hangs down on both sides, and there are crumbs on it.
    const top = y - high
    for (const side of [-1, 1]) {
      const u = x + side * (wide / 2 - 9)
      b.d(ink, u - 3, top, 7, high)
      b.d(wood.face, u - 2, top, 4, high)
    }
    b.d(ink, x - wide / 2, top - 1, wide, 9)
    b.d('#a45658', x - wide / 2 + 1, top, wide - 2, 7)
    b.d('#c57351', x - wide / 2 + 1, top, wide - 2, 1)
    for (let u = 4; u < wide - 4; u += 8) b.d('#efe4e0', x - wide / 2 + u, top + 5, 4, 1)
    for (let n = 0; n < 5; n++) {
      const u = R(seatOf(it, n))
      cup(b, u + 6, top, n)
      steam(b, u + 6, top - 9, w, n)
      // Five cards for each, lying on their faces.
      for (let k = 0; k < 5; k++) {
        b.d(ink, u - 9 + k * 2, top - 3 + (k % 2), 4, 3)
        b.d(k % 2 ? '#d6c6d2' : '#fff3bb', u - 8 + k * 2, top - 2 + (k % 2), 2, 1)
      }
    }
  },
}

function tiny(b, x, y) {
  b.d(ink, x - 1, y, 3, 2)
  b.d(ink, x - 3, y + 1, 7, 9)
  b.d('#efe4e0', x - 2, y + 2, 5, 1)
  b.d('#fff3bb', x - 1, y + 4, 3, 4)
  b.d('#efe4e0', x - 2, y + 8, 5, 1)
}

/** `sets` once she has sat at the fifth place, which is the one farthest to the right. */
export const table = (options) => ({ kind, w: wide, h: 50, ...options })
