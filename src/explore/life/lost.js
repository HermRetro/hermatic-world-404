import { stamp } from './journal.js'
import { stag } from '../../art/stag.js'
import { hull } from '../../lands/kit/behind/marks.js'
import { woodcut } from '../scenery/woodcut.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { bell } from '../adventure/fair.js'
import { jewel } from '../adventure/pocket.js'
import { bookcase, lamp, note, wheel, bag } from './craft.js'

const { sin, cos, abs, round, max, min, PI } = Math
const teal = '#81eaca',
  gold = '#ffcf76',
  black = '#0c0f24'
const hues = {
  bread: '#605367',
  inn: '#295064',
  garden: '#21615f',
  books: '#6a3d56',
  lens: '#215175',
  clock: '#84454b',
  paint: '#295583',
  maps: '#694366',
  post: '#584673',
  bath: '#227074',
}

export function looseBoards(b, p, c, g, t) {
  const h = p.cave
  if (!h) return
  const { d, ctx } = b
  const x = p.hatch - p.x
  if (g.finds.has(h.open)) {
    d(black, x - 33, 0, 67, 34)
    for (let i = -30; i <= 30; i += 6) d(c.wood, x + i, 1, 3, 10)
    for (const k of [-1, 1]) d(c.light, x + 32 * k, 0, 4, 4)
    return
  }
  // There is no prompt over a sealed floor. A breeze lifts the dust
  // and shows the exact width of the loose planks.
  for (let i = -30; i <= 30; i += 10) {
    d(c.shade, x + i, 0, 9, 6)
    d(i === 0 ? c.light : c.grain, x + i, 2, 8)
    const v = (t * 0.6 + i * 0.07 + 4) % 1
    d('#ffe9a29c', x + i + sin(t + i) * 4, -3 - v * 29, 1, 2)
  }
  const z = x + 16
  const chime = ['bell', 'ticking', 'choir'].includes(h.clue)
  if (chime || h.clue === 'prism' || h.clue === 'light') {
    d(c.ink, z - 2, -32, 5, 32)
    if (chime) bell(b, z, -25, 1.04)
    else jewel(b, z, -21, 9)
  } else if (h.clue === 'moon' || h.clue === 'graphite') {
    b.disk(c.light, z, -31, 8)
    b.disk(c.dark, z + 3, -34, 7)
  } else if (h.clue === 'mail') note(b, c, z, -19)
  else if (h.clue === 'seed') b.disk(c.sage, z, -8, 4)
  halo(ctx, x, 6, 22, h.clue === 'prism' ? teal : gold)
}

