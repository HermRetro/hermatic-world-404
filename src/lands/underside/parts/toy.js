import { cream, ink } from '../../../art/brush.js'

// The whole machine of this land, small enough for a shop window: a basket on the one end of a string and the moon
// on the other. It shows what it can do by itself, over and over.
const R = Math.round
const long = 9
const drop = 20

const smooth = (u) => u * u * (3 - 2 * u)
/** How far the basket has gone down, and who is in it: nobody, a stone, two stones, two stones and somebody. */
function at(t) {
  if (t === null) return { down: 1, load: 3 }
  const u = t % long
  if (u < 1.4) return { down: 0, load: 0 }
  if (u < 2.2) return { down: 0.06, load: 1 }
  if (u < 3) return { down: 0.12, load: 2 }
  if (u < 3.6) return { down: 0.12, load: 3 }
  if (u < 5) return { down: 0.12 + 0.88 * smooth((u - 3.6) / 1.4), load: 3 }
  if (u < 7) return { down: 1, load: 3 }
  return { down: 1 - Math.min(1, (u - 7) / 1.4), load: 0 }
}

/** `x`, `y` is the middle of the floor of its window; `t` null stands still, with the moon up. */
export function toy(b, x, y, t) {
  const { down, load } = at(t)
  const { d } = b
  const beam = y - 34
  d('#1b2a4c', x - 22, beam - 1, 44, 35)
  for (const [u, v] of [
    [-19, 8],
    [-3, 5],
    [4, 20],
    [19, 9],
    [-6, 28],
    [18, 27],
  ])
    d('#9fd8d8', x + u, beam + v)
  d('#a85c50', x - 22, beam - 1, 44, 2)
  for (const u of [-12, 12]) {
    b.disk(ink, x + u, beam + 2, 2)
    d('#ffcc87', x + u, beam + 2)
  }
  d('#ed965b', x - 12, beam + 1, 25, 1)
  const moon = beam + 27 - R(drop * down) + 1
  const floor = beam + 9 + R(drop * down)
  d('#ed965b', x - 12, beam + 2, 1, moon - beam - 6)
  b.disk(ink, x - 12, moon, 6)
  b.disk('#ffb07a', x - 12, moon, 5)
  b.disk('#ffcc87', x - 12, moon - 2, 3)
  d(cream, x - 17, moon, 11, 1)
  d('#ed965b', x + 12, beam + 2, 1, floor - beam - 2)
  d(ink, x + 5, floor, 16, 3)
  d('#b34a5f', x + 6, floor, 14, 1)
  // Two notches of a stone, and somebody small.
  if (load > 0) d('#8f8ba4', x + 7, floor - 3, 6, 3)
  if (load > 1) d('#6a6787', x + 7, floor - 5, 5, 2)
  if (load < 3) return
  d(ink, x + 15, floor - 7, 3, 7)
  d('#ffb29a', x + 15, floor - 6, 3, 2)
  d('#e0706a', x + 14, floor - 6, 1, 2)
  d('#e0706a', x + 18, floor - 6, 1, 2)
}
