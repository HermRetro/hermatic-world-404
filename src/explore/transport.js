import { brush } from '../art/brush.js'
import { halo } from './scenery/light.js'
import { balloon } from '../lands/harbour/look/silk.js'
import { hull } from '../lands/kit/behind/marks.js'
import { palette, blend } from './scenery/palettes.js'
import { elevation, span } from './course.js'
import { upward } from './walk.js'

const ink = '#101327'
const { round, sin } = Math

function berth(b, s, p, t) {
  const { d, line, disk } = b
  const { mid, near, light, rim } = p
  if (s.kind === 'ferry') {
    const x = -s.exit * 43
    d(ink, x - 3, -13, 7, 33)
    d(rim, x - 3, -13, 7, 2)
    d(mid, x - 2, -11, 3, 27)
    d(near, x - 4, -7, 9, 5)
    d(rim, x - 4, -5, 9)
    for (let i = 0; i < 7; i++) d(light + '61', x - 4 + sin(t + i) * 4, 18 + 3 * i, 9)
    return
  }
  if (s.kind === 'lift') {
    const bottom = upward(s)
    for (const side of [-1, 1]) {
      const x = side * 35
      d(ink, x - 3, -78, 7, 86)
      d(mid, x - 2, -78, 3, 83)
      d(rim, x, -77, 1, 76)
      d(ink, x - 6, -8, 13, 13)
      d(mid, x - 5, -8, 11, 3)
      d(light, x - 2, -5, 5, 2)
      if (bottom) {
        d(ink, x - 5, -79, 11, 9)
        d(rim, x - 4, -78, 9, 2)
      } else {
        line(ink, x, -58, x - side * 13, -72, 4)
        disk(ink, x - side * 12, -75, 8)
        disk(mid, x - side * 12, -75, 5)
        disk(light, x - side * 12, -75, 2)
      }
    }
    if (!bottom) {
      d(ink, -41, -85, 83, 7)
      d(rim, -41, -85, 83, 2)
      d(mid, -40, -83, 81, 3)
    }
  }
  if (s.kind === 'train' || s.kind === 'cart') {
    // Keep the illuminated sill inside the platform edge. Beyond the
    // last rivet the narrow track belongs to the vehicle alone.
    d(ink, -44, 10, 89, 11)
    d(blend(mid, rim, 0.39), -44, 10, 89, 2)
    for (let j = -2; j <= 2; j++) d(mid, j * 17 - 5, 14, 11, 6)
    for (const x of [-42, 41]) {
      d(ink, x - 3, 0, 6, 18)
      d(mid, x - 2, 2, 4, 10)
    }
  }
  for (const x of [-43, 40]) {
    d(ink, x, 0, 5, 7)
    d(light, x, 0, 5, 2)
  }
}

export function suspension(b, y, p, length) {
  for (const x of [-24, 23]) {
    b.d(ink, x, y - 77 - length, 2, length + 2)
    b.d(p.mid, x, y - 77 - length, 1, length + 2)
  }
}

