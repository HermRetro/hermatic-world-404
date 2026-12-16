import { ink, plum, violet, rose, red, peach, cream } from '../../brush.js'
import { artisan, foam, teal, ochre, wood, plank } from './artisans.js'

const R = Math.round,
  S = Math.sin

function lump({ d, disk }, x, y) {
  disk(ink, x, y, 10, 6)
  disk(rose, x, y, 9, 5)
  disk(ochre, x - 2, y - 2, 6, 3)
  d(peach, x - 5, y - 4, 6)
  d(wood, x + 1, y + 1, 5)
}

export function clay(b, f, x, y) {
  const { d, disk, line } = b
  if (f.layer === 'land') {
    // The clay thins uphill into the wet shale below the falls.
    for (let i = 20; i <= 70; i++) {
      const u = x + i
      const h = R(5 + (9 * (70 - i)) / 50 + 2 * S(i * 0.52))
      const v = f.ground(u) - h
      d(ink, u, v, 1, h)
      d(wood, u, v + 2, 1, h - 2)
      d(i < 45 ? rose : violet, u, v + 2, 1, 2)
      if (i % 7 < 5) d(i < 39 ? ochre : teal, u, v + 1)
    }
    for (let i = -21; i <= 30; i++) {
      const u = x + i
      const height = R(27 - (i - 4) ** 2 * 0.032 + 2 * S(i * 0.42))
      const v = f.ground(u) - height,
        h = height + 5
      d(ink, u, v, 1, h)
      d(red, u, v + 2, 1, h - 3)
      d(rose, u, v + 2, 1, 3)
      d(wood, u, v + 8, 1, 3)
      if (i % 8) d(ochre, u, v + 3)
      if (height > 18) d(rose, u, v + 15, 1, 3)
    }
    const foot = f.ground(x - 15)
    line(ink, x - 15, foot, x - 20, y - 27, 3)
    line(peach, x - 14, foot, x - 19, y - 26)
    d(ink, x - 23, y - 29, 9, 6)
    d(ochre, x - 22, y - 28, 7, 4)
    d(wood, x - 21, y - 27, 5, 2)
    d(ink, x - 18, foot - 8, 10, 10)
    d(violet, x - 17, foot - 7, 8, 7)
    d(foam, x - 17, foot - 7, 7)
    return
  }
  if (!f.done('lake-clay')) return lump(b, x, y - 12)
  disk(ink, x, y - 12, 10, 6)
  disk(teal, x, y - 11, 8, 4)
  d(foam, x - 6, y - 12, 13)
  d(cream, x - 4 + 3 * S(f.t * 2), y - 10, 5)
  for (let i = 0; i < 3; i++) {
    const a = (f.t * 0.85 + i / 3) % 1
    d(foam, x + 5 * S(i * 7), y - 12 - a * 10, 2, 2)
  }
}

function vessel({ d, disk }, x, y, c) {
  disk(ink, x, y - 6, 6, 6)
  disk(c, x, y - 6, 5, 5)
  d(ink, x - 4, y - 14, 9, 5)
  d(c, x - 3, y - 13, 7, 5)
  d(peach, x - 3, y - 13, 7)
  d(cream, x - 3, y - 9, 2, 3)
  d(wood, x - 4, y - 4, 9)
  d(peach, x - 4, y - 5, 9)
}

function bird({ d, disk }, x, y, fired) {
  const c = fired ? teal : red,
    wing = fired ? foam : ochre
  d(ink, x - 7, y - 4, 4, 4)
  d(wing, x - 6, y - 3, 4, 3)
  disk(ink, x, y, 6, 4)
  disk(c, x, y, 5, 3)
  disk(ink, x + 3, y - 4, 3)
  d(wing, x + 1, y - 6, 5, 6)
  d(ink, x + 4, y - 5)
  d(peach, x + 6, y - 3, 3, 2)
  d(wing, x - 4, y - 1, 5, 2)
  d(cream, x - 2, y - 1, 3)
}

