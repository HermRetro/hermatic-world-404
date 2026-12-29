import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../art/brush.js'
import { speck, drift, tint, plain } from '../../lands/kit/paint/raster.js'
import { halo } from './light.js'
import { blend, palette } from './palettes.js'
import { districtAt, width } from '../routes.js'
import { smooth } from '../../lands/kit/behind/marks.js'

const { sin, round, min, max } = Math
export const enclosed = (p) => ['cave', 'vault', 'earth'].includes(p.country)
// The upside-down moon belongs to the Underside itself. Outside its
// chamber the only light at depth comes through fractures in the rock.
const buried = (p) => enclosed(p) && p.id !== 'underside'
const mist = (p) => (buried(p) ? blend(p.sky, p.haze, 0.31) : p.haze)

// Only the atmosphere changes colour with position. Stars stay fixed, and
// a road has a single sun, even when the view straddles two countries.
function weather(p) {
  const stars = p.night || p.weather === 'stars'
  const clear = !(
    enclosed(p) ||
    ['paper', 'forest'].includes(p.country) ||
    ['drowned', 'deadair', 'silent'].includes(p.id)
  )
  return {
    radius: stars ? 23 : p.id === 'sunset-lake' ? 39 : 33,
    height: stars ? 87 : 135,
    clear: Number(clear),
    moon: stars ? 1 : 0,
    stars: enclosed(p) ? 0 : stars ? 1 : 0.45,
    aurora:
      ['moonlit-heights', 'frost', 'cloud', 'basin'].includes(p.id) || (p.night && p.id === 'harbour')
        ? 1
        : 0,
  }
}

export function daylight(a, b, u) {
  const p = weather(a)
  const q = weather(b)
  for (const k of ['radius', 'height', 'clear', 'stars', 'aurora', 'moon']) p[k] += (q[k] - p[k]) * u
  p.haze = blend(mist(a), mist(b), u)
  for (const k of ['top', 'sky', 'mid', 'near', 'light', 'far', 'rim'])
    p[k] = a === b ? a[k] : blend(a[k], b[k], u)
  return p
}

export function surroundings(path, center, night) {
  const left = districtAt(path, center - width / 2)
  const right = districtAt(path, center + width / 2)
  const a = palette(left, night),
    b = palette(right, night)
  // At the eastern edge of a long lake the transition still begins
  // half a panel before the next shore, independently of the lake length.
  const u = smooth((center - left.right + width / 2) / width)
  return { a, b, u }
}

// The sun, sky and surface share one changing light for the whole trip.
export function crossingSky(from, night, t, driftX = 0) {
  const sample = (s) => {
    const { a, b, u } = surroundings(s.site.path, s.x + driftX, night)
    return daylight(a, b, u)
  }
  const p = sample(from),
    q = sample(from.to)
  const u = smooth((t - 0.06) / 0.88)
  for (const key in p)
    p[key] = typeof p[key] === 'string' ? blend(p[key], q[key], u) : p[key] + (q[key] - p[key]) * u
  return p
}

