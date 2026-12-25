import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, peach, cream, rose } from '../../art/brush.js'
import { emit } from '../../lighting/lights.js'

// Small movable parts only. Room-sized scenery belongs to render's single cutaway.
export function stamp(w, h, draw) {
  let image
  return ({ ctx }, x, y) => {
    if (!image) {
      image = canvas(w, h)
      draw(brush(image.getContext('2d')))
    }
    ctx.drawImage(image, Math.round(x), Math.round(y))
  }
}

/** @param {Array<[number, string]>} layers */
export function rings(b, x, y, layers, ratio = 1) {
  for (const [r, color] of layers) b.disk(color, x, y, r, r * ratio)
}

export function bloom({ disk }, x, y, r, color = '#ff984d', h = r) {
  for (const k of [1, 0.8, 0.61, 0.44, 0.29, 0.16]) disk(color + '0e', x, y, r * k, h * k)
}

export function lantern(b, x, top, y) {
  const { d } = b
  d(ink, x - 1, top, 3, y - top)
  for (let j = top; j < y - 8; j += 5) d('#b96b59', x, j, 1, 3)
  d(ink, x - 6, y - 8, 13, 17)
  d('#87404a', x - 5, y - 6, 11, 13)
  d('#ff994c', x - 4, y - 5, 9, 11)
  d('#ffdf85', x - 3, y - 4, 7, 9)
  d(cream, x - 2, y - 3, 5, 6)
  for (const a of [-8, 6]) {
    d(ink, x - 7, y + a, 15, 3)
    d(rose, x - 5, y + a, 11)
    d(peach, x - 4, y + a, 5)
  }
  d(ink, x - 2, y + 8, 5, 3)
  d(rose, x - 1, y + 9, 3)
  bloom(b, x, y, 31)
}

export function flicker({ d, ctx }, x, y, t, radius = 46) {
  const pulse = Math.sin(t * 4 + x) + Math.sin(t * 6 - y)
  d(cream, x - 1, y - 2 + pulse, 3, 4)
  emit(ctx, x, y, radius + pulse * 2)
}

export function steam({ d }, x, y, t) {
  for (let i = 0; i < 4; i++) {
    const p = (t * 0.44 + i / 4) % 1
    for (let j = 0; j < 4; j++)
      d(
        p < 0.63 ? '#fff4db73' : '#ffe9c435',
        x + Math.sin(t * 2 + i + j * 0.48) * (1 + p * 4) + i * 2,
        y - p * 27 - j,
        1 + p * 2,
        2,
      )
  }
}

export function beam({ d, rnd }, x, y, w) {
  d(ink, x, y, w, 9)
  d('#663445', x + 1, y + 1, w - 2, 6)
  d('#9f4f4d', x + 1, y + 1, w - 2, 3)
  d('#e78c5f', x + 2, y + 1, w - 4)
  for (let i = x + 4; i < x + w - 8; i += 19) {
    d('#49253a', i, y + 3, 2, 2)
    d(rose, i, y + 5, 2)
    d('#7f4245', i + 4, y + 2, 3 + rnd() * 6)
  }
}

export function post({ d, line }, x, top, y, span = 0) {
  if (span)
    for (const side of [-1, 1]) {
      const end = x + side * span
      line(ink, x - 5, top + span - 2, end - 5, top - 2, 9)
      line('#743947', x - 3, top + span, end - 3, top, 5)
      line('#ab5d51', x, top + span, end, top)
    }
  d(ink, x - 6, top, 13, y - top)
  d('#592c40', x - 4, top, 9, y - top)
  d('#8f4648', x - 4, top, 5, y - top)
  d('#cd765b', x - 4, top, 1, y - top)
  for (const v of [top + 6, y - 12]) {
    d(ink, x - 6, v, 13, 8)
    d('#413047', x - 5, v + 1, 11, 5)
    d('#a96859', x - 4, v + 1, 6)
    d(peach, x - 2, v + 3, 2)
  }
}

// A continuous sill on the collision plane, with joints cut into its face.
export function deck(b, floor, stone = false) {
  const { left, right, y } = floor
  const { d, rnd } = b
  const start = left - 20,
    end = right + 20
  d(ink, start - 2, y, end - start + 4, 17)
  for (let x = start; x < end; x += 24) {
    const w = Math.min(24, end - x)
    d(stone ? '#3b3555' : '#5e3142', x, y, w, 13)
    d(stone ? '#675779' : '#995049', x, y + 1, w - 1, 6)
    d(stone ? '#a57b86' : '#d77e5b', x, y + 1, w - 1, 3)
    d(stone ? '#fac498' : peach, x, y, w)
    d(cream, x, y, Math.min(w, 4 + rnd() * 8))
    if (w < 12) continue
    d('#201b32', x + 2, y + 4, 2, 2)
    d(rose, x + 2, y + 6, 2)
    d(ink, x + w - 2, y + 6, 2, 7)
    for (let j = 0; j < 4; j++)
      d(stone ? '#504563' : '#713749', x + 5 + rnd() * (w - 10), y + 4 + rnd() * 7, 1 + rnd() * 3)
  }
}

export function blocks({ d, rnd }, x, top, w, h, colors = ['#292339', '#38293f', '#53344a', '#674052']) {
  d(ink, x, top, w, h)
  for (let j = 0; j < h; j += 12) {
    for (let i = j % 24 ? -12 : 0; i < w; i += 24) {
      const a = x + Math.max(0, i),
        v = top + j
      const width = Math.min(w, i + 24) - Math.max(0, i) - 1
      const height = Math.min(h - j, 11)
      if (width < 2) continue
      d(colors[rnd() < 0.55 ? 0 : 1], a, v, width, height)
      d(colors[rnd() < 0.8 ? 2 : 3], a + 1, v, width - 2)
      if (height > 6) {
        d('#100e242f', a, v + height - 2, width, 2)
        d(colors[0], a + 1 + rnd() * (width - 4), v + 2 + rnd() * 3, 2, 2)
      }
    }
  }
}

// Cords terminate at their anchor posts. Return the same curve for tied objects.
export function lineBetween({ d }, x, y, end, drop) {
  const height = (u) => Math.round(y + drop * Math.sin((Math.PI * (u - x)) / (end - x)))
  for (let i = x; i <= end; i++) {
    const a = height(i)
    d(ink, i, a, 1, 3)
    d('#b77a60', i, a)
  }
  return height
}
