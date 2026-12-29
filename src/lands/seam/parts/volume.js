import { load } from '../../kit/parts/loads/load.js'
import { holderOf } from '../../kit/parts/loads/holders.js'
import { prints } from '../texts.js'
import { ink } from '../look/tones.js'

// THE OTHER SIDE, five volumes. They are not from here: on both sides of the line they are the same, so they can
// be carried through water. A thread runs over each spine, in at the left and out at the right. How high, and with
// how many stitches beside it, says which volume comes next.
export const cloth = {
  face: '#454a78',
  light: '#6f76a6',
  shade: '#2c2f55',
  thread: '#fff3bb',
  gold: '#d6a066',
}

/** Height of the thread at both edges, 0 low to 2 high, and its stitches there. 0 is its end. */
export const threads = {
  1: { left: [1, 1], right: [2, 3] },
  2: { left: [1, 2], right: [2, 4] },
  3: { left: [0, 0], right: [1, 1] },
  4: { left: [2, 4], right: [0, 0] },
  5: { left: [2, 3], right: [1, 2] },
}

// The order in the far book. The case itself still checks the thread of each pair.
export const pattern = [3, 1, 5, 2, 4]

/** Whether the thread goes on from one volume to the one on its right. */
export const joins = (a, b) => {
  if (!a || !b) return false
  const [high, count] = threads[a.volume].right
  const [there, goes] = threads[b.volume].left
  return count > 0 && high === there && count === goes
}

/**
 * The spine, sixteen wide and `h` high, with its left upper corner at `x, y`. Two of them beside each other make
 * one thread of it if they belong together.
 */
export function spine({ d }, n, x, y, h, bright = false) {
  const { left, right } = threads[n]
  const low = h > 20 ? 7 : 3
  const step = h > 20 ? 7 : 3
  const at = (high) => y + h - low - high * step
  d(ink, x, y, 16, h)
  d(cloth.face, x, y + 1, 16, h - 2)
  d(cloth.light, x, y + 1, 16)
  d(cloth.shade, x, y + h - 2, 16)
  d(cloth.shade, x + 15, y + 1, 1, h - 2)
  if (h > 20) {
    d(cloth.gold, x + 1, y + 3, 13)
    d(cloth.gold, x + 1, y + h - 4, 13)
  }
  const thread = bright ? '#ffffff' : cloth.thread
  const [from, to] = [at(left[0]), at(right[0])]
  // It climbs only in the middle, so that its ends lie level.
  for (let u = 0; u < 16; u++) {
    const part = Math.max(0, Math.min(1, (u - 5) / 5))
    const v = Math.round(from + (to - from) * part)
    if ((left[1] === 0 && u < 3) || (right[1] === 0 && u > 12)) continue
    d(thread, x + u, v, 1, h > 20 ? 2 : 1)
    const next = Math.round(from + (to - from) * Math.max(0, Math.min(1, (u - 4) / 5)))
    if (Math.abs(next - v) > 1) d(thread, x + u, Math.min(next, v) + 1, 1, Math.abs(next - v) - 1)
  }
  const tick = h > 20 ? 3 : 1
  for (let n = 0; n < left[1]; n++)
    d(thread, x + 1 + n * 2, from - tick, 1, 2 * tick + (tick > 1 ? 2 : 1))
  for (let n = 0; n < right[1]; n++)
    d(thread, x + 14 - n * 2, to - tick, 1, 2 * tick + (tick > 1 ? 2 : 1))
  // Where it begins is a knot, where it ends a needle.
  if (left[1] === 0) d(thread, x + 2, from - 1, 3, h > 20 ? 4 : 3)
  if (right[1] === 0) {
    d('#d5f2dc', x + 9, to, 7, 1)
    d(ink, x + 11, to, 1, 1)
  }
}

/**
 * `volume` 1 to 5. With `page` it stands only on that side until she has had it in her hands.
 */
export function volume({ volume: n, page = undefined, ...more }) {
  const made = load({
    id: 'volume-' + n,
    name: 'volume',
    w: 16,
    h: 12,
    paint: (b, w, h) => spine(b, n, 0, 0, h),
    start(it) {
      it.page = page
      if (page) it.vx = it.vy = undefined
    },
    step(it, w) {
      if (it === w.carried) it.page = undefined
    },
    volume: n,
    ...more,
  })
  const { use, paint, step } = made.kind
  made.kind.use = (it, w, h) => {
    const answer = use(it, w, h)
    if (w.carried === it) w.say(prints.volumes[n - 1], it, { murmur: true })
    return answer
  }
  // Until she has had it, what stands on one side only is part of its shelf: where the line comes past, nothing
  // pushes it out of the rock of the other side.
  made.kind.step = (it, w, dt) => {
    if (it.page && it !== w.carried) it.vx = it.vy = undefined
    else step(it, w, dt)
  }
  // In the case it stands up, and the case paints it.
  made.kind.paint = (it, b, w, t) => {
    if (!holderOf(it)?.berth) paint(it, b, w, t)
  }
  return made
}
