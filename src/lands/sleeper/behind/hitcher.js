import { ink } from '../../../art/brush.js'
import { toward } from '../../kit/numbers.js'
import { fields } from '../country/ground.js'
import { from } from '../country/size.js'
import { standing } from '../line.js'

// Someone on the hill of the Gorse with a suitcase. When the country stops he holds out a hand for a lift; when
// she sits he sits down on his case as well. Since Little Wanting he is not there any more.
const size = 16
const col = 288
// The seed `pieces.js` has given the Gorse.
const gorse = 30
const R = Math.round

export function stepHitcher(land, w, dt, it) {
  it.hand = toward(it.hand ?? 0, standing(land) ? 1 : 0, dt * 1.6)
  it.low = toward(it.low ?? 0, w.quiet >= 1 ? 1 : 0, dt * 1.6)
}

export function hitcher({ d }, left, top, { land, w }) {
  if (w.on(land, 'arrival')) return
  const { hand = 0, low = 0 } = land.state.folk.hitcher ?? {}
  const x = left + col
  const y = top + from * size + fields(gorse, col) + 1
  const sits = R(low * 7)
  // The case, and what the last rain has done to it.
  d(ink, x + 6, y - 10, 15, 10)
  d('#a5643c', x + 7, y - 9, 13, 8)
  d('#ffcc87', x + 7, y - 9, 13, 1)
  d(ink, x + 11, y - 12, 5, 2)
  const u = x + R(low * 12)
  const head = y - 27 + sits
  d(ink, u - 4, head + 7, 9, 20 - sits)
  d('#5a3158', u - 3, head + 8, 7, 12)
  d('#ed965b', u - 3, head + 8, 1, 12)
  if (!sits) d('#5a3158', u, y - 6, 1, 6)
  d(ink, u - 3, head, 7, 8)
  d('#d9a98c', u - 2, head + 2, 5, 5)
  d('#41234b', u - 5, head + 1, 11, 2)
  d('#41234b', u - 3, head - 2, 7, 3)
  // An arm out to the train, the thumb up.
  const long = R(3 + 8 * hand)
  const arm = head + R(14 - 5 * hand)
  d(ink, u - 4 - long, arm - 1, long, 4)
  d('#7a4260', u - 3 - long, arm, long, 2)
  d('#d9a98c', u - 5 - long, arm, 2, 2)
  if (hand > 0.8) d('#d9a98c', u - 4 - long, arm - 2, 1, 2)
}
