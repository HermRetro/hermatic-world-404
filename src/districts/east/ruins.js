import { sluice, lotusBeds } from './millrace.js'
import { ink, plum, violet, peach, rose, cream } from '../../brush.js'
import {
  base,
  beam,
  brass,
  dusk,
  jar,
  lamp,
  leaves,
  mint,
  post,
  R,
  S,
  sea,
  sill,
  steam,
  tiles,
  timber,
  windowPane,
} from './craft.js'
import { cat, villager } from './life.js'

const scarlet = '#e04d62',
  pink = '#ff99a2'

// A dry bank with a broken stone edge separates the trellises from the lake.
function bank({ d, disk }, f, x) {
  for (let i = -63; i <= 77; i++) {
    const u = x + i,
      floor = f.ground(u)
    const crest =
      110 +
      R(4 * S(i / 8) + 2 * S(i / 3) + Math.max(0, -i - 30) ** 2 / 9 + Math.max(0, i - 46) ** 2 / 17)
    if (crest >= floor) continue
    d('#202640', u, crest, 1, floor - crest)
    d('#323552', u, crest, 1, Math.min(10, floor - crest))
    d('#435164', u, crest, 1, 2)
    if (i % 7 === 0) {
      disk('#283e50', u, crest, 5, 4)
      disk('#3b5660', u - 1, crest - 2, 4, 2)
    }
  }
  for (let i = -39; i <= 55; i += 13) {
    const u = x + i,
      top = 123 + R(S(i) * 5)
    for (let v = top; v < f.ground(u) - 10; v += 8) {
      d('#292d4a', u, v, 11, 6)
      d('#373853', u, v, 6, 1)
    }
  }
}

// A steep stair of individual berry planters follows the climb out of the lake.
function orchard(b, f, x, y) {
  const { d, line, disk } = b
  const land = f.layer === 'land'
  if (land) bank(b, f, x)
  for (let i = -2; i <= 2; i++) {
    const u = x + i * 18,
      v = sill(f, u, 7) - 2
    if (land) {
      base(b, f, u, v, 7)
      post(d, u, v - 41, v)
      for (let j = 0; j < 3; j++) {
        const h = v - 9 - j * 12
        line('#426066', u - 8, h, u + 6, h - 14, 3)
        leaves(b, u, h, 2)
      }
    } else if (i % 2 || !f.done('east-berries')) {
      for (let j = 0; j < 5; j++) {
        const a = u + R(S(j * 4) * 6),
          h = v - 10 - j * 7
        d(scarlet, a - 1, h, 4, 4)
        d(pink, a - 1, h, 3)
        d(peach, a, h)
      }
    }
  }
  if (!land) {
    for (let i = 0; i < 4; i++) {
      const a = x - 20 + S(f.t * 1.7 + i * 4) * 16,
        v = y - 47 + i * 10 + S(f.t * 3 + i) * 7
      d(ink, a, v, 5, 3)
      d(brass, a + 1, v, 2, 3)
      disk(cream, a + 1, v - 2, 1, 1)
    }
    return
  }
  const u = x + 31,
    h = f.ground(u) - 3
  base(b, f, u, h, 7)
  for (let j = 0; j < 5; j++) {
    const w = 9 - Math.max(0, j - 2) * 2
    d(timber, u - w - 1, h - j * 4 - 7, w * 2 + 3, 5)
    d(brass, u - w, h - j * 4 - 6, w * 2 + 1, 3)
    d(peach, u - w + 1, h - j * 4 - 6, w)
  }
  d(ink, u - 2, h - 11, 5, 4)
}