// The vehicle owns the exact same deck during boarding, travel and arrival.
// Never draw a second empty vehicle behind a departing one.
export function vehicle(b, kind, p, t, at = 0) {
  const { d, disk, line, ctx } = b
  const { mid, near, rim, light } = p
  const trim = blend(mid, rim, 0.47)
  // The suspension keeps the deck level. Each axle follows the actual
  // height of the rail, even when only one has entered the incline.
  function wheel(x) {
    const y = 5 + elevation(at) - elevation(at + x)
    d(ink, x - 3, 0, 7, Math.max(1, y))
    disk(ink, x, y, 6)
    disk(trim, x, y, 4)
    const a = at / 5
    line(mid, x + Math.cos(a) * 4, y + sin(a) * 4, x - Math.cos(a) * 4, y - sin(a) * 4, 2)
    disk(rim, x, y, 1)
  }
  if (kind === 'balloon') {
    const x = round(sin(t * 0.8) * 2)
    for (const dir of [-1, 1]) {
      line(ink, dir * 24, 0, dir * 34 + x, -113, 2)
      line(trim, dir * 23, 0, dir * 33 + x, -113)
    }
    balloon(b, x, -65, 41, 44, 2)
    for (const side of [-1, 1]) {
      line(ink, x + side * 32, -111, x + side * 33, -102, 2)
      d(rim, x + side * 33 - 1, -103, 3, 3)
    }
    // A slow burn opens the throat of the envelope. The basket stays
    // level, even as the upper rigging catches the wind.
    const burn = Math.max(0, sin(t * 1.64 - 0.28)) ** 3
    const h = round(4 + 8 * burn + sin(t * 12) * burn)
    halo(ctx, x, -60, 14 + round(14 * burn), light)
    disk(rim, x, -58 - h * 0.5, 4, h * 0.55)
    d(light, x - 1, -58 - h, 3, h)
    d(ink, x - 6, -58, 12, 3)
    for (const u of [-18, 18]) line(ink, u, -3, u * 0.4 + x, -64)
    d(near, -26, -7, 53, 8)
    for (let j = -24; j < 25; j += 6) d(trim, j, -7, 3, 7)
  } else if (kind === 'cart') {
    const timber = blend('#a2603e', rim, 0.28)
    hull(b, ink, [
      [-32, -19],
      [32, -19],
      [23, 3],
      [-23, 3],
    ])
    hull(b, mid, [
      [-28, -16],
      [28, -16],
      [22, 0],
      [-22, 0],
    ])
    for (let i = 0; i < 3; i++) {
      d(timber, -27 + i * 2, -15 + i * 5, 55 - i * 4, 3)
      d(near, -27 + i * 2, -12 + i * 5, 55 - i * 4)
    }
    for (const sign of [-1, 1]) {
      const x = sign * 18
      d(ink, x - 3, -17, 6, 19)
      d(trim, x - 2, -16, 3, 16)
      for (const y of [-13, -4]) d(light, x - 1, y, 2)
      wheel(x)
      d(ink, sign * 31 - 3, -16, 7, 10)
      d(rim, sign * 31 - 2, -15, 5, 6)
      d(light, sign * 31 - 1, -14, 3, 4)
      halo(ctx, sign * 31, -12, 15, light)
    }
    d(ink, -33, -20, 67, 4)
    d(rim, -32, -20, 65)
    d(trim, -31, -19, 63, 2)
  } else if (kind === 'train') {
    // Outline the eaves before the posts so the sky behind the train
    // cannot split its roof from its frame when the two colours match.
    d(ink, -36, -58, 72, 7)
    d(trim, -34, -57, 68, 4)
    d(rim, -32, -58, 64)
    for (let v = 0; v < 4; v++) {
      d(ink, -34 - v, -51 + v * 2, 69 + v * 2, 2)
      d(near, -32 - v, -51 + v * 2, 65 + v * 2, 2)
    }
    d(ink, -37, -44, 75, 2)
    for (const x of [-25, 25]) {
      wheel(x)
      d(ink, x - 3, -53, 6, 55)
      d(trim, x, -53, 2, 53)
    }

    d(near, -33, -12, 66, 11)
    d(trim, -33, -12, 66, 2)
    d(rim, -31, -6, 62, 1)
    for (const x of [-33, 32]) {
      d(ink, x - 2, -14, 5, 14)
      d(light, x - 1, -11, 3, 5)
      halo(ctx, x, -9, 10, light)
    }
  } else if (kind === 'ferry') {
    // A broken reflection ties the hull and the lantern to the water
    // even when the boat is moored. Every row follows the same swell.
    for (let j = 0; j < 19; j++) {
      const drift = round(sin(t * 1.6 + j * 1.83) * (1 + j * 0.29))
      const v = 17 + 2 * j
      if (j < 11) d(ink + (j < 4 ? 'a1' : '55'), -26 + drift, v, 51 + j, j % 3 ? 2 : 1)
      if (j > 6 && j % 3) d(near + 'ab', -22 + drift, v, 3 + (j % 4))
      if (sin(t * 1.7 + j) > -0.51) d(light + (j < 12 ? '89' : '54'), 24 + drift, v, 4 + (j % 5))
    }
    hull(b, ink, [
      [-43, -7],
      [43, -7],
      [29, 17],
      [-24, 17],
    ])
    hull(b, mid, [
      [-39, -5],
      [40, -5],
      [28, 14],
      [-22, 14],
    ])
    d(trim, -29, 7, 60, 2)
    d(near, -25, 12, 52, 2)
    d(ink, -24, -63, 3, 63)
    const swell = sin(t * 1.65)
    line(ink, -24, -59, 25, -42, 2)
    // The awning bows between two fixed grommets. The pennant is free
    // at the trailing edge, the light swings on its own short bail.
    for (let i = 0; i < 47; i++) {
      const u = i / 46
      const slack = sin(Math.PI * u) * (1.8 + swell + 0.7 * sin(t * 3 - u * 6))
      const v = -56 + round(u * 16)
      d(trim, i - 21, v, 1, Math.max(1, -41 - v + slack))
      if (i % 9 < 2) d(mid, i - 21, v + 1, 1, Math.max(1, -43 - v + slack))
    }
    for (let j = 0; j < 19; j++) {
      const v = round((j / 18) * (1 + 2 * sin(t * 3.9 - j * 0.31)))
      d(j < 4 ? light : rim, j - 23, -63 + v, 1, j < 13 ? 4 : 3)
    }
    d(ink, 24, -43, 2, 43)
    line(ink, 24, -32, 32, -32, 2)
    const lamp = 30 + round(1.8 * sin(t * 1.65 - 0.9))
    line(ink, 31, -32, lamp, -23)
    d(ink, lamp - 4, -24, 9, 11)
    d(rim, lamp - 3, -23, 7, 8)
    d(light, lamp - 2, -22, 5, 5)
    halo(ctx, lamp, -19, 13, light)
    for (let i = -2; i < 3; i++) d(light + 'a0', i * 14 + sin(i + t) * 4, 17 + (i % 3), 10)
  } else {
    for (const x of [-24, 23]) {
      const height = 77
      d(ink, x, -height, 2, height)
      d(trim, x, -height + 1, 1, height - 1)
      d(mid, x - 1, -9, 4, 10)
    }
    d(ink, -27, -54, 55, 5)
    d(trim, -25, -54, 51, 2)
    d(rim, -4, -48, 8, 6)
    d(light, -3, -47, 6, 4)
    halo(ctx, 0, -45, 16, light)
    for (const x of [-22, 22]) line(mid, x, -53, 0, -68, 2)
  }
  const half = kind === 'ferry' ? 37 : kind === 'train' ? 34 : kind === 'cart' ? 24 : 28
  d(ink, -half, 0, half * 2 + 1, 6)
  d(rim, -half, 0, half * 2 + 1, 2)
  d(trim, -half + 1, 2, half * 2 - 1, 2)
  for (const x of [-half + 3, half - 4]) d(light, x, 0, 3, 2)
  if (at === 0 || at === span) halo(ctx, half - 3, 0, 9, light)
}

export function platforms(ctx, path, ox, oy, W, t, night, aboard = null) {
  const b = brush(ctx)
  for (const s of path.stops) {
    if (s.climb || s.site === s.to.site || s.x < ox - 90 || s.x > ox + W + 90) continue
    const p = palette(s.site, night)
    ctx.save()
    ctx.translate(s.x - ox, round(s.y) - oy)
    berth(b, s, p, t)
    if (s !== aboard) {
      if (s.kind === 'lift' && upward(s)) suspension(b, 0, p, Math.max(0, round(s.y) - oy))
      vehicle(b, s.kind, p, t, s.exit < 0 ? span : 0)
    }
    ctx.restore()
  }
}