// The pair of alternating pixels in each row repeats across the sky.
// Write the swatch in memory as the palette changes at a district line.
export function heavens(W, H) {
  const swatch = canvas(32, H)
  const ctx = plain(swatch)
  const data = ctx.createImageData(32, H)
  const pixels = new Uint32Array(data.data.buffer)
  const pattern = [0, 2, 3, 1]
  let key
  function grade(p) {
    const next = p.top + p.sky + p.haze
    if (next === key) return
    key = next
    const tones = Array.from({ length: 17 }, (_, i) =>
      tint(i < 8 ? blend(p.top, p.sky, i / 8) : blend(p.sky, p.haze, (i - 8) / 8)),
    )
    for (let y = 0; y < min(208, H); y++) {
      const i = Math.floor(y / 13)
      const shade = round((y / 13 - i) ** 2 * 4)
      for (let j = 0; j < 2; j++) {
        const color = pattern[j + (y % 2) * 2] < shade ? tones[i + 1] : tones[i]
        for (let x = j; x < 32; x += 2) pixels[32 * y + x] = color
      }
    }
    pixels.fill(tones[16], 208 * 32)
    ctx.putImageData(data, 0, 0)
  }

  return function paint(ctx, p, t, lift) {
    grade(p)
    for (let i = 0; i < W; i += 32) ctx.drawImage(swatch, i, 0)
    const ink = brush(ctx, 41427)
    const { d, disk, rnd } = ink
    const stars = W * p.stars * 0.71
    for (let n = 0; n < stars; n++) {
      const x = round(rnd() * W),
        y = round(rnd() * 157)
      // Stagger visibility across overlapping light levels so stars
      // don't switch on as the camera crosses a district boundary.
      if (stars - n < 15) ctx.globalAlpha = smooth((stars - n) / 15)
      const bright = rnd()
      d(p.light + (bright > 0.94 ? 'b4' : bright > 0.7 ? '78' : '47'), x, y)
      if (bright > 0.983) {
        d(p.light + 'a6', x - 1, y, 3)
        d(p.light + '85', x, y - 2, 1, 5)
        halo(ctx, x, y, 7, p.light)
      }
    }
    ctx.globalAlpha = 1
    const r = round(p.radius)
    const clear = smooth((p.clear - 0.33) / 0.67)
    if (clear > 0) {
      const x = round(W / 2 + min(W * 0.34, 160)),
        y = round(p.height)
      ctx.globalAlpha = clear
      halo(ctx, x, y, r * 3, p.light)
      disk(p.light, x, y, r)
      if (p.moon > 0.01) {
        ctx.globalAlpha = clear * p.moon
        for (let i = 0; i < 13; i++) {
          const angle = i * 1.74,
            dist = speck(i, 157) * (r - 4)
          disk(p.sky + '24', x + Math.cos(angle) * dist, y + sin(angle) * dist, 1 + speck(i, 4) * 2)
        }
      }
      if (p.moon < 0.99) {
        ctx.globalAlpha = clear * (1 - p.moon)
        const shade = blend(p.sky, p.haze, 0.62)
        for (let j = -7; j < r - 2; j += 4) {
          const width = Math.sqrt(Math.max(0, r * r - j * j))
          d(shade, x - width, y + j, (speck(j, 39) * 0.85 + 0.35) * width, j > 23 ? 2 : 1)
        }
      }
      ctx.globalAlpha = 1
    }
    if (p.stars > 0.55) {
      const night = smooth((p.stars - 0.55) / 0.45)
      const pass = Math.floor(t / 14),
        age = t % 14
      if (age < 1.3) {
        ctx.globalAlpha = night * smooth(age / 0.24) * smooth((1.3 - age) / 0.47)
        const x = W * (0.35 + 0.46 * speck(pass, 21)) - age * 115
        const y = 34 + age * 57
        for (let i = 0; i < 18; i++)
          d(p.light + (i < 3 ? '99' : i < 9 ? '66' : '33'), x + i * 2, y - i, 2)
      }
      for (let i = 0; i < 12; i++) {
        const pulse = sin(t * 1.8 + i * 5.3)
        if (pulse < 0) continue
        ctx.globalAlpha = night * pulse * pulse
        d(p.light + 'b0', W * speck(i, 123), 18 + speck(123, i) * 92)
      }
    }
    if (p.stars > 0) {
      ctx.globalAlpha = smooth(p.stars / 0.38)
      for (let i = 0; i < 12; i++) {
        const x = ((t * (1 + (i % 3)) + speck(i, 46) * 1210) % (W + 210)) - 130
        const y = 76 + speck(83, i) * 79
        const len = 20 + speck(i, 22) * 104
        d(p.haze + '42', x, y, len)
        d(p.haze + '30', x + len * 0.2, y - 2, len * 0.64, 2)
      }
      ctx.globalAlpha = 1
    }
    if (p.aurora > 0.01) {
      ctx.globalAlpha = p.aurora
      for (let x = 0; x < W; x += 2) {
        const y = 76 + sin(x * 0.011 + t * 0.25) * 15 + sin(x * 0.024 + 0.19 * t) * 8 + lift * 0.07
        const top = y - 44 - 18 * sin(x * 0.017 + t * 0.32)
        d('#72f2d51c', x, top, 2, y - top)
        d('#60eddb16', x, y - 12, 2, 12)
        d('#9df5d31c', x, y - 3, 2, 3)
      }
      ctx.globalAlpha = 1
    }
    return p
  }
}

function profile(p) {
  const peaks = p.country === 'peaks'
  const cloud = p.country === 'clouds'
  const coast = p.country === 'coast' || p.country === 'wetland'
  const forest = p.country === 'forest'
  const height = peaks
    ? 138
    : cloud
      ? 36
      : forest
        ? 79
        : coast
          ? 14
          : enclosed(p)
            ? 32
            : p.country === 'paper'
              ? 17
              : 47
  const trees = peaks ? 18 : forest ? 52 : ['lake', 'wetland', 'downs'].includes(p.country) ? 17 : 0
  return {
    height,
    trees,
    snow: peaks ? 1 : 0,
    cloud: cloud ? 1 : 0,
    stone: Number(buried(p)),
  }
}

