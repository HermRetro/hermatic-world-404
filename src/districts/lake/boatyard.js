import { ink, plum, rose, red, peach, cream } from '../../brush.js'
import { artisan, foam, ochre, plank, teal, wood } from './artisans.js'

const S = Math.sin,
  R = Math.round

export function reeds(b, f, x, y) {
  const { d, line, disk } = b
  if (f.layer === 'land') {
    // The reeds root in the shallows. Leave the shaft to the right clear.
    disk('#1e4057', x - 9, y - 3, 40, 5)
    for (let i = 0; i < 12; i++)
      d(i % 3 ? teal : foam, x - 45 + 6 * i, y - 2 - ((i * 7) % 5), 6 + (i % 4))
    const rack = x + 43
    const rail = y - 21
    for (const u of [rack - 13, rack + 13]) {
      const foot = f.ground(u)
      b.post(u, foot, foot - rail + 2)
    }
    plank(b, rack - 17, rail, 35)
    for (let j = -1; j <= 1; j++) {
      const u = rack + j * 9
      for (let k = -3; k <= 3; k++) {
        const color = j < 0 ? '#81aa84' : j ? peach : ochre
        line(k % 2 ? wood : color, u + R(k / 2), rail - 1, u + k, rail + 16 + R(2 * S(k + j)))
      }
      d(teal, u - 3, rail + 3, 7, 3)
      d(foam, u - 3, rail + 3, 5)
    }
    for (let i = -8; i <= 3; i++) {
      const u = x + i * 5,
        v = f.ground(u)
      for (let j = -1; j <= 1; j++) {
        const tip = u + j * 6,
          h = 8 + R(9 * (1 + S(i * 9 + j)))
        line(ink, u, v + 3, tip, v - h, 3)
        line(teal, u, v + 3, tip, v - h, 2)
        line(foam, tip, v - h, tip - j * 2, v - h + 4)
      }
    }
    return
  }
  const cut = f.done('lake-reeds')
  for (let i = -3; i <= 1; i++) {
    const u = x + i * 9,
      v = f.ground(u) - 4
    const short = cut && i >= -1
    const a = u + R(3 * S(f.t * 1.6 + i) + i),
      h = short ? 9 : 30 + R(5 * S(12 * i))
    line(ink, u - 1, v, a - 1, v - h, 3)
    line('#91b991', u, v, a, v - h)
    if (short) d(peach, a - 1, v - h, 3, 2)
    else {
      d(ink, a - 3, v - h - 8, 6, 12)
      d(rose, a - 2, v - h - 7, 4, 10)
      d(ochre, a - 2, v - h - 7, 2, 8)
      d(peach, a - 2, v - h - 7, 3, 3)
      d(cream, a, v - h - 10, 1, 3)
    }
  }
  if (cut) {
    const u = x + R(13 * S(f.t * 1.2)),
      v = y - 37 + R(3 * S(f.t * 3))
    const h = R(2 * S(f.t * 15))
    disk(foam, u - 3, v - 2, 4, 2 + h * 0.5)
    disk(foam, u + 3, v - 2, 4, 2 - h * 0.5)
    d(ink, u - 6, v, 11, 2)
    d(peach, u - 6, v, 8)
    d(cream, u + 3, v - 1, 2, 2)
  }
}

function hull({ d, line }, x, y) {
  for (let i = -16; i <= 16; i++) {
    const rise = R(6 * (i / 16) ** 4)
    d(ink, x + i, y - 6 - rise, 1, 7)
    d(ochre, x + i, y - 5 - rise, 1, 4)
    d(peach, x + i, y - 5 - rise)
    if (i % 6 === 0) d(wood, x + i, y - 4 - rise, 1, 3)
  }
  line(cream, x - 16, y - 10, x - 11, y - 11)
  line(cream, x + 16, y - 10, x + 11, y - 11)
}

