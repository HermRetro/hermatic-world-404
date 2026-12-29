import { prism } from './prism.js'
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../art/brush.js'
import { hull, limb, trailing } from '../../lands/kit/behind/marks.js'
import { drift, speck } from '../../lands/kit/paint/raster.js'
import { blend } from './palettes.js'
import { halo } from './light.js'
import { woodcut } from './woodcut.js'
import { cabin, crown, spire, waterfall } from './craft.js'

const { round, sin, cos, abs, max, sqrt } = Math
const ink = '#101428'

// A sideways journey partway up a climb. Distance is measured from the
// center of the shaft, positive outwards on either bank. Scenery stays behind
// the mouth of the opening and the walk follows the collision contour.
function nursery(b, p, move) {
  const { d, disk } = b
  const bark = blend(p.mid, p.far, 0.38)
  for (const x of [468, 708, 590]) {
    const y = x === 468 ? -14 : x === 708 ? -15 : 6
    const w = x === 590 ? 96 : 70
    const stem = [
      [x - 5, y + 48, 22],
      [x + 10, y - 7, 16],
      [x - 14, y - 91, 10],
      [x, y - 135, 5],
    ]
    limb(b, p.mid, stem)
    limb(
      b,
      bark,
      stem.map(([u, v, r]) => [u - r * 0.71, v, r * 0.26]),
    )
    for (const s of [-1, 1]) {
      limb(b, p.mid, [
        [x - 1, y - 30, 14],
        [x + s * 33, y - 54, 10],
        [x + s * 62, y - 108, 4],
      ])
      crown(b, p, x + s * 53, y - 108, w * 0.67, 29)
    }
    crown(b, p, x, y - 137, w, 35)
    for (let i = 0; i < 20; i++) {
      const u = x + (b.rnd() - 0.5) * 1.8 * w
      trailing(b, u, y - 96, 8 + 32 * b.rnd(), p.mid, p.far)
    }
    for (let j = -2; j <= 2; j++) {
      const u = x + 43 * j
      limb(b, p.mid, [
        [x + 5, y - 9, 14],
        [u, y + 36, 9],
        [u + 14, y + 72, 1],
      ])
      if (j % 2) trailing(b, u + 13, y + 62, 25, p.mid, p.far)
    }
    if (x === 468) {
      d(p.near, x - 31, y - 51, 77, 6)
      b.line(p.mid, x + 8, y - 19, x + 41, y - 46, 6)
      cabin(b, p, x + 14, y - 51, 43, 22, true)
    }
    // The roots hold an apron of earth. Each fruit hangs by its own stem.
    crown(b, p, x, y + 42, w + 9, 19)
    for (const dx of [-78, -48, 62, 88]) {
      const u = x + dx,
        v = y - 88 + speck(x, dx) * 31
      d(p.mid, u, y - 107, 1, v - y + 108)
      disk(p.near, u, v + 4, 4, 8)
      disk(p.rim, u, v + 5, 3, 5)
      halo(b.ctx, u, v + 4, 22, p.light)
    }
  }
  move((b, t) => {
    // Winged seeds peel off, spinning as they catch the same up-current.
    for (let n = 0; n < 21; n++) {
      const a = (t * 0.09 + n * 0.277) % 1
      const x = 392 + ((n * 147) % 313) + sin(11 * a + n) * 24 + 103 * a
      const y = 61 - a * 311 + cos(n) * 19
      const w = 1 + round((1 + sin(24 * a + n)) * 3)
      b.line(p.rim, x - w, y - 3, x, y)
      b.line(p.rim, x + w, y - 4, x, y)
      b.d(p.light, x - 1, y, 3, 2)
    }
  })
}

