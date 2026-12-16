import { ink, plum, rose, peach, cream } from '../../brush.js'

export const teal = '#347888',
  foam = '#99e3d0',
  ochre = '#e68e53',
  wood = '#734053'
const S = Math.sin,
  R = Math.round

export function plank({ d }, x, y, w) {
  d(ink, x, y, w, 6)
  d(wood, x + 1, y + 1, w - 2, 4)
  d(rose, x + 1, y + 1, w - 2, 2)
  d(peach, x + 1, y + 1, w - 2)
  for (let i = 3; i < w - 2; i += 12) {
    d(ink, x + i, y + 2, 1, 2)
    d(ochre, x + i + 2, y + 3, 4)
  }
}

// Both artisans work behind their benches. At dusk Osa lights a wick,
// while Fen switches from turning pots to painting them.
export function artisan(b, f, x, y, osa) {
  const { d, disk, line } = b
  const t = f.t + (osa ? 0.4 : 1.7)
  const coat = osa ? teal : '#b24c57',
    trim = osa ? foam : peach
  const hair = osa ? '#69364a' : '#34253e',
    skin = osa ? '#ffca94' : '#ce805c'
  const evening = f.hour >= 18 || f.hour < 6
  const working = R(S(t * 3) * 2)
  const head = y - 27 + R(S(t * 2.1) * 0.8)
  d(ink, x - 8, y - 21, 17, 21)
  for (const i of [-5, 2]) d(ink, x + i, y - 4, 5, 7)
  d(coat, x - 7, y - 20, 15, 19)
  d(plum, x - 6, y - 16, 4, 13)
  d(trim, x - 4, y - 18, 10, 13)
  d(wood, x - 3, y - 13, 8, 5)
  d(rose, x - 3, y - 13, 8)
  disk(ink, x, head, 9, 9)
  disk(hair, x, head, 8, 8)
  d(skin, x - 4, head - 4, 12, 10)
  d(skin, x - 6, head, 3, 3)
  d(rose, x - 3, head + 4, 3)
  d(hair, x - 5, head - 5, 7, 3)
  for (const i of [-1, 5]) d(ink, x + i, head, 2, t % 4.6 < 0.15 ? 1 : 3)
  d(trim, x - 7, head + 7, 14, 2)
  if (osa) {
    // Woven conical hat and a long, tied braid.
    for (let i = 0; i < 3; i++) disk(hair, x - 8 - i, head + 4 + i * 4, 3)
    d(ochre, x - 12, head + 12, 5, 2)
    for (let j = 0; j < 8; j++) {
      const w = 2 + j * 2
      d(ink, x - w, head - 12 + j, 2 * w + 1)
      d(ochre, x - w + 1, head - 12 + j, 2 * w - 1)
      d(peach, x - w + 1, head - 12 + j, w)
      d(wood, x + R(w * 0.6), head - 12 + j, 2)
    }
    d(ink, x - 16, head - 4, 33, 2)
    d(cream, x - 14, head - 4, 28)
    d(teal, x - 6, head - 10, 12, 2)
  } else {
    disk(ink, x - 6, head - 9, 6)
    disk(hair, x - 6, head - 9, 5)
    d(rose, x - 9, head - 12, 4)
    line(peach, x - 13, head - 7, x - 2, head - 13)
    d(foam, x - 14, head - 8, 3, 3)
    d(coat, x - 8, head - 6, 16, 3)
    d(trim, x - 8, head - 6, 16)
    d(peach, x - 6, head + 3, 2, 3)
  }
  const hand = y - 14 + working
  for (const i of [-1, 1]) {
    const u = x + 7 * i
    d(ink, u - 3, y - 18, 7, 10)
    d(coat, u - 2, y - 17, 5, 8)
    d(trim, u - 2, y - 12, 5, 2)
  }
  const reach = x + 11 + R(S(t * 2) * 2)
  line(coat, x + 6, y - 14, reach, hand, 3)
  if (osa && evening) {
    d(ink, reach - 3, hand, 9, 12)
    d(ochre, reach - 2, hand + 2, 7, 8)
    d(cream, reach - 1, hand + 2, 4, 6)
    disk('#ffa54a33', reach + 1, hand + 5, 12, 8)
  } else if (!osa && evening) {
    line(ink, reach - 4, hand - 10, reach + 5, hand + 4, 2)
    line(peach, reach - 4, hand - 10, reach + 5, hand + 4)
    d(foam, reach + 5, hand + 3, 2, 3)
  } else if (osa) {
    line(peach, x - 4, y - 11, reach + 7, hand - 6)
    line(ochre, x - 4, y - 10, reach + 6, hand - 3)
  }
  d(skin, reach - 1, hand, 4, 4)
  d(skin, x - 6, y - 11 - working, 4, 3)
}