function canopy(b, f, x, y) {
  const { d, line, disk, post } = b
  for (const side of [-1, 1]) {
    const u = x + side * 31
    post(u, y + 5, 67)
    line(ink, u, y - 37, u - side * 17, y - 54, 4)
    line(rose, u + 1, y - 37, u - side * 17 + 1, y - 54)
  }
  plank(b, x - 35, y - 56, 71)
  // The awning hangs from a low ridge between the two cascades.
  for (let i = -39; i <= 39; i++) {
    const u = x + i,
      edge = R(5 * (i / 39) ** 4)
    const a = y - 77 + R(Math.abs(i) * 0.53),
      v = y - 51 - edge
    const stripe = Math.floor((i + 39) / 9) % 2
    d(ink, u, a - 2, 1, v - a + 6)
    d(stripe ? '#34617c' : teal, u, a, 1, v - a)
    d(stripe ? '#5ea4a5' : foam, u, a, 1, 2)
    d(stripe ? peach : ochre, u, v, 1, 3)
    if (i % 9 === 0) d(plum, u, a + 2, 1, v - a - 2)
  }
  for (let i = -3; i <= 3; i++) {
    const u = x + 9 * i,
      v = y - 49
    d(ink, u - 3, v, 7, 5)
    d(i % 2 ? teal : wood, u - 2, v, 5, 4)
    d(i % 2 ? foam : peach, u - 2, v + 3, 5)
  }
  // A life ring on the gable, and coiled cord on its hook.
  for (const [u, v] of [
    [x, y - 64],
    [x - 24, y - 36],
  ]) {
    disk(ink, u, v, 8)
    disk(u === x ? cream : ochre, u, v, 7)
    if (u === x) {
      d(red, u - 2, v - 7, 5, 15)
      d(red, u - 7, v - 2, 15, 5)
    } else {
      disk(peach, u, v, 6)
      disk(wood, u, v, 5)
      line(ochre, u - 5, v, u - 6, v + 19)
    }
    disk(ink, u, v, 4)
  }
  d(ink, x + 23, y - 47, 1, 9)
  d(ink, x + 19, y - 40, 9, 13)
  d(f.night ? ochre : rose, x + 20, y - 38, 7, 9)
  d(f.night ? cream : peach, x + 21, y - 37, 4, 7)
  if (f.night) disk('#ffb4572b', x + 23, y - 34, 15)
  for (let i = 0; i < 7; i++)
    line(i % 2 ? ochre : peach, x - 27 + i, y - 2, x - 34 + i * 2, y - 22 - (i % 3) * 3)
  d(wood, x - 31, y - 12, 13, 3)
  d(rose, x - 31, y - 12, 13)
  for (const u of [x - 14, x + 19]) post(u, y + 6, 17)
  plank(b, x - 19, y - 12, 44)
}

export function boatyard(b, f, x, y) {
  if (f.layer === 'land') return canopy(b, f, x, y)
  artisan(b, f, x - 7, y - 3, true)
  // Once fitted with its sail, the skiff lives at the pier.
  if (!f.done('lake-skiff')) {
    for (let i = 0; i < 4; i++) {
      b.line(i % 2 ? ochre : peach, x - 8, y - 14 - i, x + 18, y - 15 - i)
      b.d(wood, x + 12, y - 15 - i, 2, 2)
    }
  }
}

function sailboat(b, x, y, t) {
  const { d, line } = b
  line(ink, x - 2, y - 6, x - 2, y - 33, 2)
  d(peach, x - 2, y - 32, 1, 26)
  for (let j = 0; j < 18; j++) {
    const w = R(12 * S(j * 0.082))
    d(ink, x, y - 28 + j, w + 2)
    d(j > 11 && j < 15 ? red : cream, x, y - 28 + j, w)
    d(j > 11 && j < 15 ? rose : peach, x + w, y - 28 + j, 2)
    if (j > 5) d(foam, x - 4 - R((j - 5) * 0.6), y - 28 + j, 1 + R((j - 5) * 0.6))
  }
  for (let j = 0; j < 9; j++)
    d(j > 5 ? rose : '#ea5a53', x - 2 - j, y - 33 + S(t * 4 + j * 0.5), 1, 5 - j * 0.45)
  hull(b, x, y)
}

export function pier(b, f, x, y) {
  const { d, post, line } = b
  if (f.layer === 'land') {
    // A slack line from the boatyard post down to the landing.
    for (let i = 0; i < 40; i++) {
      const v = y - 18 + 7 * S((i * Math.PI) / 40)
      d(ink, x - 59 + i, v, 1, 2)
      d(rose, x - 59 + i, v)
    }
    for (const side of [-1, 1]) {
      const u = x + side * 19
      post(u, y + 3, 39)
      line(wood, u, y - 19, u - side * 15, y - 3, 3)
      line(rose, u, y - 19, u - side * 15, y - 3)
      for (let i = 0; i < 3; i++) d(peach, u - 3, y - 32 + 3 * i, 8)
      d(f.night ? cream : foam, u - 1, y - 39, 4, 3)
    }
    plank(b, x - 25, y - 24, 51)
    plank(b, x - 23, y - 13, 47)
    return
  }
  if (!f.done('lake-skiff')) return
  if (!f.done('lake-launch')) {
    sailboat(b, x + 2, y - 25, f.t)
    return
  }
  const u = x - 6 + R(34 * Math.cos(f.t * 0.55)),
    v = y - 44 + R(S(f.t * 3) * 1.4)
  const dir = S(f.t * 0.55) > 0 ? 1 : -1
  for (let i = 0; i < 5; i++) {
    const a = (f.t * 1.1 + i * 0.2) % 1
    d(i % 2 ? foam : '#7393b5', u + dir * (7 + 18 * a) - 4, v + 1 + 5 * a, 9 - 7 * a)
  }
  sailboat(b, u, v, f.t)
  d(foam, u - 12, v + 1, 25)
  d('#6da6b9', u - 8, v + 3, 15)
}
