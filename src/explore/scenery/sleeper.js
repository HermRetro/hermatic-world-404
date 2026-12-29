import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../art/brush.js'
import { smooth } from '../../lands/kit/behind/marks.js'
import { blend } from './palettes.js'
import { halo } from './light.js'

const { round, sin, cos, PI, abs } = Math
const length = 256
const height = 21
const reels = new WeakMap()

// Light dissipates in the air above the carriage roof. Even from a jump
// the player should never see a straight edge across the top of a beam.
export function spotlight(color, reach, spread, strength) {
  const beam = Array.from({ length: reach }, (_, i) => {
    const alpha = round(strength * smooth((1 - i / reach) * 1.45))
    return color + alpha.toString(16).padStart(2, '0')
  })
  return (b, x, y, aim) => {
    for (let i = 0; i < reach; i++) {
      const w = 3 + i * spread
      b.d(beam[i], x + i * aim - w, y - i, 2 * w)
    }
  }
}

// The same train arrives in different places. Each little landscape
// slides behind a whole carriage, visible only through gaps in the curtains.
function panorama(i, p) {
  const skyward = canvas(length, height)
  const near = canvas(length, height)
  const b = brush(near.getContext('2d'), 1377 + i * 27)
  const far = brush(skyward.getContext('2d'), 9277 + i)
  const { d, rnd } = b
  const mills = []
  const skies = ['#efa966', '#74c0ae', '#f08765', '#af82c5', '#9ec8da', '#90bb81', '#ce8594']
  const sky = skies[i % skies.length]
  const light = blend(sky, p.light, 0.38)
  const land = blend(sky, p.near, 0.51)
  const shade = blend(sky, p.near, 0.89)
  for (let y = 0; y < height; y++) far.d(blend(sky, p.near, Math.max(0, 0.44 - y / 26)), 0, y, length)
  far.disk(p.light, 46 + i * 18, 8, 5)
  for (let x = 0; x < length; x++) {
    const phase = (x * PI * 2) / length
    const h = 13 + 3 * sin(phase * 4) + sin(phase * 7)
    const peak = h - abs(9 * cos(phase * 7))
    if (i === 4) far.d(light, x, peak, 1, 5)
    far.d(land, x, i === 4 ? peak + 3 : h, 1, height)
    if (i === 1) {
      far.d(sky, x, 16, 1, 5)
      if (rnd() < 0.06) far.d(light, x, 17 + rnd() * 3, 4)
    }
  }
  for (let x = 5; x < length - 5; x += 9 + round(rnd() * 12)) {
    const y = round(7 + rnd() * 9)
    if (i === 0) {
      d(shade, x, 11, 2, 10)
      mills.push(x)
    } else if (i === 1) {
      d(shade, x, 10, 1, 8)
      b.disk(shade, x, 10, 4, 2)
      d(land, x - 3, 18, 7)
    } else if (i === 2) b.pine(x, 21, 23 - y, shade)
    else if (i === 3) {
      d(shade, x - 4, y, 8, height)
      d(shade, x, y - 3, 1, 4)
      for (let k = y + 2; k < 21; k += 3) d(light, x - 2, k, 2)
    } else b.pine(x, 21, 4 + rnd() * 4, shade)
  }
  if (i !== 1) d(shade, 0, 19, length, 2)
  const image = canvas(length, height)
  const ctx = image.getContext('2d')
  const ink = brush(ctx)
  return (t, shift) => {
    // The two pictures wrap independently, behind the whole row of
    // curtains. Distant peaks drift past the near trees and buildings.
    const back = round(t * (5 + i)) % length
    ctx.drawImage(skyward, -back, 0)
    ctx.drawImage(skyward, length - back, 0)
    ctx.drawImage(near, -shift, 0)
    ctx.drawImage(near, length - shift, 0)
    for (const x of mills) {
      const u = (x - shift + length) % length
      for (let j = 0; j < 4; j++) {
        const a = (j * PI) / 2 + x + t * 0.68
        for (const center of [u, u - length])
          ink.line(shade, center, 11, center + 5 * cos(a), 11 + 5 * sin(a))
      }
    }
    if (p.night) ink.d('#14234854', 0, 0, length, height)
    return image
  }
}

function curtain(p) {
  const image = canvas(19, height)
  const { d } = brush(image.getContext('2d'))
  const red = blend(p.mid, '#a3424c', 0.65)
  for (let k = 0; k < height; k++) {
    const w = round(2 + 5 * (1 - sin((k + 1) * 0.13)))
    d(red, 0, k, w)
    d(p.rim, w - 1, k)
    d(red, 19 - w, k, w)
    d(p.rim, 19 - w, k)
  }
  d(p.mid, 0, 11, 19, 2)
  return image
}

export function sleeper(ctx, p, cars, deck, hero, ox, width, t, first) {
  if (!reels.has(p)) reels.set(p, { glass: curtain(p), scenes: [] })
  const { glass, scenes } = reels.get(p)
  const y = round(deck.top) + 14
  for (const [index, car] of cars.entries()) {
    if (car.x + car.span < ox || car.x > ox + width) continue
    // Count across the breaks in the rails so each car keeps its own view.
    const i = first + index
    scenes[i] ??= panorama(i, p)
    const image = scenes[i](t, round(t * (13 + 2 * i)) % length)
    for (const u of car.windows) {
      if (u + 36 < ox || u > ox + width + 12) continue
      ctx.drawImage(image, u - car.x, 0, 19, height, u + 2, y, 19, height)
      ctx.drawImage(glass, u + 2, y)
      if (hero.ground === deck) {
        const distance = abs(hero.x - u - 11)
        if (distance < 41) {
          ctx.globalAlpha = cos((distance * PI) / 82) ** 2
          halo(ctx, u + 11, y + 10, 26, p.light)
          ctx.globalAlpha = 1
        }
      }
    }
  }
}