function shipwreck(b, p, move) {
  const { d, line } = b
  const hullColor = blend(p.far, p.near, 0.43)
  hull(b, hullColor, [
    [348, -75],
    [397, -51],
    [579, -36],
    [642, -56],
    [611, -11],
    [573, 11],
    [421, 10],
  ])
  for (let n = 0; n < 3; n++) {
    const v = n * 9
    line(p.far, 378 + v, -61 + v, 578, -39 + v, 3)
    line(p.far, 578, -39 + v, 629 - v, -53 + v, 2)
  }
  for (let i = 0; i < 7; i++) {
    b.disk(p.mid, 432 + 21 * i, -40 + 2 * i, 4)
    b.disk(p.haze, 432 + 21 * i, -40 + 2 * i, 2)
  }
  // Only the upper sail is still attached. Broken spars project through
  // the ice, far above the landing in Cloudreach.
  line(p.mid, 487, -23, 533, -178, 6)
  line(p.mid, 500, -119, 607, -86, 4)
  line(p.mid, 454, -14, 430, -98, 4)
  line(p.mid, 388, -56, 434, -93)
  line(p.far, 435, -92, 532, -174)
  line(p.far, 533, -176, 610, -46)
  line(p.far, 445, -48, 529, -169)
  for (const [x, y, w, h] of [
    [412, 21, 56, 65],
    [606, 16, 54, 83],
    [558, 9, 25, 37],
    [456, 26, 27, 57],
  ]) {
    spire(b, p, x, y, w, h, 18)
  }
  for (let i = -218; i <= 218; i++) {
    const w = 1 - (i / 218) ** 2
    const top = round(22 - w * (19 + 16 * drift(0.023 * i, 7, 12)))
    const h = round(w * (26 + 58 * drift(0.048 * i, 1, 7)))
    d(p.far, 504 + i, top, 1, h)
    d(p.mid, 504 + i, top + h * 0.45, 1, round(h * 0.52))
    d(p.rim, 504 + i, top, 1, 3 * w)
    if (i % 28 === 0) d(p.rim, 504 + i, top + h, 1, w * 24 * speck(i, 9))
  }
  move((b, t) => {
    for (let k = 0; k < 65; k++) {
      const u = k / 65
      const x = 519 - k * 0.29 + sin(u * 3.14) * sin(t * 0.87) * 11
      const y = -110 + k
      const w = (69 + sin(k * 0.21 + t) * 5) * (1 - u * 0.31)
      b.d(p.haze, x, y, w)
      b.d(p.far, x, y, w * 0.29)
      b.d(p.rim, x + w - 2, y, 3)
    }
    for (let k = 0; k < 46; k++) {
      b.d(p.light, 532 + k, -173 + sin(k * 0.18 - t * 3) * k * 0.085, 1, 10 - k * 0.18)
    }
    for (let k = 0; k < 36; k++) {
      const x = 327 + ((k * 97 + 72 * t) % 406)
      b.d(p.rim + '93', x, -123 + 132 * speck(k, 18) + 5 * sin(k + t), 9)
    }
  })
}

// The water surface belongs to a cavern. Keeping its ripples local leaves
// the wall beside the vertical route dry, even when the camera turns back.
function basin(b, p, move) {
  for (let i = 0; i < 4; i++) b.disk([p.near, p.far, p.mid, p.far][i], 493, 67, 277 - 27 * i, 39 - 6 * i)
  move((b, t) => {
    for (let i = 0; i < 42; i++) {
      const x = 283 + 410 * speck(i, 77) + sin(t + i) * 6
      const y = 48 + speck(i, 8) * 28
      b.d(p.rim + '82', x, y, 2 + 8 * (1 + sin(t * 1.7 + i)))
    }
  })
}

function vein(b, p, move) {
  const tint = { ...p, light: blend(p.light, '#75e6ff', 0.65) }
  const { d } = b
  basin(b, p, move)
  const prism = [
    [303, 38, 24, 47, -19],
    [618, 39, 51, 99, 59],
    [451, 34, 42, 114, -21],
    [514, 38, 54, 179, 26],
    [398, 42, 28, 69, 9],
    [580, 42, 33, 92, 38],
  ]
  for (const [x, y, w, h, lean] of prism) spire(b, tint, x, y, w, h, lean)
  for (let i = -233; i < 233; i++) {
    const size = sqrt(max(0, 1 - (i / 233) ** 2))
    d(p.mid, 501 + i, 29 - size * 15 * drift(i * 0.034, 17), 1, 22 * size)
    d(p.near, 501 + i, 36 + 5 * sin(i * 0.051), 1, 14 * size)
  }
  move((b, t) => {
    // The exposed facets pick up light one by one as a narrow shaft
    // from the surface moves across the water.
    const x = 499 + 133 * sin(t * 0.45)
    hull(b, tint.light + '19', [
      [593, -177],
      [611, -188],
      [x + 41, 44],
      [x - 42, 44],
    ])
    for (const [a, v, w, h, lean] of prism) {
      const u = (x - a - lean) / w
      if (abs(u) > 1.2) continue
      const spot = v - h + h * 0.21 * abs(u)
      halo(b.ctx, x, spot, 30, tint.light)
      b.line(tint.light, x - 3, spot, x + 3, spot)
      b.line(tint.light, x, spot - 4, x, spot + 5)
    }
    halo(b.ctx, x, 54, 50, tint.light)
    for (let i = 0; i < 5; i++) b.d(tint.light + 'a7', x - 7 + sin(t * 2 + i) * 8, 53 + i * 3, 14)
  })
}

