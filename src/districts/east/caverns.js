import { ink, plum, violet, peach, rose, cream } from '../../brush.js'
import {
  base,
  beam,
  brass,
  dusk,
  glint,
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
import { villager } from './life.js'
import { sites } from '../east-sites.js'

const blue = '#5fd4cb',
  lilac = '#d2a8fc',
  reef = '#275671'

function cap({ d, disk }, x, y, r, c) {
  disk(ink, x, y, r + 1, R(r * 0.62) + 1)
  disk(reef, x, y, r, R(r * 0.62))
  for (let i = -r + 2; i < r; i += 3) d(mint, x + i, y, 1, R((r - Math.abs(i)) * 0.45))
  disk(c, x, y - 2, r, R(r * 0.48))
  d(cream, x - R(r / 2), y - R(r * 0.38) - 2, R(r * 0.7))
  for (let i = -1; i <= 1; i++) d(cream, x + i * r * 0.6, y - 3 + (i % 2), 2, 2)
}

function nursery(b, f, x) {
  const { d } = b
  for (let i = -3; i <= 3; i++) {
    const u = x + i * 8,
      r = i % 2 ? 5 : 9,
      h = f.ground(u) - r - 5
    if (f.layer === 'land') {
      d(ink, u - 3, h, 7, r + 10)
      d('#b78ea4', u - 2, h, 4, r + 9)
      d(cream, u - 2, h, 1, r + 9)
      leaves(b, u, h + r + 5, 1)
      if (i % 2) cap(b, u, h, r, lilac)
    } else if (!f.done('east-caps')) {
      cap(b, u, h, r, blue)
      b.d(mint, u + S(f.t + i) * 4, h - 8 - ((f.t * 7 + i * 11 + 40) % 19), 2, 2)
    }
  }
}

function market(b, f, x) {
  const { d, disk, line } = b
  const v = sill(f, x, 29)
  if (f.layer === 'live') {
    villager(b, f, 'rill', x, 5)
    if (f.done('east-recipe')) {
      for (let i = 0; i < 6; i++) d(cream, x + 16 + S(i) * 4, v - 27 + ((i * 11 + f.t * 18) % 12), 2)
      glint(b, x + 14, v - 27, f.t)
    }
    return
  }
  base(b, f, x, v, 29)
  d(dusk, x - 28, v - 54, 57, 53)
  for (const i of [-26, 26]) post(d, x + i, v - 62, v)
  for (let j = 0; j < 2; j++) {
    const h = v - 13 - j * 15
    for (let i = -2; i <= 2; i++) jar(b, x + i * 10, h, [brass, sea, rose, lilac, peach][i + 2])
    beam(d, x - 27, h, 55)
  }
  for (let i = -2; i <= 2; i++) {
    const a = x + i * 10
    line(timber, a, v - 53, a, v - 43)
    d(i % 2 ? rose : peach, a - 2, v - 46, 4, 6)
    d(cream, a - 1, v - 46, 2)
  }
  // The stall is built into the gills of one enormous bracket fungus.
  disk(ink, x, v - 58, 40, 12)
  disk('#79557a', x, v - 58, 38, 10)
  for (let i = -30; i <= 30; i += 6) line(lilac, x + i, v - 57, x + i * 0.7, v - 50)
  disk(ink, x, v - 64, 39, 17)
  disk('#995878', x, v - 64, 37, 16)
  disk('#d47385', x - 4, v - 68, 30, 11)
  for (let j = 0; j < 8; j++)
    disk(j % 2 ? peach : cream, x - 26 + j * 7, v - 66 + R(S(j * 3) * 7), 2 + (j % 3), 2)
  for (const i of [-32, 32]) {
    d(brass, x + i, v - 56, 1, 8)
    lamp(b, x + i, v - 45)
  }
}

function kitchen(b, f, x) {
  const { d, disk, line } = b
  const v = sill(f, x, 20)
  if (f.layer === 'live') {
    const ready = f.done('east-soup')
    for (let i = -3; i <= 3; i++) {
      const h = R(5 + 3 * S(f.t * 8 + i))
      d('#ec6540', x + i * 3, v - 5 - h, 3, h)
      d(peach, x + i * 3, v - 4 - h / 2, 2, h / 2)
    }
    disk(ready ? blue : rose, x, v - 28, 16, 3)
    d(ready ? mint : peach, x - 8 + S(f.t * 3) * 4, v - 29, 9)
    if (ready) {
      steam(b, x, v - 30, f.t)
      for (let i = 0; i < 4; i++) d(cream, x + S(i * 4) * 12, v - 28 - ((f.t * 6 + i * 5) % 8), 2, 2)
    }
    villager(b, f, 'cook', x - 36, 4)
    return
  }
  base(b, f, x, v, 20)
  for (const side of [-1, 1]) {
    line(ink, x + side * 22, v, x + side * 12, v - 52, 4)
    line(rose, x + side * 23, v, x + side * 13, v - 52, 2)
    line(brass, x + side * 13, v - 48, x + side * 17, v - 26)
  }
  beam(d, x - 20, v - 52, 41)
  disk(ink, x, v - 21, 18, 12)
  disk('#494660', x, v - 21, 16, 10)
  d(violet, x - 14, v - 25, 9, 8)
  d(peach, x - 14, v - 25, 1, 6)
  disk(ink, x, v - 28, 20, 6)
  disk(brass, x, v - 28, 18, 4)
}

// Toma's bell pull runs over the basalt house to the lift. Both ends
// share one signal, even when the narrow camera shows only one building.
function signal(b, f, x, y) {
  const on = f.done('east-break')
  if (on) b.disk('#94f7d434', x, y, 12)
  b.disk(ink, x, y, 6)
  b.disk(brass, x, y, 5)
  b.disk(dusk, x, y, 4)
  b.disk(on ? mint : '#c44d55', x, y, 3)
  b.d(on ? cream : peach, x - 1, y - 2, 2, 2)
}

function bellWire(b, f, x, y) {
  const { d, disk } = b
  const chimney = x + 71
  const high = sill(f, chimney, 21) - 136
  const lift = sites.find((s) => s.id === 'east-ore').x
  const end = sill(f, lift, 32) - 111
  post(d, x, y - 5, y + 21)
  post(d, chimney, high - 4, high + 22)
  for (const [a, h, z, k] of [
    [x, y, chimney, high],
    [chimney, high, lift - 28, end],
  ]) {
    for (let u = a; u <= z; u++) {
      const t = (u - a) / (z - a)
      const v = R(h + (k - h) * t + 6 * S(Math.PI * t))
      d(ink, u, v - 1, 1, 3)
      d(brass, u, v)
    }
  }
  disk(ink, chimney, high, 5)
  disk(brass, chimney, high, 3)
  d(cream, chimney - 1, high - 1, 2)
}

function canteen(b, f, x) {
  const { d } = b
  const v = sill(f, x, 26)
  if (f.layer === 'live') {
    signal(b, f, x, v - 89)
    villager(b, f, 'toma', x - 2, 3)
    if (f.done('east-break')) {
      b.disk(blue, x + 15, v - 17, 7, 3)
      steam(b, x + 15, v - 19, f.t)
    }
    return
  }
  bellWire(b, f, x, v - 89)
  base(b, f, x, v, 26)
  d(dusk, x - 25, v - 60, 51, 58)
  for (const i of [-22, 22]) post(d, x + i, v - 59, v)
  windowPane(b, f, x - 10, v - 31)
  windowPane(b, f, x + 10, v - 31)
  tiles(b, x, v - 62, 30, 12, true)
  beam(d, x - 21, v - 13, 43)
  for (let i = 0; i < 3; i++) d(peach, x + 9 + i, v - 17 + i, 13 - i * 2)
  jar(b, x - 13, v - 13, rose)
  lamp(b, x, v - 49)
}

function geode({ disk, d, line }, x, y) {
  disk(ink, x, y, 8, 7)
  disk(violet, x, y, 7, 6)
  d(lilac, x - 4, y - 4, 7)
  line(lilac, x - 3, y - 3, x + 1, y + 1)
  line(lilac, x + 1, y + 1, x - 1, y + 4)
}

function headframe(b, f, x) {
  const { d, line, disk } = b
  const v = sill(f, x, 32)
  if (f.layer === 'live') {
    const active = f.done('east-break'),
      empty = f.done('east-ore')
    // The loaded cage stops at the landing. Once emptied the pair can cycle again.
    const q = active && empty ? R((1 - S(f.t * 0.78)) * 30) : active ? 0 : 51
    for (const side of [-1, 1]) {
      const u = x + side * 13,
        h = v - 33 - (side < 0 ? q : 60 - q)
      d(ink, u - 1, v - 112, 3, h - v + 102)
      d(brass, u, v - 112, 1, h - v + 102)
      for (const i of [-1, 1]) line(brass, u, h - 11, u + i * 9, h)
      d(ink, u - 10, h, 21, 20)
      d(timber, u - 8, h + 1, 17, 16)
      d(rose, u - 7, h + 3, 2, 13)
      for (let i = 0; i < 3; i++) d(brass, u - 9, h + 2 + i * 6, 19)
      if (side < 0 && !empty) {
        geode(b, u, h - 3)
        if (active) glint(b, u, h - 5, f.t, mint)
      }
    }
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 3 + q / 13
      d(peach, x + R(Math.cos(a) * 10) - 1, v - 112 + R(S(a) * 10), 3, 3)
    }
    signal(b, f, x - 28, v - 111)
    return
  }
  base(b, f, x, v, 32)
  for (const i of [-28, 28]) post(d, x + i, v - 120, v)
  for (let j = 0; j < 4; j++) {
    const h = v - j * 28
    for (const i of [-1, 1]) {
      line(ink, x + i * 26, h - 29, x - i * 26, h - 2, 4)
      line(timber, x + i * 26, h - 28, x - i * 26, h - 1, 2)
    }
    beam(d, x - 32, h - 3, 65)
  }
  for (const side of [-1, 1]) {
    const a = x + side * 13
    line(ink, a + side * 13, v - 2, a, v - 12, 3)
    line(brass, a + side * 13, v - 2, a, v - 12)
    beam(d, a - 12, v - 13, 25)
  }
  beam(d, x - 34, v - 122, 69)
  disk(ink, x, v - 112, 16)
  disk(brass, x, v - 112, 14)
  disk(plum, x, v - 112, 12)
  disk(rose, x, v - 112, 5)
  tiles(b, x, v - 128, 35, 13, true)
}

