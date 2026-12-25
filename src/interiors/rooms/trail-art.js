import { ink, cream } from '../../art/brush.js'
import { glow, star } from '../details.js'

const S = Math.sin
export function hollow(b, x, y, height) {
  const { d, disk, line, hanging, rnd } = b
  for (let i = 0; i < height; i++) {
    const w = 32 + Math.max(0, 20 - i * 0.45) + S(i * 0.063) * 3
    d(ink, x - w, y - i, 2 * w + 1)
    for (let j = -3; j <= 3; j++) {
      const a = x + j * w * 0.26 + S(i * 0.06 + j) * 2
      d(j % 2 ? '#402d41' : '#593044', a - 4, y - i, 7)
      if (rnd() > 0.3) d('#874755', a - 4, y - i, 2)
    }
  }
  for (const side of [-1, 1]) {
    line(ink, x, y - 80, x + side * 63, y - 125, 12)
    line('#593044', x + 3, y - 81, x + side * 63, y - 123, 6)
    for (let i = 0; i < 8; i++) {
      const a = x + side * (15 + rnd() * 53),
        v = y - height + 4 + rnd() * 18
      disk('#142838', a, v, 35, 23)
      disk('#264149', a, v - 8, 31, 18)
      disk('#37605a', a, v - 15, 29, 12)
      disk('#6a906d', a, v - 22, 20, 6)
    }
    hanging(x + side * 54, y - height + 18, 36)
  }
  for (let i = 0; i < 64; i++) {
    const w = Math.sqrt(1 - (i * i) / 4096) * 24
    d('#94505a', x - w - 3, y - i, 2 * w + 7)
    d(ink, x - w, y - i, 2 * w + 1)
    d('#304556', x - w + 3, y - i, 2, 1)
  }
  for (let i = 0; i < 8; i++) b.tuft(x + (i % 2 ? 1 : -1) * (25 + rnd() * 20), y)
}

export function fireflies(b, x, y, t, count = 8, width = 48) {
  for (let i = 0; i < count; i++) {
    const u = x + S(i * 4 + t * 0.43) * width,
      v = y + S(i * 7 + t * 0.8) * 22
    b.disk('#e5ff8825', u, v, 4)
    b.d(S(i + t * 3) > 0.3 ? cream : '#b5d978', u, v, 2, 2)
  }
}
export function shard(b, x, y, h, lit, lean = 0) {
  const { d } = b
  for (let i = 0; i < h; i++) {
    const w = Math.min(i * 0.49, h * 0.16, (h - i) * 0.7)
    const a = x + lean * (1 - i / h),
      v = y - h + i
    d(ink, a - w - 1, v, w * 2 + 3)
    d(lit ? '#1e9baa' : '#42497e', a - w, v, w * 2 + 1)
    d(lit ? '#64eee3' : '#6278ab', a - w, v, w * 1.16 + 1)
    d(lit ? '#cffff4' : '#90acc4', a - w, v, 1)
    if (i < h * 0.33) d(lit ? '#abfff7' : '#7fa5bf', a - w, v, w * 0.76 + 1)
  }
  if (lit) {
    glow(b, x, y - h * 0.6, h * 0.65, true)
    star(b, x + lean, y - h, 2)
  }
}
