import { alongOf, seen } from '../../kit/behind/stage.js'
import { still } from '../../kit/paint/decor.js'
import { dotAt, dotted, seenIn } from '../look/figure.js'

// Very far away and very large somebody holds up an empty frame, to see how it would look. If she runs it is moved
// along, so that she stays in it. Of whoever holds it there are only the two thumbs.

const size = 32
const rows = [
  'WWWWWWWWWWWW',
  'wF        Fw',
  'w          w',
  'w          w',
  'w          w',
  'nt        tn',
  'tt        tt',
  'tt        tt',
  'wwwwwwwwwwww',
  ...Array(5).fill('tt        tt'),
]
const inks = { W: '#e3a86a', w: '#a4683f', F: '#ffcc87', n: '#ffe2c0', t: '#c98763' }
const [wide, high] = [rows[0].length * size, rows.length * size]
// Its lower bar.
const low = 288

const drawing = still(wide, high, ({ d, disk }) => {
  const ink = '#11172f'
  const bar = 26
  const bottom = low - 4
  for (const [x, y, w, h] of [
    [0, 0, wide, bar],
    [0, bottom - bar, wide, bar],
    [0, 0, bar, bottom],
    [wide - bar, 0, bar, bottom],
  ]) {
    d(ink, x, y, w, h)
    d('#a4683f', x + 2, y + 2, w - 4, h - 4)
    d('#ffcc87', x + 2, y + 2, w - 4, 2)
    d('#6d3b36', x + 2, y + h - 5, w - 4, 3)
    // Grain, and a saw that slipped.
    for (let n = 9; n < Math.max(w, h) - 9; n += 31)
      if (w > h) d('#8a4d45', x + n, y + 9 + (n % 7), 17, 1)
      else d('#8a4d45', x + 9 + (n % 7), y + n, 1, 17)
  }
  for (const side of [0, 1]) {
    const x = (u) => (side ? wide - u : u)
    const put = (tone, u, v, w, h) => d(tone, side ? wide - u - w : u, v, w, h)
    for (const [grow, tone] of /** @type {[number, string][]} */ ([
      [3, ink],
      [0, '#c98763'],
    ])) {
      disk(tone, x(34), 178, 21 + grow, 24 + grow)
      put(tone, 14 - grow, 178, 40 + 2 * grow, 108)
      put(tone, 0, 282, 62 + grow, high - 282)
    }
    put('#e7ad84', 18, 172, 7, 96)
    // The nail, and there is paint under it.
    put(ink, 21, 158, 27, 29)
    put('#ffe2c0', 23, 160, 23, 24)
    put('#fff7e6', 25, 162, 9, 6)
    put('#2f7f97', 23, 181, 23, 3)
    for (const v of [206, 213, 246]) put('#9a5f4a', 22, v, 26, 2)
  }
})

const act = {
  name: 'frame',
  large: true,
  passes: true,
  fade: 2.6,
  begin(it, w) {
    it.x = alongOf(it, w) * it.layer.rate
  },
  hold(it) {
    if (it.age > 14) it.over = true
  },
  step(it, w, dt) {
    const off = seen(it, w).x
    // It takes a moment to be moved, and comes to rest a little askew.
    if (Math.abs(off) > 26) it.x -= Math.sign(off) * Math.min(Math.abs(off), 95) * 1.4 * dt
    if (it.age > 22) it.over = true
  },
  paint(it, b, s) {
    // It is held up before the picture, not before the land.
    const foot = Math.round((s.top + s.bottom) / 2) + high - low / 2 - 26
    dotted(b, s, it.land, { at: dotAt(s, it.x, foot, size), size, rows, inks })
    const box = { left: it.x - wide / 2, right: it.x + wide / 2, top: foot - high, bottom: foot }
    seenIn(s, it.land, box, () => drawing(b.ctx, it.x, foot))
  },
}

export const thumbs = (options) => ({ act, ...options })
