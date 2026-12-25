import { ink } from '../../../art/brush.js'

// Kites of paper on a cross of sticks. A kite is a square on its tip; it leans and it turns its face a little, and
// both only move its corners.
const R = Math.round

/**
 * One kite with its middle at `x`, `y`: `half` as wide to each side, `up` and `down` as far to its tips. `lean` moves
 * its upper tip aside. `tones` are the four fields, upper left, upper right, lower left, lower right.
 */
export function sail(b, x, y, half, up, down, lean, tones) {
  ;[x, y] = [R(x), R(y)]
  const edge = (v) => (v < 0 ? 1 + v / up : 1 - v / down)
  const mid = (v) => (v < 0 ? (-lean * v) / up : (-lean * v * 0.5) / down)
  for (let v = -R(up) - 1; v <= R(down) + 1; v++) {
    const wide = Math.max(0, edge(v)) * half
    const m = x + mid(v)
    b.d(ink, m - wide - 1, y + v, 2 * wide + 3, 1)
  }
  for (let v = -R(up) + 1; v < R(down); v++) {
    const wide = Math.max(0, edge(v)) * half - 1
    const m = R(x + mid(v))
    const [left, right] = v < 0 ? tones : [tones[2], tones[3]]
    if (wide < 1) continue
    b.d(left, m - wide, y + v, wide, 1)
    b.d(right, m, y + v, wide, 1)
    // The light comes from above on the left.
    if (v < 0) b.d('#fff3bb', m - wide, y + v, 1, 1)
  }
  for (let v = -R(up); v < R(down); v++) b.d('#5b2f45', x + mid(v), y + v, 1, 1)
  b.d('#5b2f45', x - half + 1, y, 2 * half - 1, 1)
}

/** Its tail from `x`, `y` downwards, `long` pixels, with a bow every few of them. `aside` is where its end blows. */
export function tail(b, x, y, long, aside, t, tones = ['#e17c50', '#ead9b4']) {
  for (let v = 0; v < long; v += 2) {
    const k = v / long
    const u = x + aside * k * k + Math.sin(v * 0.09 - t * 3) * 3 * k
    b.d('#d48a59', u, y + v, 1, 2)
    if (v % 18 !== 14) continue
    const tone = tones[Math.floor(v / 18) % tones.length]
    b.d(ink, u - 5, y + v - 3, 11, 6)
    for (let n = 0; n < 4; n++) {
      b.d(tone, u - 4 + n, y + v - 2 + (n >> 1), 1, 4 - (n >> 1) * 2)
      b.d(tone, u + 4 - n, y + v - 2 + (n >> 1), 1, 4 - (n >> 1) * 2)
    }
  }
  return [R(x + aside), R(y + long)]
}

/** A line between two places that hangs through by `sag` pixels. */
export function cord(b, [x, y], [X, Y], sag, tone = '#ead9b4') {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y)) / 2))
  for (let i = 0; i <= steps; i++) {
    const k = i / steps
    b.d(tone, x + (X - x) * k, y + (Y - y) * k + sag * 4 * k * (1 - k), 2, 2)
  }
}