function press(b, f, x) {
  const { d, disk } = b
  const v = sill(f, x, 22)
  if (f.layer === 'live') {
    villager(b, f, 'mina', x + 36, 6)
    if (!f.done('east-ore')) return
    if (!f.done('east-geode')) return geode(b, x, v - 23)
    for (const a of [x - 9, x + 9]) {
      disk(ink, a, v - 23, 7, 9)
      disk(violet, a, v - 23, 6, 8)
      disk(sea, a, v - 23, 5, 7)
      disk(blue, a, v - 23, 4, 5)
      glint(b, a, v - 23, f.t)
    }
    return
  }
  base(b, f, x, v, 22)
  for (const i of [-19, 19]) post(d, x + i, v - 54, v)
  for (const h of [-55, -16]) beam(d, x - 25, v + h, 51)
  d(ink, x - 5, v - 71, 11, 34)
  for (let j = 0; j < 8; j++) d(brass, x - 4, v - 70 + j * 4, 9, 2)
  beam(d, x - 15, v - 69, 31)
  d(timber, x - 12, v - 42, 25, 8)
  d(peach, x - 11, v - 37, 23, 2)
}

function glassworks(b, f, x) {
  const { d, disk } = b
  const v = sill(f, x, 32),
    kiln = x + 15
  if (f.layer === 'live') {
    villager(b, f, 'lumi', x - 11, 4)
    steam(b, kiln, v - 95, f.t, '#9eb4c057')
    for (let j = 0; j < 5; j++) {
      const h = R(7 + 4 * S(f.t * 5 + j))
      d(peach, kiln - 7 + j * 3, v - 9 - h, 3, h)
      d(cream, kiln - 6 + j * 3, v - 9 - h, 1, h)
    }
    if (f.done('east-slide')) {
      d(mint, x - 9, v - 55, 20, 13)
      d(sea, x - 7, v - 53, 16, 9)
      glint(b, x + 2, v - 49, f.t)
    }
    return
  }
  base(b, f, x, v, 32)
  d(dusk, x - 30, v - 63, 61, 60)
  post(d, x - 29, v - 64, v)
  windowPane(b, f, x - 16, v - 24)
  for (let j = 0; j < 3; j++) jar(b, x - 22 + j * 10, v - 7, j % 2 ? lilac : blue)
  tiles(b, x - 5, v - 66, 31, 16, true)
  d(ink, kiln - 9, v - 93, 19, 65)
  d(timber, kiln - 7, v - 92, 15, 60)
  for (let j = 0; j < 8; j++) d(rose, kiln - 7, v - 89 + j * 7, 15, 2)
  beam(d, kiln - 12, v - 95, 25)
  disk(ink, kiln, v - 29, 20, 26)
  disk('#994655', kiln, v - 28, 18, 25)
  d(timber, kiln - 17, v - 25, 35, 21)
  disk(ink, kiln, v - 20, 13, 16)
  disk('#e36743', kiln, v - 20, 11, 14)
  disk('#ff9e502e', kiln, v - 19, 25)
  beam(d, kiln - 18, v - 8, 37)
  lamp(b, x - 25, v - 54, mint)
}

