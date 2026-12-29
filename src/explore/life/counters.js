import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { bookcase, note, post, wheel } from './craft.js'
import { setting } from './objects.js'
const { sin, cos, round } = Math
const flat = () => 0
const counters = {
  pond: 'nets',
  bazaar: 'stall',
  well: 'pump',
  mycelium: 'seeds',
  sorting: 'cases',
  rubber: 'easel',
  keel: 'boat',
  garden: 'hive',
  organ: 'horn',
}
function bench(b, c, r) {
  for (const q of [-1, 1]) post(b, c, (r - 6) * q, -20, 0)
  b.d(c.ink, -r, -25, r * 2, 9)
  b.d(c.wood, -r + 1, -24, r * 2 - 2, 5)
  b.d(c.grain, -r + 1, -24, r * 2 - 2)
}

// Each shop places its working object at its own station. Changes here
// remain visible on subsequent visits.
export function counter(b, c, p, t, open) {
  const { ctx, d, disk, line } = b
  const plan = p.plan
  if (counters[plan]) {
    setting(b, c, counters[plan], t, flat, open, false, p.site.id)
    if (open && plan === 'pond')
      for (let u = -2; u < 3; u++) disk(c.rope, u * 16 - 4, -40 - u * u * 2, 3)
    if (open && plan === 'rubber') line(c.ice, -17, -37, 17, -28, 3)
    if (open && plan === 'sorting') note(b, c, 12, -24)
    if (open && plan === 'keel') disk(c.light, 0, -32, 6)
    if (open && plan === 'garden') d(c.grain, 0, -14, 2, 13)
    if (open && plan === 'bazaar')
      for (let i = -1; i <= 1; i++) disk(c.light, i * 25, -39 + 3 * sin(t + i), 3)
    return
  }
  if (plan === 'steam') {
    for (let y = -23; y < 0; y++) {
      const w = 53 + round(y / 3)
      d(c.ink, -w, y, 2 * w)
      d(y % 9 ? c.steel : c.iron, -w + 2, y, 2 * w - 4)
    }
    disk(c.ink, 0, -23, 46, 10)
    disk(c.pine, 0, -23, 43, 7)
    for (let i = 0; i < 7; i++) {
      const x = 31 * sin(0.34 * t + 2 * i)
      d(c.ice, x - 7, -22 + 4 * cos(i), 12, 1)
      if (open) {
        const v = (t * 0.34 + i / 7) % 1
        disk('#ade5ff46', x, -21 - v * 47, 3 + v * 6, 4 + v * 4)
      }
    }
    return
  }
  if (plan === 'stacks') {
    bookcase(b, c, -35, 0, 71, 43)
    for (const q of [-1, 1]) {
      const lift = open ? 6 + 4 * cos(3 * t) : 0
      hull(b, c.rope, [
        [0, -49],
        [q * 23, -55 - lift],
        [q * 23, -48],
        [0, -42],
      ])
      line(c.cloth, 0, -49, q * 23, -55 - lift, 2)
    }
    return
  }
  if (plan === 'chimney' || plan === 'lodge') {
    bench(b, c, 44)
    if (plan === 'chimney') {
      disk(c.ink, 0, -36, 17, 13)
      disk(c.red, 0, -35, 15, 10)
      line(c.red, -9, -34, -24, -44, 4)
      d(c.grain, -10, -48, 21, 5)
      disk(c.wood, 0, -50, 4)
      if (open)
        for (let i = 0; i < 4; i++) {
          const v = (t * 0.45 + i * 0.25) % 1
          disk('#ffffdd55', -23 + 4 * cos(t + v * 6), -47 - 33 * v, 2 + 4 * v)
        }
    } else {
      for (const q of [-1, 1]) {
        const x = q * 22
        disk(c.ink, x + q * 7, -33, 7, 6)
        disk(c.wood, x + q * 7, -33, 5, 4)
        d(c.ink, x - 8, -42, 16, 17)
        d(c.wood, x - 7, -41, 14, 15)
        d(c.grain, x - 5, -39, 4, 11)
        d(c.rope, x - 7, -42, 14, 3)
        d(c.grain, x - 7, -30, 14, 2)
        for (let i = 0; i < 3; i++) {
          const f = (t * 0.39 + i / 3) % 1
          disk('#ffe1af61', x + 3 * sin(f * 4 + i), -45 - f * 17, 1 + f * 2, 2)
        }
      }
      for (let i = -2; i <= 2; i++) {
        d(c.wood, i * 14 - 5, -24, 10, 13)
        d(open ? c.rope : c.pine, i * 14 - 5, -13, 10, 2)
      }
      if (open) halo(ctx, 0, -28, 51, c.grain)
    }
    return
  }
  if (plan === 'fishtrap') {
    setting(b, c, 'loom', t, flat, open)
    if (open)
      for (let i = 0; i < 4; i++) {
        const x = -16 + i * 10
        d(c.grain, x, -18, 1, 13)
        disk(c.red, x, -11, 3, 6)
        d(c.cloth, x - 2, -12, 5, 2)
      }
    return
  }
  if (plan === 'terrarium') {
    d(c.dark, -33, -15, 66, 16)
    d(c.wood, -31, -13, 62, 12)
    for (let i = -1; i <= 1; i++) {
      const x = i * 19,
        y = -40 + i * 6
      line(c.sage, x, -14, x, y, 3)
      for (let k = 0; k < 5; k++) {
        const a = k * 1.257
        const r = open ? 10 : 4
        disk(open ? c.ice : c.steel, x + r * cos(a), y + r * sin(a), 5)
      }
      disk(open ? c.light : c.pine, x, y, 5)
      if (open) halo(ctx, x, y, 32, c.light)
    }
    return
  }
  bench(b, c, 35)
  if (plan === 'archive') {
    d(c.ink, -31, -59, 63, 34)
    d(c.cloth, -28, -57, 57, 30)
    for (const q of [-1, 1]) d(c.wood, q * 28 - 3, -63, 7, 39)
    for (let j = -20; j <= 21; j++) d(c.iron, j, -39 + 8 * sin(j * 0.2), 1, 2)
    if (open) for (let j = -19; j <= 21; j += 3) d(c.red, j, -42 - 7 * sin(j * 0.16), 2, 2)
  } else if (plan === 'negative') {
    d(c.ink, -18, -51, 38, 26)
    d(c.iron, -16, -49, 34, 22)
    for (const q of [-1, 1]) wheel(b, c, q * 12, -57, 12, open ? t * 1.5 : 0)
    d(c.wood, 19, -45, 12, 10)
    if (open) {
      hull(b, '#ffed9960', [
        [31, -45],
        [127, -91],
        [127, -55],
        [31, -35],
      ])
      disk(c.light, 28, -40, 4)
    }
  } else if (plan === 'gantry') {
    d(c.ink, -24, -31, 48, 6)
    d(c.red, -22, -54, 14, 25)
    line(c.wood, -17, -57, 21, open ? -36 : -61, 5)
    d(c.steel, -8, -48, 15, 8)
    if (open) d(c.rope, 2, -35, 33, 5)
  } else if (plan === 'loft') {
    wheel(b, c, 0, -44, 17, open ? t : 0)
    const x = open ? 26 * cos(t * 2) : 23
    disk(c.ink, x, -31, 9, 6)
    disk(c.rope, x, -31, 7, 4)
    disk(c.wood, x + 2, -35, 4)
    disk(c.ink, x + 5, -32, 1)
  }
}