function studio(b, f, x, y) {
  const { d, line, post } = b
  d(ink, x - 23, y - 58, 67, 64)
  for (let i = 0; i < 8; i++) {
    const u = x - 21 + 8 * i
    d(i % 2 ? wood : '#56324a', u, y - 56, 7, 60)
    d(rose, u, y - 55, 1, 46)
  }
  d(ink, x - 17, y - 47, 34, 51)
  d(f.night ? '#84474a' : '#342744', x - 15, y - 45, 30, 49)
  for (let i = 0; i < 5; i++) d(f.night ? ochre : wood, x - 14 + i * 6, y - 43, 4, 9)
  for (const u of [x - 22, x + 42]) post(u, y + 6, 62)
  // Staggered courses of rounded clay tiles.
  for (let i = 0; i < 5; i++) {
    const a = x - 16 - 3 * i,
      v = y - 79 + 6 * i,
      w = 54 + 6 * i
    d(ink, a - 2, v, w + 4, 9)
    d(red, a, v + 1, w, 5)
    for (let j = 0; j < w; j += 6) {
      d(wood, a + j, v + 1, 2, 6)
      d(rose, a + j + 2, v + 1, 3, 5)
      d(i === 4 ? peach : ochre, a + j + 2, v + 1, 2, 2)
    }
  }
  plank(b, x - 20, y - 82, 62)
  for (const side of [-1, 1]) {
    const u = x + 10 + side * 31
    line(ink, u, y - 82, u + side * 4, y - 86, 4)
    line(peach, u + 1, y - 81, u + side * 4 + 1, y - 85, 2)
  }
  for (let i = 0; i < 2; i++) {
    const v = y - 30 + i * 20
    plank(b, x + 16, v, 26)
    vessel(b, x + 22, v, i ? teal : red)
    vessel(b, x + 34, v, i ? ochre : teal)
  }
  d(ink, x + 4, y - 10, 10, 14)
  d(wood, x + 6, y - 10, 6, 14)
  plank(b, x - 3, y - 12, 24)
}

export function pottery(b, f, x, y) {
  if (f.layer === 'land') return studio(b, f, x, y)
  const { d, disk } = b
  artisan(b, f, x - 7, y - 3, false)
  const u = x + 9
  disk(ink, u, y - 12, 12, 3)
  disk(rose, u, y - 13, 11, 2)
  d(peach, u - 9 + ((f.t * 16) % 15), y - 12, 5)
  if (f.done('lake-clay') && !f.done('lake-birds')) lump(b, u, y - 21)
  else vessel(b, u, y - 15, red)
}

export function kiln(b, f, x, y) {
  const { d, disk } = b
  if (f.layer === 'land') {
    d(ink, x - 10, y - 81, 21, 39)
    d(wood, x - 8, y - 80, 17, 35)
    d(rose, x - 7, y - 80, 6, 30)
    for (let j = 1; j < 5; j++) d(plum, x - 8, y - 81 + j * 6, 17)
    plank(b, x - 13, y - 83, 27)
    for (let j = 0; j <= 64; j++) {
      const w = R(29 * Math.sqrt(1 - (Math.max(0, 38 - j) / 41) ** 2))
      const v = y - 56 + j
      d(ink, x - w, v, 2 * w + 1)
      d(j % 6 ? wood : plum, x - w + 2, v, w * 2 - 3)
      if (j % 6) {
        d(red, x - w + 2, v, w + 8)
        d(j % 6 === 1 ? ochre : rose, x - w + 3, v, 8)
        for (let i = -24 + (j % 12 < 6 ? 0 : 6); i < w - 2; i += 12) if (i > 2 - w) d(wood, x + i, v)
      }
    }
    for (const v of [y - 36, y - 11]) {
      d(ink, x - 28, v, 57, 5)
      d(violet, x - 27, v + 1, 55, 2)
      for (let i = -24; i <= 24; i += 8) d(peach, x + i, v + 1, 2, 2)
    }
    disk(ink, x, y - 21, 17)
    d(ink, x - 17, y - 21, 35, 19)
    disk(wood, x, y - 21, 14)
    d(wood, x - 14, y - 21, 29, 15)
    d(ink, x - 12, y - 21, 25, 12)
    plank(b, x - 20, y - 7, 41)
    for (let i = -1; i <= 1; i++) d(f.night ? peach : ink, x + i * 7 - 2, y - 47, 4, 6)
    // The fuel bench doubles as a cooling rack once the kiln is lit.
    for (const u of [x + 29, x + 64]) {
      const foot = f.ground(u)
      b.post(u, foot, foot - y + 19)
    }
    plank(b, x + 20, y - 22, 50)
    return
  }
  const fired = f.done('lake-kiln')
  if (fired) {
    for (let i = 0; i < 6; i++) {
      const a = (f.t * 0.27 + i / 6) % 1
      disk('#f5ccaa40', x + R(18 * a + 3 * S(i + f.t)), y - 86 - a * 36, 3 + 4 * a, 3 + 3 * a)
    }
    disk('#ff9c4e26', x, y - 20, 24, 15)
    for (let i = -5; i <= 5; i++) {
      const h = R(12 + 4 * S(f.t * 7 + i) - Math.abs(i))
      d(ochre, x + i * 2, y - 10 - h, 2, h)
      d(peach, x + i * 2, y - 10 - h * 0.6, 2, h * 0.6)
      d(cream, x + i * 2, y - 13, 2, 3)
    }
    if (!f.done('lake-whistles')) for (let i = 0; i < 3; i++) bird(b, x + 28 + 16 * i, y - 26, true)
    return
  }
  for (let i = 0; i < 3; i++) {
    const u = x + 30 + i * 8
    const v = y - 26 - (i % 2) * 5
    d(wood, u, v - 3, 16, 7)
    d(rose, u, v - 3, 15)
    disk(ink, u, v, 4)
    disk(ochre, u, v, 3)
    d(wood, u - 2, v, 3)
  }
  if (f.done('lake-birds')) {
    // Set the middle whistle on a firebrick between the other two.
    d(plum, x - 5, y - 20, 11, 13)
    d(violet, x - 5, y - 20, 11, 3)
    for (let i = -1; i <= 1; i++) bird(b, x + i * 12, y - (i ? 11 : 24), false)
  } else {
    for (let i = -2; i <= 2; i++) {
      disk(ink, x + i * 5, y - 12, 3)
      disk(ochre, x + i * 5, y - 12, 2)
      d(wood, x + i * 5, y - 12)
    }
  }
}