function whale({ d, disk, line }, x, y, t) {
  const fin = R(S(t * 1.9) * 4)
  disk('#3caeb5', x, y, 23, 11)
  disk('#6de2d2', x + 4, y - 2, 20, 10)
  for (let i = 0; i < 20; i++) {
    const h = R(i * 0.5),
      v = y - 3 - R((i * (10 + fin)) / 20)
    d(blue, x - 17 - i, v, 1, 13 - h)
  }
  line(mint, x - 36, y - 10 - fin, x - 46, y - 13 - fin, 4)
  line(mint, x - 36, y - 10 - fin, x - 32, y - 20 - fin, 4)
  d(mint, x - 10, y + 6, 26, 3)
  d(ink, x + 15, y - 2, 3, 3)
  d(cream, x + 16, y - 2)
  line(sea, x + 1, y + 5, x - 7, y + 12 - fin, 4)
  for (let i = 0; i < 4; i++) d(mint, x + 18 + i * 4, y - 11 - ((t * 10 + i * 5) % 18), 2, 2)
}

function lantern(b, f, x) {
  const { d, disk, line } = b
  const v = sill(f, x, 22)
  if (f.layer === 'live') {
    if (!f.done('east-focus')) return
    for (let i = -2; i <= 2; i++) {
      const a = x + i * 22
      glint(b, a, v - 146 + R(S(a) * 19), f.t, blue)
    }
    whale(b, x + 14 + R(S(f.t * 0.6) * 16), v - 125 + R(S(f.t) * 5), f.t)
    lamp(b, x, v - 56, mint)
    return
  }
  base(b, f, x, v, 22)
  for (const side of [-1, 1]) {
    line(ink, x + side * 2, v - 40, x + side * 19, v - 4, 5)
    line(brass, x + side * 3, v - 40, x + side * 20, v - 4, 2)
  }
  post(d, x, v - 38, v)
  disk(ink, x, v - 44, 16)
  disk('#996455', x, v - 44, 14)
  disk(brass, x, v - 44, 12)
  disk(reef, x, v - 44, 9)
  disk(sea, x - 2, v - 46, 5)
  d(mint, x - 5, v - 49, 5, 2)
  beam(d, x - 10, v - 60, 21)
}

export const caverns = {
  'east-caps': nursery,
  'east-recipe': market,
  'east-soup': kitchen,
  'east-break': canteen,
  'east-ore': headframe,
  'east-geode': press,
  'east-slide': glassworks,
  'east-focus': lantern,
}
