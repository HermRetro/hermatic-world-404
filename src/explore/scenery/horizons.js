import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../art/brush.js'
import { drift, speck } from '../../lands/kit/paint/raster.js'
import { blend, palette } from './palettes.js'
import { halo } from './light.js'

const { sin, abs, round, min } = Math
const above = 106,
  below = 212

// The last hills hold their position after the nearby road has fallen
// away. Keep a little of the lake in view between the two valley walls.
function valley(b, p, half) {
  const { d, pine } = b
  const water = blend(p.haze, p.light, 0.14)
  // Save a few unbroken stretches of water for glints. The far bank and
  // the crowns of nearer trees can both cross this band.
  const rim = Array.from({ length: half * 2 }, () => ({ top: 18, bottom: below }))
  d(water, -half, 18, half * 2, below)
  for (let layer = 0; layer < 3; layer++) {
    const ridge = [p.hill, p.wood, p.shade][layer]
    for (let x = -half; x < half; x++) {
      const v = drift(x * 0.009, layer, 73)
      const y = round(16 + layer * 24 - 31 * v + 8 * sin(x * 0.021 + layer * 2))
      const edge = round(28 + layer * 33 + 8 * sin(x * 0.03 + layer) + 9 * v)
      const channel = abs(x - (layer === 1 ? 26 : -102)) - (layer === 1 ? 86 : 74)
      if (layer && channel <= 0) continue
      const taper = layer ? min(1, channel * 0.014) : 1
      const top = layer ? round(edge - (edge - y) * taper) : y
      d(ridge, x, top, 1, edge - top + 1)
      const bank = rim[x + half]
      if (layer === 0) bank.top = edge + 3
      if (layer) {
        const size = (5 + 17 * speck(x, 117)) * taper
        if (speck(x, layer) > 0.45) pine(x, top + 1, size, ridge)
        bank.bottom = min(bank.bottom, round(top - size - 3))
      }
      if (layer && speck(x, 7) > 0.22) d(p.hill, x, edge + 1, 1, 1 + speck(x, 41) * 4)
    }
  }
  for (let x = -half; x < half; x++) {
    const y = round(136 - 33 * sin(x * 0.017) - 37 * drift(x * 0.01, 1, 41) + speck(x, 17) * 5)
    d(p.foot, x, y, 1, below - y)
    if (x % 3 === 0) pine(x, y + 4, 10 + 20 * speck(x, 45), p.foot)
    rim[x + half].bottom = min(rim[x + half].bottom, y - 27)
  }
  const glints = []
  for (let x = -half + 9; x < half - 9; x += 4) {
    const { top, bottom } = rim[x + half]
    if (bottom - top > 4) glints.push([x, round(top + (bottom - top) * speck(x, 5))])
  }
  return (b, t) => {
    for (const [x, y] of glints) {
      const w = round(6 * sin(x + t * 1.7))
      if (w > 0) b.d(p.light + '89', x, y, w)
    }
  }
}

// Through a gap in the cloud deck, the folds of the glacier run all
// the way down to the lower mountains. Only the wisps move with the wind.
function snowline(b, p, half) {
  const { d } = b
  for (let i = 0; i < 3; i++) {
    const shade = [p.hill, p.wood, p.shade][i]
    const bright = blend(shade, p.light, 0.31)
    for (let x = -half; x < half; x++) {
      const u = (x + i * 68) * (1 + i * 0.12)
      const ridge = abs(sin(u * 0.012 + 0.55 * i)) ** 1.4
      const y = round(
        24 +
          i * 32 -
          46 * ridge -
          24 * drift(u * 0.015, i, 4) -
          6 * drift(u * 0.093, 1, i) +
          speck(u, i) * 2,
      )
      d(shade, x, y, 1, below - y)
      if (sin(0.024 * u + 1.1 * i) > 0.06)
        d(bright, x, y, 1, round(1 + ridge * (9 + 11 * drift(x * 0.032, 3, i))))
    }
  }
  for (let i = 0; i < 2; i++) {
    const tone = i ? p.wood : p.hill
    for (let x = -half; x < half; x++) {
      const cloud = round(3 + 25 * drift(x * 0.015, i, 42) + 14 * drift(x * 0.051, i, 97))
      const y = 55 + 58 * i - cloud
      d(tone, x, y, 1, i ? below - y : cloud)
      d(p.sky, x, y, 1, 1 + cloud * 0.09)
      if (speck(x, 35) > 0.3) d(p.sky + '60', x, y + 6)
    }
  }
  return (b, t) => {
    for (let i = 0; i < 25; i++) {
      const x = ((i * 171.1 + t * (5 + (i % 9))) % (half * 2 + 104)) - half - 93
      const y = 46 + round(speck(i, 22) * 62)
      b.d(p.sky + 'ae', x, y, 21 + i * 2)
      b.d(p.sky + '65', x + 21, y - 3, 38)
    }
  }
}