function relief(h, c) {
  const { left, right, bed, home } = h
  const top = round(Math.min(...h.houses.map((p) => p.y)))
  const height = Math.ceil(bed.bottom - top) + 203
  const cut = woodcut(right - left + 36, height, 1779, -left + 18, -top)
  const b = cut.b
  const { d, line, rnd } = b
  const hue = hues[home.trade]
  for (let i = 0; i < height; i++) {
    const v = 1 - Math.min(1, Math.abs(i - 235) / 270)
    d(blend(black, hue, 0.75 * v), left - 18, i + top, right - left + 36)
  }
  const low = (x) => round(bed.surface(x))
  const roots = home.trade === 'garden' || home.trade === 'inn'
  const city = ['maps', 'bread', 'clock'].includes(home.trade)
  for (let j = 0; j < 2; j++) {
    const size = j ? 143 : 72
    const col = blend(black, hue, j ? 0.2 : 0.41)
    for (let u = left - 15; u < right; u += size) {
      const y = top + 121 + round(65 * rnd())
      if (city) {
        for (let i = 0; i < size; i++) {
          const v = round(y - 0.78 * Math.sqrt(i * (size - i)))
          d(col, u + i, v - 20, 1, 20)
        }
        d(col, u - 9, y - 15, 19, 390)
        d(col, u - 14, y - 12, 29, 11)
      } else {
        let x = u
        for (let v = top; v < top + 510; v += 9) {
          const z = u + sin(v * 0.017 + u) * 38 + cos(u + v * 0.043) * 7
          line(col, x, v, z, v + 9, 12 + j * 9)
          x = z
        }
      }
      if (home.trade === 'books') bookcase(b, { ...c, red: c.shade, rope: c.shade }, u, y + 171, 59, 149)
    }
  }
  for (let i = 0; i < 24; i++) {
    const x = round(left + rnd() * (right - left))
    const y = top + 60 + rnd() * 70
    const end = low(x)
    hull(b, '#abdcff0a', [
      [x, y],
      [x + 8, y],
      [x - 27, end],
      [x - 111, end],
    ])
  }
  for (let x = left - 18; x <= right + 17; x++) {
    const u = min(1, max(0, (x - h.x) / (h.length * h.dir)))
    const roof = h.roof(u)
    const gap = Math.min(...h.houses.map((p) => abs(x - p.hatch)))
    const depth = round(12 + sin(x / 51) * 7 + sin(x / 23) * 6 + rnd() * 6)
    const ceiling = round(roof) + depth
    d(black, x, top, 1, ceiling - top)
    d('#21233e', x, ceiling - 6, 1, 5)
    if (gap < 34) d('#29324b', x, round(roof), 1, depth + 2)
    if (rnd() > 0.8 && gap > 45) d(c.ink, x, ceiling - 3, 1, round(30 * rnd()))
  }
  const fore = woodcut(right - left + 36, height, 213, -left + 18, -top)
  {
    const { d, line, disk, rnd } = fore.b
    for (let x = left - 18; x <= right + 17; x++) {
      const y = low(x)
      d(black, x, y, 1, height + top - y)
      d(blend(hue, black, 0.55), x, y, 1, round(16 + 8 * sin(x / 37) + rnd() * 6))
      d(c.grain, x, y, 1, 5)
      d(c.rim, x, y, 1, 2)
      if (roots && rnd() > 0.76) {
        const v = y - rnd() * 22
        line(c.pine, x, y - 2, x + 4, v, 2)
        disk(c.sage, x + 4, v, 2)
      }
    }
    for (const w of h.ledges) {
      const y = round(w.top),
        x = w.left,
        z = w.right
      if (h.islands.includes(w)) {
        if (home.trade === 'books' || home.trade === 'paint') {
          d(black, x - 3, y, z - x + 6, 19)
          d(c.red, x, y + 1, z - x, 15)
          d(c.cloth, x + 4, y + 4, z - x - 7, 9)
          d(c.rope, x + 4, y + 9, z - x - 12, 1)
          continue
        }
        if (home.trade === 'clock') {
          for (const i of [x + 9, z - 9]) {
            d(c.ink, i - 1, top, 3, y - top)
            d(c.grain, i, top, 1, y - top)
          }
          d(c.shade, x, y, z - x, 9)
          for (let i = x; i < z - 5; i += 9) d(c.wood, i, y + 7, 4, 6)
          continue
        }
        if (home.trade === 'bath' || home.trade === 'lens') {
          const mid = (x + z) / 2
          for (let i = x; i <= z; i++) {
            const f = 1 - abs(i - mid) / (mid - x)
            const depth = 13 + f * (home.trade === 'bath' ? 23 : 60) + 7 * sin(i * 0.4)
            d(black, i, y, 1, depth + 2)
            d(i < mid ? c.iron : c.pine, i, y + 1, 1, depth - 1)
            d(c.steel, i, y + 2, 1, 3 + 3 * f)
          }
          continue
        }
      }
      const thick = roots ? 12 : 8
      if (roots) {
        // The branch grows out of a trunk behind its own end.
        let u = x + 8
        for (let v = y; v < low(u); v += 6) {
          const next = x + sin(v / 38 - y) * 11 + 9
          line(black, u - 6, v, next - 6, v + 6, 15)
          line(c.pine, u - 2, v, next - 2, v + 6, 4)
          u = next
        }
      } else {
        for (const u of [x + 8, z - 8]) {
          d(c.ink, u - 3, y, 7, low(u) - y)
          d(c.shade, u - 1, y, 2, low(u) - y)
        }
      }
      line(c.ink, x + 8, y + 28, z - 10, y + 3, 5)
      line(roots ? c.pine : c.wood, x + 9, y + 28, z - 9, y + 4, 2)
      d(c.ink, x - 1, y, z - x + 3, thick + 1)
      d(roots ? c.pine : c.shade, x, y + 2, z - x, thick - 4)
      d(c.rim, x, y, z - x + 1, 2)
      for (let i = x + 3; i < z - 1; i += 11) d(roots ? c.sage : c.grain, i, y + 2, 5, 1)
    }
    for (const x of [left - 18, right])
      for (let i = 0; i < height; i++) d(black, x - 3 + sin(i * 0.11) * 3, top + i, 21)
  }
  return { image: cut.finish(), fore: fore.finish(), top, left: left - 18 }
}

