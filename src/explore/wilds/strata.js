import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { gear } from './vaults.js'

const { sin, cos, round, abs, min } = Math

// The far wall continues past the walkable limits of the vault. Bands
// of compressed stone bend around the old workings at the ends.
export function strata(b, c, cut, ox, oy, W, H) {
  for (const side of [-1, 1]) {
    const edge = side === 1 ? cut.right : cut.left
    const width = side === 1 ? ox + W - edge : edge - ox
    if (width <= 0) continue
    const y0 = Math.floor(oy / 87) * 87
    for (let i = 0; i < width; i += 2) {
      const x = side === 1 ? edge + i : edge - i - 2
      const drift = 22 * sin(x * 0.017) + 6 * sin(x * 0.059) + 2 * sin(x * 0.313)
      for (let y = y0 - 87; y < oy + H + 52; y += 87) {
        const start = y + drift + 13 * sin(x * 0.028 + y)
        const depth = 19 + 11 * sin(y - x * 0.04)
        b.d(c.deep + '98', x, start, 2, depth)
        if (depth > 22) b.d(c.stone + '5a', x, start + depth - 4, 2, 2)
      }
    }
  }
}

function vein(b, c, id, t) {
  const { d, disk, line } = b
  if (id === 'lung' || id === 'flour') {
    const mill = id === 'flour'
    for (const x of [-22, 22]) d(c.stone, x, -55, 4, 110)
    gear(b, c, -9, -8, 31, t * (mill ? 0.27 : 0.43), 18)
    if (!mill) gear(b, c, 29, 22, 16, -t * 0.86, 9)
    else
      for (let i = 0; i < 10; i++) d(c.face, 25 + 8 * cos(i * 2), -34 + ((i * 23 + t * 44) % 74), 2, 3)
    return
  }
  if (id === 'whale' || id === 'tide') {
    if (id === 'whale') {
      // Curving vertebrae in the rock above the skeleton.
      for (let i = -2; i <= 2; i++) {
        const x = 16 * i,
          y = -17 + 4 * i
        line(c.stone, x - 8, y - 4, x + 9, y, 7)
        disk(c.face, x, y, 6, 4)
        for (let j = 0; j < 33; j++) {
          const u = x + round(7 * sin(j * 0.09))
          d(c.stone, u, y + 3 + j, 5)
          d(c.face, u + 3, y + 3 + j)
        }
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const y = -18 + i * 17 + sin(t + i) * 3
        const x = 33 * sin(t * 0.48 + i * 0.6)
        const dir = cos(t * 0.48 + i * 0.6) > 0 ? 1 : -1
        disk(c.face, x, y, 8, 4)
        hull(b, c.stone, [
          [x - dir * 5, y],
          [x - dir * 13, y - 4],
          [x - dir * 13, y + 4],
        ])
        d(c.glow, x + 4 * dir, y - 1)
      }
    }
    for (let i = 0; i < 6; i++) {
      const y = 40 - ((t * 14 + 27 * i) % 80)
      disk(c.face, 29 + 5 * sin(t + i), y, 2)
      disk(c.deep, 29 + 5 * sin(t + i), y, 1)
    }
    return
  }
  if (id === 'nursery' || id === 'orchard' || id === 'rookery') {
    for (let i = -2; i <= 2; i++) {
      const y = 8 + 19 * sin(i * 6.8 + 3),
        x = i * 19 + 3 * sin(t + i)
      line(c.stone, i * 15, -54, x, y, 3)
      if (id === 'rookery') {
        line(c.face, x, y - 16, x - 9, y - 2, 2)
        line(c.face, x, y - 10, x + 8, y, 2)
        if (i === 0) {
          disk(c.face, 0, 6, 19, 8)
          disk(c.deep, 0, 2, 16, 6)
          disk(c.glow, -4, -1, 4, 6)
          disk(c.glow, 5, 0, 4, 6)
        }
      } else {
        const radius = id === 'orchard' ? 9 : 5
        disk(c.stone, x, y, radius + 2, 11)
        disk(c.face, x, y, radius, 9)
        disk(c.glow, x - 1, y - 2, radius * 0.5, 5)
        if (i === 0) halo(b.ctx, x, y, 25, c.glow)
      }
    }
    return
  }
  if (id === 'margin' || id === 'weft') {
    if (id === 'weft') {
      for (let i = -4; i <= 4; i++) {
        const x = 9 * i
        d(c.stone, x, -49, 2, 98)
        for (let j = -2; j <= 2; j++) {
          const y = j * 11 + 6 * sin(t + 0.3 * i)
          d((j + i) % 2 === 0 ? c.face : c.stone, x, y, 10, 4)
        }
      }
    } else {
      for (let i = -1; i <= 1; i++) {
        const x = i * 27,
          y = sin(t + i) * 7 + i * 12
        hull(b, c.stone, [
          [x - 15, y - 8],
          [x + 23, y],
          [x - 8, y + 9],
        ])
        hull(b, c.face, [
          [x - 12, y - 4],
          [x + 23, y],
          [x - 16, y + 4],
        ])
        line(c.glow, x - 15, y + 4, x + 3, y + 2)
      }
    }
    return
  }
  if (id === 'hush' || id === 'zero') {
    for (let j = -1; j <= 1; j++) {
      for (let i = -3; i <= 3; i++) {
        if (id === 'zero' && abs(i) === 1) continue
        const x = i * 15,
          y = j * 21
        d(c.stone, x - 6, y - 7, 12, 15)
        d(c.ink, x - 4, y - 5, 8, 11)
        if (sin(t * 0.42 + i * 7 + j * 13) > 0.7) d(c.glow, x - 4, y - 4, 8, 8)
      }
    }
    return
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * 13
    const tip = 10 + 21 * sin(i * 13 + 1)
    hull(b, c.stone, [
      [x - 8, -55],
      [x + 8, -55],
      [x, tip],
    ])
    hull(b, c.face, [
      [x - 7, -55],
      [x, -55],
      [x, tip],
    ])
    if (id === 'choir') disk(c.glow, x, tip + 4, 1 + sin(t * 2 + i))
    else if (i % 2 === 0) d(c.glow, x, tip + ((t * 24 + i * 60 + 120) % 30), 1, 3)
  }
}