function kingfisher(b, f, x, y) {
  const { d, disk, line } = b
  const v = y + R(S(f.t * 2) * 0.8)
  line(ink, x + 3, v - 6, x + 15, v, 3)
  line(teal, x + 4, v - 6, x + 15, v)
  disk(ink, x, v - 7, 9, 6)
  disk(ochre, x - 1, v - 7, 7, 5)
  disk(teal, x + 3, v - 8, 6, 4)
  d(foam, x + 1, v - 10, 6)
  d(ink, x - 11, v - 16, 13, 10)
  d(teal, x - 10, v - 15, 11, 8)
  d(foam, x - 9, v - 15, 8, 2)
  d(cream, x - 7, v - 9, 5, 3)
  d(ink, x - 8, v - 12, 3, f.night ? 1 : 3)
  d(ink, x - 19, v - 10, 9, 2)
  d(peach, x - 17, v - 10, 7)
  for (const i of [-4, 1]) d(ink, x + i, y - 3, 2, 3)
}

export function whistles(b, f, x, y) {
  const { d, post, line } = b
  if (f.layer === 'land') {
    // Hang the birds above the old direction sign, short of the tower pier.
    post(x + 20, y + 5, 91)
    line(ink, x + 5, y - 80, x + 20, y - 63, 3)
    line(rose, x + 5, y - 80, x + 20, y - 63)
    plank(b, x - 23, y - 85, 48)
    for (let i = -1; i <= 1; i++) d(f.night ? cream : ochre, x + i * 15 - 1, y - 80, 3, 4)
    return
  }
  if (!f.done('lake-whistles')) return
  for (let i = -1; i <= 1; i++) {
    const a = x + i * 15,
      u = a + R(3 * S(f.t * 2 + i * 0.6)),
      v = y - 59 - 8 * Math.abs(i)
    line(ink, a, y - 78, u, v + 9)
    d(red, u - 1, v + 4, 3, 9)
    d(peach, u - 1, v + 11, 3, 2)
    bird(b, u, v, true)
  }
  kingfisher(b, f, x + 14, y - 85)
  for (let i = 0; i < 2; i++) {
    const a = (f.t * 0.6 + i * 0.5) % 1,
      u = x - 8 - 12 * a,
      v = y - 98 - 16 * a
    d(ink, u, v, 1, 6)
    d(ink, u, v, 4, 2)
    d(ink, u - 3, v + 5, 4, 3)
    d(peach, u - 2, v + 6, 2)
  }
}
