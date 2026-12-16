import { ink, cream, rose, peach } from '../brush.js'
import { attendant, beam, upright } from './builders.js'

const S = Math.sin,
  C = Math.cos,
  R = Math.round
const tar = '#332034',
  stave = '#764052',
  rope = '#b56354',
  water = '#295974'

// Boats sit in the far basin. A mast and stays tie each sail to its hull.
function sloop(b, x, w, h, color) {
  const { floor, d, line, live } = b
  const y = floor(x) - 43
  for (let i = -w; i <= w; i++) {
    const k = 1 - (i / w) ** 2
    d(water, x + i, y - 3, 1, floor(x + i) - y + 5)
    d(ink, x + i, y - 10 + 7 * k, 1, 10 + 11 * k)
    d(stave, x + i, y - 9 + 7 * k, 1, 6 + 7 * k)
    d(rose, x + i, y - 10 + 7 * k, 1, 2)
    if (Math.abs(i) % 11 < 3 && Math.abs(i) < w * 0.8) d('#e49966', x + i, y - 4 + 7 * k, 1, 3)
  }
  for (let i = 0; i < 7; i++) {
    const u = x + R(w * 0.62 * S(i + x))
    d(i % 2 ? '#6c6078' : '#4f788b', u, y + 18 + R(4 * S(i)), 8 + R(5 * C(i)))
  }
  d(ink, x - 2, y - h, 4, h + 4)
  line(ink, x, y - h, x - w, y - 9)
  line(ink, x, y - h, x + w, y - 9)
  for (let j = 0; j < h - 21; j++) {
    const r = R((w * 0.74 * j) / (h - 20))
    d(color, x + 2, y - h + 7 + j, r)
    d('#b67971', x + 2 + r, y - h + 7 + j, 2)
    if (j > 18) d('#704363', x - r + 5, y - h + 7 + j, r - 5)
    if (j % 19 < 3) d('#be7671', x + 2, y - h + 7 + j, r)
  }
  live(x, y - h, 24, ({ d }, t) => {
    for (let i = 0; i < 16; i++) d('#ec7857', x - i, y - h + 2 * S(i * 0.33 + t * 3), 1, 8 - i * 0.45)
  })
}

export function wharf(b) {
  const { d, disk, line, floor, left, right, site, live, rnd } = b
  for (let x = left; x <= right; x++) {
    const y = floor(x)
    d('#17304d', x, y - 35, 1, 119)
    d(water, x, y - 35, 1, 33)
    d('#55969f', x, y - 35, 1, 2)
    if (rnd() < 0.32) d('#34597a', x, y + 15 + R(52 * rnd()), 3 + R(9 * rnd()))
  }
  sloop(b, left + 125, 58, 72, '#a45560')
  sloop(b, left + 225, 32, 54, '#877194')
  sloop(b, left + 453, 71, 80, '#a45c68')
  sloop(b, left + 729, 46, 66, '#ad6965')
  sloop(b, left + 829, 53, 90, '#987391')
  // The back beam carries the lantern ropes painted by wildlife.
  for (let x = left; x <= right; x++) {
    const a = floor(x) - 135
    d(tar, x, a, 1, 7)
    d(stave, x, a + 1, 1, 2)
  }
  for (let x = left + 14; x < right - 8; x += 95) {
    const y = floor(x)
    upright(b, x, y - 145, 5, rope, tar)
    for (let i = -5; i <= 5; i++) {
      const v = floor(x + i)
      d(ink, x + i, v, 1, 84)
      d(i < -2 ? rope : stave, x + i, v + 12, 1, 31 + R(5 * S(i)))
      d('#283852', x + i, v + 46, 1, 22)
    }
    for (const j of [-124, -22, 19]) {
      d(tar, x - 7, y + j, 15, 7)
      for (let k = 0; k < 3; k++) d(rope, x - 6, y + j + 2 * k, 13)
    }
    if (x + 95 < right) {
      line(ink, x, y + 63, x + 95, floor(x + 95) + 5, 5)
      line(stave, x, y + 63, x + 95, floor(x + 95) + 5, 2)
    }
    for (const side of [-1, 1]) line(tar, x, y - 105, x + side * 25, floor(x + side * 25) - 132, 4)
  }
  for (const dx of [63, 207, 333, 525, 681, 808]) {
    const a = left + dx,
      y = floor(a)
    upright(b, a, y - 22, 12, rose, stave)
    for (const n of [20, 6]) beam(b, a - 13, y - n, 27)
    line(rope, a - 10, y - 16, a + 9, y - 4, 2)
  }
  attendant(b, site('path-skipper'), '#357e85', 'path-skipper')
  const x = site('path-winch'),
    y = floor(x)
  upright(b, x, y - 86, 6, rose, stave)
  beam(b, x - 11, y - 85, 75)
  line(ink, x, y - 47, x + 42, y - 82, 5)
  line(rope, x, y - 47, x + 42, y - 82, 2)
  disk(ink, x, y - 34, 17)
  disk(rose, x, y - 34, 15)
  disk(tar, x, y - 34, 12)
  const u = x + 52
  live(x + 40, y - 41, 125, ({ d, line, disk }, t, done) => {
    const on = done.has('path-winch')
    const v = y - (on ? 60 : 39)
    const angle = on ? t * 0.74 : 0
    for (let i = 0; i < 6; i++) {
      const a = angle + (Math.PI * i) / 3
      line(peach, x, y - 34, x + 17 * S(a), y - 34 + 17 * C(a), 2)
    }
    disk(cream, x, y - 34, 4)
    d(peach, u, y - 82, 1, v - y + 83)
    for (let j = -12; j <= 12; j += 6) {
      line(rope, u, v, u + j, v + 12)
      line(rose, u + j, v + 12, u, v + 22)
    }
    d(peach, u - 12, v + 12, 25)
    if (!on) disk('#6bd2d5', u, v + 13, 7, 3)
    else
      for (let i = 0; i < 5; i++) {
        const a = u + R(67 * S(t + i * 0.42)),
          h = floor(a) + 36 + R(7 * S(i * 7 + t * 3))
        const s = C(t + i * 0.42) > 0 ? 1 : -1
        disk('#54bebe', a, h, 6, 3)
        d('#f09368', a - 8 * s - 1, h - 2, 3, 5)
        d(cream, a + 3 * s, h - 1, 2, 2)
      }
  })
}
