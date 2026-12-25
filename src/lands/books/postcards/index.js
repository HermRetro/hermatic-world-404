import { cork, pim as stamp } from './pim.js'
import { evening } from './evening.js'
import { order } from './order.js'
import { hole } from './street.js'

// The sixteen postcards that Pim pins up, one for every letter that has arrived, and the seventeenth, which
// is so small that it fits into the window of Nell's.
export { board, size as boardSize } from './board.js'
export { order }
export const card = { w: 96, h: 72 }

/**
 * The picture of one card, its upper left corner at zero. In Nell's a window is cut out: one sees what lies
 * behind it, and with `pim` the picture that belongs there.
 * @param {any} b
 * @param {string} who
 */
export function front(b, who, { pim = false } = {}) {
  const n = order.indexOf(who)
  if (n < 0) throw Error('Nobody has sent a postcard called ' + who)
  const [x, y] = [(n % 4) * card.w, (n >> 2) * card.h]
  b.ctx.drawImage(evening().image, x, y, card.w, card.h, 0, 0, card.w, card.h)
  if (who !== 'nell') return
  if (pim) stamp(b, hole.x - x, hole.y - y)
  else cork(b, hole.x - x, hole.y - y, hole.w, hole.h)
}
