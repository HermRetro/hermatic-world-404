import { ink } from '../../../art/brush.js'

const R = Math.round
const rust = { rim: '#a65d4a', face: '#d08a5c', light: '#ffcc87', dark: '#7b4442' }
const felt = { rim: '#4c5468', face: '#77809a', light: '#c4c8d4', dark: '#363c55' }

/** The round door of a small root, seen from the front. */
function front(b, x, y, c, r) {
  b.disk(ink, x, y, r + 3, r + 3)
  b.disk(c.rim, x, y, r + 2, r + 2)
  b.disk(c.face, x, y - 1, r + 1, r + 1)
  b.disk(c.light, x - 1, y - 2, r, r)
  b.disk(c.dark, x, y, r - 1, r - 1)
  b.disk('#1a0f22', x, y + 1, r - 2, r - 2)
}

/** The same from the side: a short end of root with a lip like a trumpet's. `a`, `n` say which way it opens. */
function aside(b, x, y, c, r, a, n) {
  const put = (color, along, across, long, wide) =>
    a
      ? b.d(color, a > 0 ? x + along : x - along - long, y + across, long, wide)
      : b.d(color, x + across, y + along * n, wide, long)
  put(ink, -12, -6, 12, 13)
  put(c.dark, -12, -5, 12, 11)
  put(c.rim, -12, -5, 12, 6)
  put(c.light, -12, -5, 12, 1)
  put(ink, -3, -r - 2, 7, 2 * r + 5)
  put(c.rim, -2, -r - 1, 5, 2 * r + 3)
  put(c.face, -1, -r - 1, 4, 2 * r + 1)
  put(c.light, 0, -r - 1, 3, r)
  put('#1a0f22', 2, -r + 2, 2, 2 * r - 3)
}

/**
 * A mouth of a small root. `felt` is null for one of bark, and for a grey one which way the air goes: its flap
 * is drawn in with 1 and hangs out with -1.
 */
export function smallLip(b, end, { swell = 0, shake = 0, felt: air = null }) {
  const c = air === null ? rust : felt
  const [x, y] = [R(end.u) + shake, R(end.v)]
  const r = 7 + swell
  if (end.face === 'side') return aside(b, x, y, c, r, end.out, 0)
  if (end.face === 'roof') return aside(b, x, y, c, r, 0, 1)
  front(b, x, y, c, r)
  if (air === null) return
  // The flap hangs from its upper edge. Drawn in it leaves the lower half of the hole free.
  const low = air > 0 ? 4 : air < 0 ? 11 : 9
  for (let n = 0; n < low; n++) {
    const half = R(Math.sqrt(Math.max(0, 25 - (n - 5) ** 2 * 0.8)))
    b.d(n === low - 1 ? '#c4c8d4' : n % 3 ? '#5c6480' : '#4c5468', x - half, y - 5 + n, 2 * half + 1, 1)
  }
  if (air < 0) b.d(ink, x - 3, y + 6, 7, 1)
}