function dyehouse(b, f, x) {
  const { d, disk, line } = b
  const v = sill(f, x, 16),
    vat = 2503,
    top = sill(f, vat, 10) - 18
  if (f.layer === 'live') {
    const dyed = f.done('east-dye')
    villager(b, f, 'sela', x, 3)
    disk(dyed ? scarlet : sea, vat, top, 10, 3)
    d(dyed ? pink : mint, vat - 6 + S(f.t * 3) * 2, top - 1, 7)
    steam(b, vat, top - 4, f.t)
    if (dyed)
      for (let i = 0; i < 3; i++) {
        const a = vat - 8 + i * 7
        d(scarlet, a, top - 32, 5, 16 + i * 2)
        d(pink, a, top - 32, 1, 16 + i * 2)
        d(peach, a, top - 19 + i * 2, 5)
      }
    return
  }
  base(b, f, x, v, 16)
  d(dusk, x - 16, v - 55, 33, 53)
  for (let j = 0; j < 3; j++) {
    const h = v - 11 - j * 15
    beam(d, x - 16, h, 33)
    for (let i = -1; i <= 1; i++) jar(b, x + i * 9, h, [rose, sea, brass][i + 1])
  }
  for (const i of [-16, 16]) post(d, x + i, v - 58, v)
  tiles(b, x, v - 58, 19, 13)
  d(ink, vat - 13, top, 27, 20)
  base(b, f, vat, top + 18, 11)
  for (let i = -11; i <= 11; i += 4) d(timber, vat + i, top, 3, 17)
  for (const h of [top + 4, top + 12]) d(brass, vat - 12, h, 25, 2)
  disk(ink, vat, top, 13, 5)
  disk(rose, vat, top, 12, 4)
  post(d, vat + 9, top - 37, top - 2)
  beam(d, vat - 10, top - 36, 24)
  line(timber, vat + 8, top, vat - 5, top - 21, 2)
}

function loom(b, f, x) {
  const { d, line } = b
  const v = sill(f, x + 4, 21)
  if (f.layer === 'live') {
    villager(b, f, 'vela', x - 8, 4)
    const woven = f.done('east-silk')
    const h = woven ? 18 : 5
    d(woven ? scarlet : rose, x + 1, v - 40, 19, h)
    for (let i = 0; i < h; i++) d(i % 4 ? pink : cream, x + 9 - Math.abs(9 - i), v - 40 + i, 3)
    d(brass, x + 6 + R(5 * S(f.t * 3)), v - 39 + h, 10, 2)
    return
  }
  base(b, f, x + 4, v, 21)
  for (const i of [-17, 25]) post(d, x + i, v - 56, v)
  for (let i = 0; i < 10; i++) d(i % 3 ? peach : rose, x + 1 + i * 2, v - 42, 1, 33)
  for (const h of [-55, -44, -11]) beam(d, x - 20, v + h, 49)
  for (let i = 0; i < 6; i++) {
    const a = x - 16 + i * 7
    d(i % 2 ? sea : scarlet, a, v - 51, 7, 5)
    d(i % 2 ? mint : peach, a, v - 51, 7)
  }
  line(ink, x - 16, v - 3, x - 1, v - 32, 3)
  line(rose, x - 15, v - 3, x, v - 32)
  lamp(b, x - 10, v - 43)
}

function carp(b, f, x, y) {
  const { d, line, disk } = b
  const v = y - 66,
    u = x - 21
  if (f.layer === 'land') {
    post(d, u, v - 5, f.ground(u) + 4)
    beam(d, u - 6, v - 3, 17)
    disk(brass, u, v - 8, 4)
    d(cream, u - 1, v - 10, 2, 2)
    line(peach, u + 3, v, u + 3, y - 13)
    base(b, f, x, sill(f, x, 9), 9)
    disk(ink, x, y - 16, 9)
    disk(timber, x, y - 16, 7)
    disk(peach, x, y - 16, 3)
    line(brass, x, y - 16, x + 6, y - 21, 2)
    return
  }
  if (!f.done('east-carp')) return
  line(cream, u + 5, v, u + 10, v + 6)
  line(cream, u + 5, v, u + 10, v + 20)
  for (let i = 0; i < 42; i++) {
    const a = u + 10 + i,
      h = v + 13 + R(i * S(f.t * 3 - i / 6) * 0.13)
    const w = i < 30 ? R(8 - i / 6) : R(3 + (i - 30) * 0.42)
    d(ink, a, h - w - 1, 1, 2 * w + 3)
    d(scarlet, a, h - w, 1, 2 * w + 1)
    d(pink, a, h - w, 1, 2)
    d(peach, a, h + w, 1, 1)
    if (i > 10 && i < 30) d(peach, a, h + R(S(i) * 2), 1, 2)
    if (i >= 34) d(ink, a, h - R((i - 34) / 2), 1, i - 32)
  }
  disk(cream, u + 16, v + 11, 3)
  disk(ink, u + 17, v + 11, 1)
  d(cream, u + 10, v + 6, 2, 15)
}