// A glimpse into the formation at the midpoint of the descent. The
// irregular lip and muted values keep it distinct from a side landing.
export function exposure(b, c, cut, p, t, oy, H) {
  const i = cut.mouths.indexOf(p)
  const side = i === 0 ? -1 : 1
  const phase = p.x * 0.041
  const x = p.x + side * (130 + round(19 * sin(phase)))
  const y = round((cut.bed.surface(p.x) + p.y) * 0.5) - 28
  if (y < oy - 62 || y > oy + H + 62) return
  const { ctx, d } = b
  ctx.save()
  ctx.translate(x, y)
  const precision = ['hush', 'weft', 'zero', 'lung'].includes(cut.id)
  const wide = ['margin', 'whale', 'tide'].includes(cut.id)
  const width = wide ? 76 : precision ? 48 : 57
  ctx.beginPath()
  for (let u = -width; u <= width; u++) {
    const f = abs(u / width)
    const r = precision ? min(1, (1 - f) * 4) : Math.sqrt(1 - f * f)
    const skew = sin(phase) * u * 0.21
    const top = round(r * ((wide ? 28 : 46) + 5 * sin(u * 0.12 + phase) + 2 * cos(u * 0.7)) + skew)
    const low = round(r * ((wide ? 29 : 38) + 6 * sin(u * 0.17 - phase) + 3 * cos(u * 0.48)) - skew)
    d(c.deep, u, -top - 2, 1, low + top + 6)
    if (sin(u * 0.07 + phase) > 0) d(c.stone, u, low, 1, 3)
    ctx.rect(u, -top, 1, low + top)
  }
  ctx.clip()
  vein(b, c, cut.id, t)
  d(c.ink + '47', -64, -56, 128, 110)
  ctx.restore()
}