function spring(b, p, move) {
  const { d, disk } = b
  basin(b, p, move)
  const moss = blend(p.far, '#2a927b', 0.55)
  for (let n = 0; n < 7; n++) {
    const x = 299 + 55 * n
    const end = -121 + 44 * sin(n * 7)
    limb(b, p.mid, [
      [x - 30, -256, 27],
      [x + 27, -176, 23],
      [x, end, 12],
      [x + 39, end + 25, 3],
    ])
    for (let j = 0; j < 9; j++) trailing(b, x + j * 5, end - 5, 12 + 51 * b.rnd(), p.mid, moss)
  }
  for (const [x, y, w] of [
    [451, -125, 16],
    [516, -147, 27],
    [571, -106, 7],
  ]) {
    d(p.mid, x - 14, y - 8, w + 35, 11)
    d(moss, x - 13, y - 10, w + 33, 4)
    move((b, t) => waterfall(b, p, x, y, 51, w, t))
  }
  for (const [x, y, h] of [
    [370, 46, 91],
    [415, 53, 55],
    [597, 48, 42],
    [632, 47, 77],
    [400, 50, 36],
  ]) {
    const u = x - h * 0.2
    limb(b, p.near, [
      [x, y, 9],
      [x + 9, y - h * 0.35, 5],
      [u, y - h, 3],
    ])
    const w = round(h * 0.52)
    disk(p.mid, u, y - h, w, round(h * 0.15))
    disk(moss, u, y - h - 2, w - 1, round(h * 0.11))
    disk(p.rim, u, y - h + 2, w, 3)
    for (let k = -w; k < w; k += 6) d(p.light, u + k, y - h + 3, 1, 4 + 5 * cos(k * 0.14))
    halo(b.ctx, u, y - h + 9, 41, p.light)
  }
  move((b, t) => {
    for (let i = 0; i < 35; i++) {
      const x = 367 + ((i * 77) % 283) + 17 * sin(t * 0.38 + i)
      const v = 49 - ((t * 12 + i * 126) % 177)
      b.d(p.light + 'a8', x, v, 2, 2)
    }
  })
}