// Both carved ridges use road coordinates, including in the outermost
// columns of each piece. The same range continues past the next landmark.
export function distance(b, p, west, east, origin, from, to, half, roof, skylight = null) {
  const { d, pine } = b
  const neighbours = [west, p, east].map(profile)
  const props = neighbours[1]
  for (let i = from; i < to; i++) {
    const x = origin + i
    const j = i < 0 ? 0 : 2
    const q = j === 0 ? west : east
    const factor = max(0, min(0.5, (Math.abs(i) - half * 0.26) / (half * 1.48)))
    const field = (k) => props[k] + (neighbours[j][k] - props[k]) * factor
    const tint = (k) => (p === q || factor <= 0 ? p[k] : blend(p[k], q[k], factor))
    const far = tint('far'),
      mid = tint('mid')
    const fog = blend(far, tint('haze'), 0.23)
    const cover = field('stone')
    const tree = field('trees')
    const cloud = field('cloud')
    const tooth = (period, n) => Math.abs((((x + 3000 + n) % period) / period) * 2 - 1)
    const range = field('height')
    const a = tooth(189, 92) * 0.68 + tooth(117, 49) * 0.31
    const rock = a * 0.75 + drift(x * 0.013, 1, 31) * 0.22 + drift(x * 0.084, 1, 27) * 0.045
    const y = round(178 - range * rock + sin(x * 0.019) * 7)
    const frost = (145 - y) * field('snow') * 0.29
    d(fog, i, y, 1, 369 - y)
    if (frost > 6) d(blend(tint('light'), fog, 0.42), i, y, 1, frost * (0.33 + tooth(47, 15)))
    const rise =
      field('height') *
      (0.51 * tooth(228, 73) + 0.24 * drift(x * 0.021, 0, 21) + 0.21 * drift(x * 0.006, 2, 6))
    const v = round(188 - rise - 6 * drift(x * 0.1, 9))
    d(far, i, v, 1, 370 - v)
    const ice = field('snow') * (rise - 63)
    if (ice > 0) d(blend(tint('light'), far, 0.35), i, v, 1, ice * (0.14 + tooth(32, 5) * 0.4))
    const z = round(192 - sin(x * 0.021) * 8 - drift(x * 0.012, 4, 23) * (12 + tree * 0.68))
    const hue = blend(mid, far, 0.29)
    d(hue, i, z, 1, 371 - z)
    if (x % 4 === 0 && tree > 3) {
      // A tree belongs to one sheet. Keep its full crown on that sheet,
      // including the low, wide branches of the taller evergreens.
      const h = 5 + tree * speck(x, 13)
      const radius = Math.ceil(h * 0.18 + 1)
      if (i - radius >= from && i + radius < to) pine(i, z + 3, h, hue)
    }
    if (cover > 0) {
      // A single deep fault, with smaller shelves and openings cut through
      // it. Sample across the road so an overhang keeps its shape and light
      // when the outcrop runs into the next chamber.
      const rock = tint('near')
      const broad = drift(x * 0.008, 36, 18)
      const step = drift(Math.floor(x / 5) * 0.09, 14, 10)
      const bite = drift(x * 0.061, 13, 5) + speck(x, 28) * 0.27
      const opening = skylight ? skylight(i) : 0
      const top = round(27 + 93 * broad + step * 27 + bite * 14 - (1 - cover + opening) * 231)
      // At depth the far wall closes off the horizon. A seam of
      // luminous minerals runs through fluted columns. Both contours
      // follow the same fissure, widening into the occasional gallery.
      const seam = drift(x * 0.017, 21, 13)
      const facets = drift(Math.floor(x / 4) * 0.19, 31, 12)
      const vein = (seam - 0.52) * 107 + (facets - 0.5) * 33
      const band = round(125 + 11 * sin(x * 0.06) + step * 18)
      const gap = round(340 * (1 - cover) ** 2 + 33 * opening + 21 + vein)
      const foot = band + gap
      const crown = band - gap - round(178 * opening)
      const back = -52 + round(12 * sin(x * 0.031) + 15 * drift(x * 0.011, 44))
      const shale = blend(far, rock, 0.28 + facets * 0.28)
      if (foot < 246) {
        d(shale, i, foot, 1, 361 - foot)
        if (gap > 6) d(blend(shale, tint('rim'), 0.15), i, foot, 1, 1 + round(2 * facets))
      }
      if (crown > back) roof.d(shale, i, back, 1, crown - back)
      const shade = blend(far, rock, 0.34)
      const lower = round(211 - broad * 61 - bite * 10 + (1 - cover) * 184)
      d(shade, i, lower, 1, Math.max(0, 372 - lower))
      if (top > back) {
        roof.d(far, i, back, 1, top - back)
        roof.d(fog, i, top, 1, 1 + round(step * 3))
        roof.d(shade, i, back + 7, 1, Math.max(0, top - back - 26 - step * 19))
        if (broad > 0.71 && step > 0.56)
          roof.d(shade, i, top - 13, 1, round((broad - 0.71) * (step - 0.56) * 430))
      }
    }
    if (cloud > 0) {
      // The sea of clouds crests behind the ridge on the ascent.
      const baseY = 193 + 49 * (1 - smooth(cloud / 0.36))
      for (let k = 0; k < 2; k++) {
        const v = round(
          baseY + k * 17 - cloud * (27 + sin(x * 0.014 + k * 1.9) * 14 + drift(x * 0.031, k, 89) * 31),
        )
        const base = k ? mid : fog
        d(base, i, v, 1, 372 - v)
        d(blend(base, tint('light'), cloud * 0.5), i, v, 1, 2 + cloud * 4)
      }
    }
  }
}