function scribe(b, f, x) {
  const { d, line } = b
  const v = sill(f, x, 32)
  if (f.layer === 'live') {
    villager(b, f, 'neri', x, 6)
    if (f.done('east-wish')) {
      d(cream, x - 26, v - 42, 12, 8)
      d(scarlet, x - 21, v - 39, 3, 3)
    }
    return
  }
  base(b, f, x, v, 32)
  d(dusk, x - 31, v - 58, 63, 57)
  for (let j = 0; j < 3; j++) {
    const a = x + 18,
      h = v - 14 - j * 14
    for (let i = 0; i < 6; i++)
      d([rose, sea, peach, plum][(i + j) % 4], a - 10 + i * 3, h - 10 + (i % 3), 2, 10)
    beam(d, a - 11, h, 24)
  }
  windowPane(b, f, x - 19, v - 26)
  for (const i of [-31, 31]) post(d, x + i, v - 62, v)
  tiles(b, x, v - 63, 35, 17)
  d(ink, x - 27, v - 39, 14, 14)
  line(peach, x - 26, v - 38, x - 20, v - 33)
  line(peach, x - 20, v - 33, x - 14, v - 38)
  beam(d, x - 32, v - 12, 23)
  jar(b, x - 24, v - 12, violet)
  line(cream, x - 24, v - 20, x - 16, v - 30, 2)
  lamp(b, x + 1, v - 49)
}

function wishingTree(b, f, x, y) {
  const { line, disk, d } = b
  if (f.layer === 'land') {
    for (const i of [-1, 1]) {
      line(ink, x - 4, y + 3, x - 1, y - 43, 7)
      line(timber, x - 3, y + 2, x, y - 43, 4)
      line(rose, x, y - 1, x + 1, y - 43)
      line(ink, x - 2, y - 22, x + i * 12, y - 47, 4)
      line(timber, x - 1, y - 23, x + i * 12, y - 47, 2)
    }
    for (let j = -1; j <= 1; j++) {
      const u = x + 10 * j,
        v = y - 66 + Math.abs(j) * 15
      disk(dusk, u, v, 10, 13)
      disk('#854559', u, v - 3, 9, 9)
      disk(rose, u - 2, v - 6, 7, 5)
      d(peach, u - 5, v - 10, 5)
      d(cream, u + 1, v - 8, 2)
      d(brass, u, v + 10, 1, 8)
      d(cream, u - 1, v + 18, 3, 7)
    }
    return
  }
  if (f.done('east-tree'))
    for (let i = 0; i < 14; i++) {
      const u = x + R(S(i * 4) * 16),
        v = y - 66 + R(Math.abs(u - x) * 0.9 + S(i) * 9)
      d(pink, u - 2, v, 5, 3)
      d(cream, u, v - 1, 2, 2)
      if (i % 3 === 0) d(pink, u + S(f.t + i) * 4, v + ((f.t * 9 + i * 7) % 31), 2)
    }
}

function shrine(b, f, x) {
  const { d, disk } = b
  const v = sill(f, x, 21)
  if (f.layer === 'live') {
    villager(b, f, 'pax', x + 9, 3)
    if (f.done('east-shrine'))
      for (let i = 0; i < 3; i++) {
        const a = (f.t * 0.1 + i / 3) % 1
        lamp(b, x - 18 + i * 15 + S(a * 8) * 4, v - 89 - a * 72)
      }
    return
  }
  base(b, f, x, v, 21)
  d(dusk, x - 19, v - 58, 39, 56)
  for (const i of [-18, 18]) post(d, x + i, v - 70, v)
  tiles(b, x, v - 67, 25, 14)
  tiles(b, x, v - 54, 29, 12)
  disk(ink, x, v - 36, 11)
  disk(brass, x, v - 36, 9)
  disk(peach, x, v - 36, 7)
  disk(timber, x, v - 36, 4)
  d(peach, x, v - 48, 1, 6)
  beam(d, x - 17, v - 17, 35)
  for (const i of [-10, 10]) jar(b, x + i, v - 17, rose)
}

function hearth(b, f, x) {
  const v = sill(f, x, 11)
  if (f.layer === 'live') {
    cat(b, f, x)
    return
  }
  base(b, f, x, v, 11)
  post(b.d, x - 9, v - 41, v)
  beam(b.d, x - 12, v - 42, 26)
  lamp(b, x + 6, v - 32)
  jar(b, x - 1, v - 3, sea)
  leaves(b, x - 1, v - 12, 2, true)
}

export const ruins = {
  'east-berries': orchard,
  'east-dye': dyehouse,
  'east-silk': loom,
  'east-carp': carp,
  'east-wish': scribe,
  'east-tree': wishingTree,
  'east-shrine': shrine,
  'east-sluice': sluice,
  'east-lotus': lotusBeds,
}
export { hearth }