function salamander(b, c, x, y, t) {
  const { disk, line, d } = b
  const tail = (i) => y + sin(t * 1.72 + i * 0.35) * (i + 3) * 0.44
  // Carry the outline through the tapered end as the tail turns.
  for (let i = 44; i > 33; i--) {
    line('#402243', x + 6 * i - 2, tail(i) - 2, x + 6 * (i - 1) - 2, tail(i - 1) - 2, 5)
  }
  for (let i = 44; i >= 0; i--) {
    const u = x + i * 6,
      v = tail(i),
      r = (45 - i) * 0.44
    if (i === 7 || i === 20) {
      for (const q of [-1, 1]) {
        const z = u + 22 * sin(i + t + q)
        line('#673d62', u, v, z, v + q * 29, 6)
        for (let j = -1; j < 2; j++) line(c.red, z, v + q * 29, z - 9 + j * 7, v + q * 38, 2)
      }
    }
    disk('#402243', u, v, r + 3)
  }
  for (let i = 44; i >= 0; i--) {
    const u = x + i * 6,
      v = tail(i),
      r = (45 - i) * 0.44
    disk('#a7485e', u, v - 1, r + 1)
    disk('#c25762', u, v - r * 0.44, r * 0.94, r * 0.51)
    if (!(i % 3)) disk(c.grain, u, v - r / 2, 3)
  }
  for (let i = -2; i <= 2; i++) {
    line(c.red, x, y, x + 15 + abs(i) * 5, y + i * 20, 4)
    disk('#ff9078', x + 16 + abs(i) * 5, y + i * 20, 5)
  }
  disk(black, x - 14, y - 2, 34, 24)
  disk('#b5536b', x - 14, y - 3, 32, 21)
  disk('#d77175', x - 19, y - 10, 22, 10)
  for (let i = 0; i < 3; i++) d(c.grain, x - 9 + i * 5, y - 6 + (i % 2) * 3, 3, 2)
  const lid = Math.min(1, 18 * abs(sin(t * 0.81)))
  disk(black, x - 22, y - 14, 9, 8)
  if (lid > 0.12) {
    disk(c.rope, x - 22, y - 14, 7, 6 * lid)
    disk(black, x - 25, y - 14, 3, 4 * lid)
    d('#fff2c2', x - 26, y - 14 - 2 * lid, 2, 2)
  } else d('#d77175', x - 31, y - 14, 19, 7)
  d(black, x - 43, y - 3, 3, 2)
  d('#ffc095', x - 38, y + 7, 12)
  d(black, x - 42, y + 5, 31)
}

