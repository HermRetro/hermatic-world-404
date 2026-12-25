import { ink, rose, peach } from '../../../../art/brush.js'
import { speck } from '../../paint/raster.js'
import { still } from '../../paint/decor.js'
import { sheets } from '../../text/paper.js'
import { sketch } from '../../text/sketch.js'
import { collect, register } from '../../text/pages.js'
import { sizeOfText, mention, inscribe } from './shared.js'

/**
 * A blackboard in chalk, on its easel or, with `stand: false`, on the wall `up` pixels above the floor.
 *
 * - `text` is what can be read from where she stands
 * - `leaves` if there is more to it with E: drawings, sums, yesterday's soup
 * - `art(pen, w, h)` draws under the words, `tall` px high, with the pen of `text/sketch.js`
 * @param {{ text?: string, leaves?: any, [more: string]: any }} options
 */
export function blackboard({
  text = '',
  leaves,
  art,
  tall = art ? 30 : 0,
  width = 84,
  stand = true,
  up = stand ? 16 : 28,
  ...more
}) {
  const inner = width - 14
  const words = text ? sizeOfText(text, 'plain', inner).h : 0
  const height = Math.max(34, words + tall + 16)
  const draw = still(width + 10, height + up + 4, (b, w, h) => {
    const x = w >> 1
    const top = h - up - height
    if (stand)
      for (const side of [-1, 1]) {
        const u = x + side * (width * 0.3)
        b.line(ink, u - 2, top + height - 4, u + side * 5 - 2, h - 3, 5)
        b.line('#9f514b', u - 1, top + height - 4, u + side * 5 - 1, h - 3, 3)
        b.line(rose, u - 1, top + height - 4, u + side * 5 - 1, h - 3)
      }
    b.d(ink, x - (width >> 1) - 1, top - 1, width + 2, height + 2)
    b.d('#7c4a4b', x - (width >> 1), top, width, height)
    b.d(peach, x - (width >> 1), top, width)
    b.d('#c9805a', x - (width >> 1), top + 1, 1, height - 1)
    b.d(ink, x - (width >> 1) + 3, top + 3, width - 6, height - 7)
    b.d('#39425c', x - (width >> 1) + 4, top + 4, width - 8, height - 9)
    // Wiped with a sleeve, often.
    for (let i = 0; i < 9; i++)
      b.d(
        '#465270',
        x - (width >> 1) + 6 + speck(i, 6) * (width - 40),
        top + 6 + speck(i, 7) * (height - 14),
        12 + speck(i, 8) * 14,
      )
    b.d(ink, x - (width >> 1) + 5, top + height - 3, width - 10, 3)
    b.d('#c9805a', x - (width >> 1) + 5, top + height - 3, width - 10)
    b.d('#e4edf0', x + (width >> 2), top + height - 5, 6, 2)
    b.d(peach, x + (width >> 2) - 9, top + height - 5, 4, 2)
    if (!art) return
    b.ctx.save()
    b.ctx.translate(x - (inner >> 1), top + 8 + words + (words ? 3 : 0))
    art(sketch(b, sheets.slate.inks), inner, tall)
    b.ctx.restore()
  })
  const page = leaves && register({ id: more.id, title: text, look: 'slate', leaves: [leaves].flat() })
  return {
    ...more,
    w: width,
    h: height + up,
    kind: {
      layer: -1,
      reach: 4,
      start: (it) => (it.beside = false),
      step: (it, w) => mention(it, w, text),
      prompt: () => (page ? 'Read' : null),
      use(it, w) {
        collect(w, page)
        w.read(page)
        return 'read'
      },
      paint(it, b, w) {
        draw(b.ctx, it.x, it.y)
        if (text)
          inscribe(b, w, text, it.x + 1, it.y - up - height + 9, { width: inner, color: '#e4edf0' })
      },
    },
  }
}
