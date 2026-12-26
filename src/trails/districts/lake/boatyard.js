import { ink, rose, red, peach, cream } from '../../../art/brush.js'
const teal = '#347888',
  foam = '#99e3d0',
  ochre = '#e68e53',
  wood = '#734053'
const S = Math.sin,
  R = Math.round

function plank({ d }, x, y, w) {
  d(ink, x, y, w, 6)
  d(wood, x + 1, y + 1, w - 2, 4)
  d(rose, x + 1, y + 1, w - 2, 2)
  d(peach, x + 1, y + 1, w - 2)
  for (let i = 3; i < w - 2; i += 12) {
    d(ink, x + i, y + 2, 1, 2)
    d(ochre, x + i + 2, y + 3, 4)
  }
}

export function reeds(b, f, x, y) {
  const { d, line, disk } = b
  if (f.layer === 'land') {
    // One clump on the bank, just beyond the widest opening view.
    disk('#1e4057', x + 6, y - 4, 18, 4)
    for (let i = 0; i < 6; i++) {
      const u = x - 12 + 6 * i
      d(i % 3 ? teal : foam, u, f.ground(u) - 3 - ((i * 7) % 5), 6 + (i % 4))
    }
    for (let i = -1; i <= 3; i++) {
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
  for (let i = 0; i <= 2; i++) {
    const u = x + i * 9,
      v = f.ground(u) - 4
    const a = u + R(3 * S(f.t * 1.6 + i) + i),
      h = cut ? 9 : 30 + R(5 * S(12 * i))
    line(ink, u - 1, v, a - 1, v - h, 3)
    line('#91b991', u, v, a, v - h)
    if (cut) d(peach, a - 1, v - h, 3, 2)
    else {
      d(ink, a - 3, v - h - 8, 6, 12)
      d(rose, a - 2, v - h - 7, 4, 10)
      d(ochre, a - 2, v - h - 7, 2, 8)
      d(peach, a - 2, v - h - 7, 3, 3)
      d(cream, a, v - h - 10, 1, 3)
    }
  }
  if (cut) {
    const u = x + 6 + R(10 * S(f.t * 1.2)),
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

// An abandoned stone cradle sits in the shallows. The skiff is
// small enough to carry and rests here until launched from the pier.
export function cradle(b, f, x, y, bound) {
  if (f.layer === 'land') {
    b.rock(x, y + 4, 23, 15)
    for (const i of [-1, 1]) b.post(x + i * 14, f.ground(x + i * 14), 19)
    plank(b, x - 19, y - 14, 39)
  } else if (!bound) {
    for (let i = 0; i < 4; i++) b.d(i % 2 ? wood : peach, x - 12, y - 19 + i, 24)
    b.d(ochre, x + 6, y - 19, 3, 5)
  } else if (!f.done('lake-launch')) sailboat(b, x, y - 15, f.t)
}

function sailboat(b, x, y, t) {
  const { d, line } = b
  line(ink, x - 2, y - 6, x - 2, y - 33, 2)
  d(peach, x - 2, y - 32, 1, 26)
  for (let j = 0; j < 18; j++) {
    const w = R(12 * S(j * 0.082))
    d(ink, x, y - 28 + j, w + 2)
    if (w) d(j > 11 && j < 15 ? red : cream, x, y - 28 + j, w)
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
    for (const side of [-1, 1]) {
      const u = x + side * 12
      post(u, y + 1, 22)
      line(wood, u, y - 12, x, y, 3)
      line(rose, u, y - 12, x, y)
      for (let i = 0; i < 2; i++) d(peach, u - 3, y - 19 + 3 * i, 7)
    }
    plank(b, x - 16, y - 12, 33)
    return
  }
  if (!f.done('lake-launch')) return
  // A matching pennant stays on the pier while the skiff sails out.
  post(x + 12, y - 21, 19)
  for (let i = 0; i < 12; i++) {
    const top = y - 40 + R(S(f.t * 4 + i * 0.5))
    d(i < 3 ? cream : red, x + 12 - i, top, 1, 7 - (i >> 1))
    d(peach, x + 12 - i, top)
  }
  const away = Math.min(1, f.age('lake-launch') / 2)
  const u = x + R((6 + 13 * Math.cos(f.t * 0.55)) * away),
    v = 316 + R(S(f.t * 3)) + R(31 * (1 - away) ** 2)
  const dir = S(f.t * 0.55) > 0 ? 1 : -1
  for (let i = 0; i < 5; i++) {
    const a = (f.t * 1.1 + i * 0.2) % 1
    d(i % 2 ? foam : '#7393b5', u + dir * (7 + 18 * a) - 4, v + 1 + 5 * a, 9 - 7 * a)
  }
  sailboat(b, u, v, f.t)
  d(foam, u - 12, v + 1, 25)
  d('#6da6b9', u - 8, v + 3, 15)
}