function landmark(b, h, c, t, found) {
  const { disk, line, d, ctx } = b
  const { at, bed, home } = h
  const kind = home.trade
  const focal = { clock: 0.31, maps: 0.44, inn: 0.58, bath: 0.56, lens: 0.64 }
  const x = at(focal[kind] ?? 0.57),
    y = bed.surface(x) - 65
  if (kind === 'bath') salamander(b, c, x - 142 + 97 * sin(t * 0.28), home.y + 213 + sin(t) * 21, t)
  if (kind === 'inn') {
    const u = x + sin(t * 0.23) * 68
    ctx.save()
    ctx.translate(round(u), round(bed.surface(u)))
    ctx.scale(3, 3)
    stag(b, 0, 0, t, found ? 0 : 99, 18, true, (v) => (bed.surface(u + v * 3) - bed.surface(u)) / 3)
    ctx.restore()
  }
  if (kind === 'maps' || kind === 'clock') {
    const v = round(home.y + 143)
    wheel(b, c, x, v, 97, t * 0.09)
    for (let i = 0; i < 12; i++) {
      const a = (PI * i) / 6
      disk(found ? gold : c.steel, x + 82 * cos(a), v + 82 * sin(a), 3)
    }
    if (kind === 'clock') {
      for (const a of [t * 0.31, t * 0.07 + 2]) line(c.grain, x, v, x + 62 * sin(a), v - 62 * cos(a), 3)
    }
    if (kind === 'maps')
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4
        hull(b, i % 2 ? c.red : c.pine, [
          [x, v],
          [x + 27 * cos(a), v + 27 * sin(a)],
          [x + 74 * cos(a + 0.4), v + 74 * sin(a + 0.4)],
        ])
      }
  }
  if (kind === 'bread') {
    for (let i = 0; i < 3; i++) {
      const u = h.left + ((t * 55 + 380 - i * 74) % (h.right - h.left + 200))
      if (u > h.right - 42 || u < h.left + 40) continue
      const v = round(bed.surface(u)) - 15
      b.d(c.shade, u - 27, v - 7, 54, 12)
      for (const k of [-16, 16]) wheel(b, c, u + k, v + 7, 7, t * 4)
      bag(b, c, u, v - 5, 14)
      bag(b, c, u + 16, v - 5, 8)
    }
  }
  if (kind === 'lens' || kind === 'post') {
    for (let i = 0; i < 11; i++) {
      const u = x + sin(t * 0.26 + i * 1.21) * 380,
        v = y - 128 + 69 * cos(t * 0.44 + i * 1.35)
      if (kind === 'post') {
        note(b, c, u, v)
        for (const q of [-1, 1]) line(c.cloth, u + q * 8, v, u + q * 18, v - 10 * sin(i + t * 5), 3)
      } else {
        for (let j = -3; j <= 3; j++)
          line('#9cf1fc5a', u + 3 * j, v, u + 4 * j + 7 * sin(j + t * 2), v + 29 + 8 * sin(t + j))
        disk('#62bcc9', u, v, 18, 10 + 2 * sin(t * 3))
        disk('#b6f6e7', u, v - 4, 11, 5)
        halo(ctx, u, v, 48, '#3ee9cf')
      }
    }
  }
  if (kind === 'garden')
    for (let j = 0; j < 11; j++) {
      const u = at(0.12 + j * 0.079)
      const v = bed.surface(u)
      const h = 68 + round(49 * sin(j * 13.22))
      line('#685b74', u, v, u - 6, v - h, 8)
      disk(c.red, u - 7, v - h, 32, 12)
      disk(found ? gold : teal, u - 7, v - h + 7, 29, 6)
      for (let k = 0; k < 6; k++)
        d(teal, u + sin(k * 3 + t) * 23, v - h - ((k * 17 + 12 * t) % 67), 2, 2)
    }
  if (kind === 'books' || kind === 'paint')
    for (let i = 0; i < 21; i++) {
      const u = x + sin(t * 0.24 + i) * 479,
        v = y - 134 + 93 * cos(t * 0.6 + i * 2)
      const z = 13 * cos(t * 3 + i)
      for (const q of [-1, 1]) {
        hull(b, q < 0 ? c.cloth : c.ice, [
          [u, v - 5],
          [u + q * 17, v - z - 3],
          [u + q * 13, v - z + 9],
          [u, v + 9],
        ])
        line(c.dark, u + q * 2, v, u + q * 11, v - z * 0.75)
      }
    }
}

let wall
export function passageBelow(b, p, g, c, t, ox, oy, W, H) {
  const h = p.cave
  if (!h || !g.finds.has(h.open) || oy + H < Math.min(...h.houses.map((h) => h.y))) return
  const { ctx, d } = b
  if (wall?.cave !== h || wall.night !== g.night) wall = { ...relief(h, c), night: g.night, cave: h }
  ctx.save()

  ctx.drawImage(wall.image, wall.left, wall.top)
  const lit = g.finds.has(h.mark)
  const w = h.altar
  const x = (w.left + w.right) / 2,
    y = w.top
  landmark(b, h, c, t, lit)
  ctx.drawImage(wall.fore, wall.left, wall.top)
  // Re-ink the walkable edges in front of the submerged scene.
  for (const r of h.ledges) d(c.rim, r.left, r.top, r.right - r.left + 1, 2)
  for (const a of h.houses) {
    if (a.hatch < ox - 124 || a.hatch > ox + W + 124) continue
    d(c.rim, a.hatch - 93, a.y, 187, 2)
    d(c.wood, a.hatch - 33, a.y, 67, 6)
    for (let j = -30; j <= 30; j += 6) d(black, a.hatch + j, a.y, 3, 8)
    lamp(b, c, a.hatch + 46, a.y + 15)
  }
  for (let i = 0; i < 32; i++) {
    const u = x + sin(i * 14.23 + t * 0.1) * (lit ? 240 : 71)
    const v = y - (lit ? 55 : 36) + cos(t * 1.1 + i * 2) * (lit ? 78 : 34)
    d(lit ? gold : '#99efdfab', u, v, 2, 2)
  }
  if (!lit) {
    stamp(b, h.home.trade, x, y - 22)
    halo(ctx, x, y - 13, 49, gold)
  }
  ctx.restore()
}