function walkway(r, p, end) {
  const deck = canvas(end + 38, 324)
  const ctx = deck.getContext('2d')
  ctx.translate(0, 48)
  const b = brush(ctx, 3117)
  const { d, line } = b
  const { side, surface, resting } = r.lookout
  const top = (x) => round(surface(r.bottom.x + side * x) - resting.top)
  const shade = blend(p.mid, p.near, 0.65)
  const edge = blend(p.rim, p.near, 0.65)
  if (r.kind === 'haul') {
    for (let i = 152; i < end; i += 75) {
      d(ink, i - 5, top(i), 12, 214)
      d(edge, i - 3, top(i), 2, 201)
      d(ink, i - 8, top(i) + 203, 17, 11)
      d(edge, i - 7, top(i) + 204, 15, 2)
      if (i + 75 <= end) {
        line(ink, i, top(i) + 92, i + 75, top(i + 75) + 9, 6)
        line(edge, i, top(i) + 92, i + 75, top(i + 75) + 9, 1)
        line(ink, i, top(i) + 11, i + 75, top(i + 75) + 87, 5)
      }
    }
  } else if (r.kind === 'taproot') {
    // Arch back into the rock below. A few fine roots follow the
    // underside, all connected to the lip of the opening.
    const main = [
      [174, 154, 11],
      [196, 129, 20],
      [273, 98, 22],
      [340, 98, 16],
      [443, 67, 5],
    ]
    limb(b, ink, main, 3)
    limb(b, shade, main)
    limb(
      b,
      p.mid,
      main.map(([x, y, w]) => [x, y + w * 0.68, 2]),
    )
    for (const x of [156, 201, 265, 374, 409]) {
      const fork = [
        [189 + 0.41 * (x - 156), 120 - (x - 156) * 0.1, 11],
        [x - 18, top(x) + 47, 11],
        [x, top(x) + 12, 6],
      ]
      limb(b, shade, fork)
      for (let j = -3; j < 4; j++) trailing(b, x + j * 7, top(x) + 6, 29 + 48 * b.rnd(), shade, p.mid)
    }
  }
  for (let x = 140; x <= end; x++) {
    const y = top(x)
    if (r.kind === 'draft' || r.kind === 'prism') {
      const k = 1 - ((x - 320) / 200) ** 2
      const h = round(9 + k * (25 + 33 * drift(x * 0.041, 10, 13)))
      d(ink, x, y, 1, h)
      d((x + y) % 48 < 19 ? p.near : p.mid, x, y + 3, 1, h - 7)
      d(p.far, x, y + 3, 1, h * 0.31)
      if (x % 23 === 0) d(p.rim, x, y + h, 1, b.rnd() * 16)
    } else if (r.kind === 'taproot') {
      const h = 12 + 12 * (1 + sin(x * 0.062))
      d(ink, x, y, 1, h + 3)
      d(shade, x, y + 2, 1, h - 1)
      d(edge, x, y + 2, 1, h * (0.6 + sin(x * 0.48) * 0.34))
    } else {
      d(ink, x, y, 1, 11)
      d(edge, x, y + 3, 1, x % 11 === 0 ? 2 : 5)
    }
    d(p.rim, x, y, 1, 2)
    if (x % 9 < 2) d(p.light, x, y)
  }
  // The last few pixels turn back up, a physical end to the walk.
  const y = top(end)
  if (r.kind === 'haul') {
    d(ink, end - 3, y - 25, 8, 34)
    d(edge, end - 1, y - 22, 3, 22)
    d(p.rim, end - 2, y - 24, 6)
  } else if (r.kind === 'draft' || r.kind === 'prism') {
    spire(b, p, end + 5, y + 12, 13, 41, 10)
  } else {
    limb(b, ink, [
      [end - 15, y + 14, 7],
      [end + 4, y + 2, 6],
      [end + 10, y - 27, 2],
    ])
    limb(b, p.mid, [
      [end, y + 1, 3],
      [end + 8, y - 21, 1],
    ])
  }
  return deck
}

const scenes = { vineway: nursery, draft: shipwreck, prism: prism.overlook, haul: vein, taproot: spring }
export function overlook(r, at) {
  const { side, resting, end } = r.lookout
  const distance = abs(end - r.bottom.x)
  const level = round(resting.top - r.cap.top)
  const p = at(level)
  const cut = woodcut(816, 406, 2671, 0, 276)
  const strokes = []
  scenes[r.kind](cut.b, p, (fn) => strokes.push(fn))
  const image = cut.finish()
  const floor = r.kind === 'vineway' ? null : walkway(r, p, distance)
  return (ctx, x, y, t, foreground) => {
    if (foreground && !floor) return
    if (y + level < -280 || y + level > ctx.canvas.height + 360) return
    ctx.save()
    const cx = ctx.canvas.width / 2,
      cy = ctx.canvas.height / 2
    const u = foreground ? x : round(cx + (x - cx) * 0.76) + (r.kind === 'draft' ? 46 : 0)
    const v = foreground ? y + level : round(cy + (y + level - cy) * 0.78)
    ctx.translate(u, v)
    ctx.scale(side, 1)
    if (foreground) ctx.drawImage(floor, 0, -48)
    else {
      ctx.drawImage(image, 0, -276)
      const b = brush(ctx)
      for (const draw of strokes) draw(b, t)
    }
    ctx.restore()
  }
}