// At depth, a dim band of light comes from another gallery. Its scale
// is deliberately much smaller than any platform the visitor can reach.
function fissure(b, p, half, mine) {
  const { d, line } = b
  for (let x = -half; x < half; x++) {
    const y = round(27 - 59 * drift(x * 0.008, 23, 9) - 21 * drift(x * 0.025, 1, 99) - speck(x, 62) * 7)
    d(p.hill, x, y, 1, below - y)
    if (mine && x % 14 === 0) d(p.wood, x, y, 1, 4 + speck(x, 7) * 19)
  }
  if (mine) {
    for (let x = -half; x < half; x++) {
      const y = round(23 - x * 0.033)
      d(p.wood, x, y, 1, 6)
      d(p.shade, x, y + 4, 1, 2)
      if (x % 42 === 0) {
        d(p.wood, x - 2, y, 5, 92)
        line(p.wood, x - 21, y + 5, x, y + 24, 2)
        line(p.wood, x + 21, y + 4, x, y + 24, 2)
      }
    }
  } else {
    for (let x = -half; x < half; x += 31) {
      const rise = round(17 + speck(x, 57) * 54)
      const top = 53 - rise
      const cap = 9 + speck(x, 2) * 10
      for (let j = 0; j < rise; j++) d(p.wood, x + sin(j * 0.08) * 4, top + j, 5)
      b.disk(p.wood, x, top, cap, 6)
      b.disk(p.sky, x, top - 3, cap * 0.8, 2)
    }
    d(p.wood, -half, 51, half * 2, below - 51)
    for (let x = -half; x < half; x++) {
      const base = round(18 * drift(x * 0.019, 2, 27) + 3 * speck(x, 14))
      d(p.wood, x, 52 - base, 1, base + 3)
    }
  }
  for (let x = -half; x < half; x++) {
    const y = round(109 - 51 * drift(x * 0.013, 79) - 13 * drift(x * 0.046, 26) - speck(x, 118) * 5)
    d(p.shade, x, y, 1, below - y)
  }
  return (b, t) => {
    if (mine) {
      const x = ((t * 27 + half - 214) % (2 * half + 75)) - half - 49
      for (let i = 0; i < 3; i++) {
        const u = x + i * 18,
          y = round(15 - u * 0.033)
        b.d(p.wood, u, y, 16, 9)
        b.d(p.shade, u - 1, y - 1, 18, 2)
        for (let j = 0; j < 4; j++) b.d(p.light + 'a9', u + 2 + j * 3, y + 2, 2, 3)
        if (i === 2) halo(b.ctx, u + 16, y + 3, 13, p.light)
      }
    } else
      for (let i = 0; i < 54; i++) {
        const x = ((i * 67) % (half * 2)) - half + 9 * sin(t * 0.56 + i)
        const y = 43 - ((i * 21 + t * 6) % 115)
        b.d(p.light + '96', x, y, 2)
        if (sin(t + i) > 0.67) halo(b.ctx, x, y, 8, p.light)
      }
  }
}

function horizon(W, r, night) {
  const half = Math.ceil(W / 2) + 95
  const image = canvas(2 * half, above + below)
  const context = image.getContext('2d')
  context.translate(half, above)
  const b = brush(context, r.height)
  const low = palette(r.bottom.site, night),
    high = palette(r.top.site, night)
  const mix = (key) => blend(low[key], high[key], 0.5)
  const haze = mix('haze'),
    far = mix('far'),
    light = mix('light')
  const p = {
    haze,
    light,
    hill: blend(haze, far, 0.39),
    wood: blend(haze, far, 0.66),
    shade: blend(haze, far, 0.91),
    foot: blend(far, mix('mid'), 0.45),
    sky: blend(haze, light, 0.26),
  }
  const draw =
    r.kind === 'vineway' ? valley : r.kind === 'draft' || r.kind === 'prism' ? snowline : fissure
  return { r, night, image, half, move: draw(b, p, half, r.kind === 'haul') }
}

export function horizons(W, H) {
  let last
  return function draw(ctx, climb, night, t) {
    if (!climb?.ascent) return
    const { ascent: r, altitude, driftX } = climb
    const distance = min(altitude, r.height - altitude)
    // The valley is the farthest visible land. The change in framing
    // affects it by the same small fraction as the actual climb.
    const y = round(H * 0.65 + (altitude - climb.inset) * 0.025)
    if (distance <= 0 || y > H + above) return
    if (last?.r !== r || last.night !== night) last = horizon(W, r, night)
    ctx.save()
    ctx.translate(round(W / 2 - driftX * 0.126), y)
    ctx.drawImage(last.image, -last.half, -above)
    last.move(brush(ctx), t)
    ctx.restore()
  }
}
