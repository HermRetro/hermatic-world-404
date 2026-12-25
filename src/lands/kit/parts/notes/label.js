import { ink, rose, peach, cream } from '../../../../art/brush.js'
import { still } from '../../paint/decor.js'
import { sizeOfText, mention, inscribe } from './shared.js'
import { panel } from './sign.js'

const tags = {
  // A luggage tag on a string, from whatever it belongs to.
  tag(b, x, y, w, h) {
    b.line(ink, x - 1, y - 8, x - 1, y, 3)
    b.line('#c5b6b1', x, y - 8, x, y)
    b.d(ink, x - 2, y - 10, 4, 3)
    b.d(peach, x - 1, y - 9, 2)
    const l = x - (w >> 1)
    b.d(ink, l - 1, y + 2, w + 2, h - 2)
    b.d(ink, l + 1, y - 1, w - 2, h + 2)
    b.d('#e0bf90', l, y + 2, w, h - 3)
    b.d('#e0bf90', l + 2, y, w - 4, h)
    b.d('#f6dfb1', l + 2, y, w - 4)
    b.d('#ab7c5f', l + 1, y + h - 1, w - 2)
    b.d(ink, x - 1, y + 1, 3, 2)
  },
  card(b, x, y, w, h) {
    const l = x - (w >> 1)
    b.d(ink, l - 1, y - 1, w + 2, h + 2)
    b.d('#f3e0bb', l, y, w, h)
    b.d(cream, l, y, w)
    b.d('#cfa982', l, y + h - 1, w)
    b.d('#cfa982', l + w - 3, y + h - 3, 3, 3)
    b.d(ink, l + w - 1, y + h - 1)
    b.d(ink, x, y)
    b.d('#efa855', x, y - 1, 2, 2)
  },
  brass(b, x, y, w, h) {
    panel(b, { x, y, wide: w, tall: h, stuff: 'brass' })
  },
}
tags.stake = (b, x, y, w, h, foot) => {
  b.d(ink, x - 2, y + h - 1, 4, foot - y - h + 1)
  b.d(rose, x - 1, y + h - 1, 1, foot - y - h + 1)
  b.d('#694459', x, y + h - 1, 1, foot - y - h + 1)
  const l = x - (w >> 1)
  b.d(ink, l - 1, y - 1, w + 2, h + 2)
  b.d('#d48a59', l, y, w, h)
  b.d(peach, l, y, w)
  b.d('#9f514b', l, y + h - 1, w)
}

/**
 * A small label in small letters: 'stake' (on a stick in the ground), 'tag' (on a string), 'card' (on a nail)
 * or 'brass'. `up` is how high its lower edge is above the ground, `width` where the words wrap.
 * @param {{ text: string, look?: 'stake' | 'tag' | 'card' | 'brass', width?: number, up?: number, [more: string]: any }} options
 */
export function label({ text, look = 'stake', width = 70, up = look === 'stake' ? 10 : 26, ...more }) {
  const size = sizeOfText(text, 'small', width)
  const pad = look === 'brass' ? 6 : look === 'tag' ? 5 : 4
  const w = size.w + (look === 'brass' ? 14 : 9)
  const h = size.h + 2 * pad - (look === 'tag' ? 1 : 0)
  const face = still(w + 6, h + up + 10, (b, wide, tall) =>
    tags[look](b, wide >> 1, tall - up - h, w, h, tall),
  )
  return {
    ...more,
    w,
    h: h + up,
    kind: {
      layer: -1,
      start: (it) => (it.beside = false),
      step: (it, world) => mention(it, world, text),
      paint(it, b, world) {
        face(b.ctx, it.x, it.y)
        inscribe(b, world, text, it.x + 1, it.y - up - h + pad, {
          font: 'small',
          width,
          color: '#2a2140',
        })
      },
    },
  }
}
