import { hull } from '../../lands/kit/behind/marks.js'
import { drift } from '../../lands/kit/paint/raster.js'
import { brush } from '../../art/brush.js'
import { blend } from './palettes.js'
import { shaftDepth } from '../course.js'
import { halo } from './light.js'
import { waterfall } from './craft.js'
import { floodplain, headlands, spillway } from './channels.js'
import { liftWalls, signal } from './lifts.js'
import { aboveClouds, books, drownedBells, highRail } from './crossings.js'

const { sin, cos, round } = Math
const iron = '#101428'

// Journey coordinates are measured from one particular end of a crossing.
// Returning passes the same landmarks in reverse, while wind and water keep
// running forward in time. None of these views has a playable surface.
function ridge(b, W, H, color, base, scale, offset, seed) {
  const scroll = round(offset)
  for (let x = -(scroll % 2); x < W; x += 2) {
    const i = x + scroll
    const v = base - scale * (0.73 * drift(i * 0.005, 3, seed) + 0.27 * drift(i * 0.024, 5, seed))
    b.d(color, x, v, 2, H - v)
  }
}

function flight(b, p, x, y, t) {
  for (let j = 0; j < 7; j++) {
    const n = Math.ceil(j / 2)
    const u = x + n * 16 - 7 * (j % 2)
    const v = y + n * (j % 2 === 1 ? 6 : -4) + sin(t * 1.4 + n * 2) * 3
    // Each bird alternates wingbeats with a longer banking glide.
    const beat = t * 6.4 - j * 1.51
    const power = Math.max(0, sin(t * 1.78 + j * 0.4)) ** 0.5
    const bank = sin(t * 1.2 + j) * 1.6
    const wing = (1 - power) * 1.7 + power * sin(beat) * 3.3
    b.d(p.near, u - 2, v, 4)
    for (const s of [-1, 1]) {
      const bend = v - wing * 0.66 - 0.75 + s * bank * 0.5
      b.line(p.near, u, v, u + s * 3, bend)
      b.line(p.near, u + s * 3, bend, u + s * (5 - Math.abs(wing) * 0.35), v - wing + s * bank + 0.5)
    }
  }
}

function shoal(b, p, x, y, t) {
  const { d, ctx, line } = b
  // The tilted masts of a drowned sailing ship. The topsail catches
  // the wind when it rises clear of the waves.
  hull(b, p.mid, [
    [x - 66, y - 14],
    [x + 22, y - 6],
    [x + 51, y - 14],
    [x + 32, y + 12],
    [x - 43, y + 9],
  ])
  for (const i of [-1, 0, 1]) {
    const a = x + 32 * i
    const h = i === 0 ? 92 : i === 1 ? 67 : 52
    const top = a - h * 0.21
    line(p.near, a, y + 2, top, y - h, 2)
    line(p.mid, a - 32, y, top, y - h + 5)
    line(p.mid, a + 36, y + 1, top, y - h + 11)
    line(p.near, top - 16, y - h + 22, top + 19, y - h + 16, 2)
    if (!i) {
      const swell = round(sin(t * 2.4) * 3)
      hull(b, p.far, [
        [top - 14, y - h + 23],
        [top + 17, y - h + 18],
        [top + 24 + swell, y - h + 31],
        [top + 22, y - h + 48],
        [top + 13, y - h + 41],
        [top + 8, y - h + 47],
        [top + 5, y - h + 33],
        [top - 2, y - h + 55],
      ])
      line(p.light + '68', top + 16, y - h + 19, top + 24 + swell, y - h + 31)
      d(p.light, top - 1, y - h, 2, 3)
      halo(ctx, top, y - h, 12, p.light)
    }
  }
}

export function strait(b, p, W, level, u, t, vista, left = 0, right = W) {
  if (vista === 'bells') {
    floodplain(b, p, W, level, u, t)
    drownedBells(b, p, W, level, u, t)
  } else if (vista === 'falls') spillway(b, p, W, level, u, t)
  else {
    const H = b.ctx.canvas.height
    if (level - 46 < H) ridge(b, W, level, p.far, level + 14, 58, 210 * u, 742)
    headlands(b, p, W, level, u, t, left, right)
    const mast = round(W / 2 + (0.46 - u) * 1130)
    if (level - 120 < H && mast + 72 >= left && mast - 72 <= right) shoal(b, p, mast, level, t)
    const flock = round(W / 2 + (0.68 - u) * 320 + sin(t * 0.16) * 94)
    if (level - 118 < H && flock + 68 >= left && flock - 12 <= right) flight(b, p, flock, level - 90, t)
  }
}

export function clouds(ctx, W, H, p, u, t, amount, vista) {
  const b = brush(ctx, 513891)
  const { d } = b
  const drop = round((1 - amount) * (H + 96))
  const shore = round(180 + drop)
  if (drop - 10 > H) return
  // Peaks break through the inversion layer. Each bank has one lit rim.
  ridge(b, W, H, p.far, shore + 16, 101, u * 270, 1181)
  aboveClouds(b, p, W, u, t, drop, vista)
  for (let row = 0; row < 3; row++) {
    const color = [blend(p.haze, p.far, 0.25), p.far, p.mid][row]
    const rim = blend(p.light, color, row * 0.23 + 0.15)
    const offset = round((u - 0.5) * (423 + row * 340) + t * (1 + row))
    const y = shore + row * 51
    for (let x = -Math.abs(offset % 2); x < W; x += 2) {
      const a = x + offset
      const h = drift(a * 0.008, row, 32) * 41 + drift(a * 0.03, row, 19) * 9
      const v = y + round(16 * sin(a * 0.016 + row * 2.1) - h)
      if (v > H) continue
      d(color, x, v, 2, H - v)
      d(rim, x, v, 2, 2 + sin(a * 0.08))
      if (h > 24) d(p.light + '54', x, v + 5, 2)
    }
  }
  if (vista === 'mills') flight(b, p, round(W / 2 + 486 - u * 1172), 62 + drop + sin(t) * 8, t)
  for (let i = 0; i < 36; i++) {
    const v = round(32 + ((i * 179) % 260) + drop)
    const x = round(((i * 631 + W * 7 - u * (382 + (i % 3) * 352)) % (W + 140)) - 90)
    d(p.light + '53', x, v, 7 + ((i * 17) % 67))
  }
}

// Draw in the coordinate frame of the shaft or cutting, deep behind the
// machinery. Natural passages show mineral seams and groundwater. The
// buried railway and the clock house have repeating courses of masonry.
function galleries(b, p, W, H, u, t, vertical, vista) {
  const { d, line, disk } = b
  const dx = vertical ? 0 : round(335 * u)
  const dy = vertical ? round(275 * u) : 0
  const wall = blend(p.sky, p.mid, 0.56)
  const cut = blend(p.sky, p.near, 0.53)
  const band = blend(wall, p.far, 0.45)
  const glint = blend(band, p.light, 0.39)
  if (vista === 'ore' || vista === 'roots' || vista === 'hearths') {
    for (let x = -(dx % 3); x < W; x += 3) {
      const a = x + dx
      const tip = round(
        38 * sin(a * 0.015) + 56 * drift(a * 0.024, 1, 31) + 24 * drift(a * 0.072, 8, 23),
      )
      for (let i = -2; i <= H / 170; i++) {
        const y = dy + tip + 170 * i
        d(wall, x, y, 3, 64)
        d(band, x, y + 63, 3, 7)
        d(cut, x, y + 71, 3, 12)
      }
    }
    for (let i = 0; i < 35; i++) {
      const age = (t * 0.51 + i * 0.41) % 1
      const x = ((i * 113) % 1137) - dx
      const y = ((i * 71) % 712) - 309 + dy + age * age * 108
      d(glint + '70', x, y, 1, 2 + age * 4)
    }
    return
  }
  if (vista === 'millrace') {
    for (let i = 0; i < W; i += 78) {
      d(cut, i, 0, 62, H)
      d(band, i + 1, 0, 5, H)
      for (let j = dy - 300; j < H; j += 75) {
        d(wall, i - 3, j, 68, 10)
        d(band, i, j + 2, 62, 2)
        d(cut, i + 6, j + 3, 4, 5)
      }
      const y = ((t * 61 + i * 2) % 403) - 33
      d(glint + '41', i + 14, y, 2, 26)
    }
    return
  }
  for (let row = -3; row <= (H + 44) / 151; row++) {
    const y = dy + row * 151
    if (y > H + 44 || y < -140) continue
    for (let i = -1; i < W / 99 + 6; i++) {
      const x = i * 99 + 23 * row - dx
      if (x < -70 || x > W + 70) continue
      const v = y
      d(wall, x - 49, v - 32, 100, 159)
      disk(band, x, v + 64, 38)
      d(band, x - 38, v + 64, 77, 50)
      disk(cut, x, v + 64, 34)
      d(cut, x - 34, v + 63, 69, 48)
      line(wall, x - 34, v + 66, x - 13, v + 38, 4)
      d(wall, x + 24, v + 53, 6, 58)
      d(band, x + 27, v + 53, 1, 58)
      if ((i + row) % 3 === 0) {
        const light = blend(band, glint, 0.65 + 0.35 * sin(t * 1.94 + i))
        d(wall, x - 9, v + 30, 1, 30)
        d(light, x - 11, v + 61, 5, 9)
        halo(b.ctx, x - 9, v + 65, 22, light)
      }
      d(cut, x - 49, v + 111, 100, 12)
      d(band, x - 39, v + 112, 78, 2)
      d(wall, x - 29, v + 122, 59, 2)
    }
  }
}

export function railCut(b, p, W, H, u, t, vista) {
  const mine = vista === 'ore' || vista === 'archive'
  const { d, line, ctx } = b
  if (mine || vista === 'beacon') galleries(b, p, W, H, u, t, false, vista)
  else {
    ridge(b, W, H, p.far, 187, 106, 253 * u, 137)
    ridge(b, W, H, p.mid, 212, 77, 492 * u, 817)
  }
  if (vista === 'archive') books(b, p, W, H, u, t)
  else if (vista === 'trestle' || vista === 'plans') highRail(b, p, W, H, u, t, vista)
  else if (mine) {
    for (let j = 0; j < 15; j++) {
      const x = j * 147 - round(930 * u)
      const h = 52 + 27 * sin(j * 4.83)
      hull(b, p.mid, [
        [x - 97, -1],
        [x + 108, -1],
        [x + 28, h * 0.51],
        [x + 4, h + 27],
        [x - 12, h],
        [x - 36, h * 0.48],
      ])
      hull(b, p.near, [
        [x - 71, -1],
        [x + 99, -1],
        [x + 31, h * 0.32],
        [x + 14, h * 0.87],
        [x - 12, h * 0.32],
      ])
      hull(b, p.near, [
        [x - 87, H],
        [x - 10, 182 + h * 0.35],
        [x + 23, 176 - h * 0.3],
        [x + 47, 188],
        [x + 120, H],
      ])
      if (j % 3 === 0) {
        waterfall(b, p, x + 10, h * 0.85, H, 11, t)
        halo(ctx, x + 15, 160, 32, p.light)
      }
    }
    // The loaded ore line runs uphill through the chasm opposite the cart.
    const cable = (x) => 86 - x * 0.036 + 13 * sin((x + u * 576) * 0.006)
    for (let x = 0; x < W; x++) d(p.near, x, cable(x), 1, 2)
    for (let i = 0; i < 14; i++) {
      const hook = round(i * 144 - 576 * u + ((t * 28) % 144))
      const x = hook + round(2.6 * sin(t * 1.86 + (hook + 576 * u) * 0.033))
      if (x < -34 || x > W + 34) continue
      const v = round(cable(hook))
      d(iron, hook - 4, v - 3, 9, 5)
      for (const side of [-1, 1]) line(p.near, hook, v, x + side * 12, v + 27, 2)
      hull(b, p.rim, [
        [x - 12, v + 27],
        [x - 6, v + 17],
        [x - 4, v + 21],
        [x + 4, v + 16],
        [x + 9, v + 26],
      ])
      hull(b, p.near, [
        [x - 15, v + 25],
        [x + 16, v + 25],
        [x + 10, v + 41],
        [x - 10, v + 41],
      ])
      d(p.mid, x - 10, v + 28, 19, 8)
      d(p.light, x - 13, v + 25, 27)
    }
  } else {
    const gold = blend(p.far, p.light, 0.5)
    const wall = blend(p.mid, p.near, 0.57)
    for (let j = 0; j < 22; j++) {
      const x = round(j * 80 - u * 711)
      const h = 122 - 40 * cos(j * 2.63)
      const w = 23 + round(9 * sin(j * 3.7))
      d(wall, x - w, h, w * 2, H - h)
      d(p.near, x + w - 5, h, 5, H - h)
      hull(b, wall, [
        [x - w, h],
        [x, h - 18],
        [x + w, h],
      ])
      d(p.near, x - w - 3, h, w * 2 + 6, 5)
      d(gold, x - w - 3, h, w * 2 + 6)
      for (let n = 0; n < 10; n++) {
        const v = h + 10 + n * 12
        d(p.near, x - w + 4, v, w * 2 - 8, 8)
        for (let k = -w + 6; k < w - 7; k += 10)
          if (sin(n * 2 + j + k) > 0.2) d(p.light + 'bc', x + k, v + 2, 5, 4)
      }
    }
    // One rotating beacon crosses the valley as the viaduct passes.
    const x = round(W * 0.5 + (0.53 - u) * 1280)
    const v = 65
    const a = sin(t * 1.23)
    hull(b, p.light + '38', [
      [x, v - 6],
      [x + 268 * a, v - 74],
      [x + 268 * a, v + 17],
      [x, v + 2],
    ])
    hull(b, p.near, [
      [x - 38, H],
      [x - 11, v],
      [x + 11, v],
      [x + 38, H],
    ])
    d(p.near, x - 18, v - 9, 36, 5)
    d(p.rim, x - 10, v - 4, 21, 11)
    d(p.light, x - 7, v - 3, 15, 8)
    halo(ctx, x, v, 37, p.light)
    d(p.near, x - 17, v + 7, 35, 7)
    d(p.far, x - 14, v + 10, 28, 2)
  }
}

export function shaft(b, W, H, p, u, t, vista) {
  const { d, line, ctx } = b
  const rise = round(u * shaftDepth)
  if (vista === 'signal') {
    ridge(b, W, H, p.far, 267 + u * 81, 161, 83, 713)
    ridge(b, W, H, p.mid, 312 + u * 212, 169, 0, 945)
    flight(b, p, W * 0.25 + sin(t * 0.2) * 70, 94 + u * 122, t)
    signal(b, p, W, u, t)
  } else {
    galleries(b, p, W, H, u, t, true, vista)
    liftWalls(b, W, H, p, u, t, vista)
  }
  for (const side of [-1, 1]) {
    const x = round(W * 0.5) + side * 94
    const dir = -side
    d(iron, x - 10, 0, 21, H)
    d(p.mid, x - 6, 0, 11, H)
    d(p.near, x - 3, 0, 6, H)
    d(p.rim, x + dir * 7, 0, 1, H)
    d(p.near, x + side * 42, 0, 2, H)
    for (let i = -1; i < H / 133 + 2; i++) {
      const y = i * 133 + (rise % 133)
      line(iron, x + side * 58, y - 39, x, y, 4)
      line(iron, x + side * 58, y + 39, x, y, 4)
      d(iron, x - 14, y - 7, 29, 15)
      d(p.mid, x - 13, y - 4, 27, 9)
      d(p.light, x - 3, y - 3, 7, 6)
      halo(ctx, x, y, 21, p.light)
      d(p.near, x + side * 52, y - 45, 11, 92)
    }
    const z = round(H + 112 - ((rise * 1.1) % (H + 224)))
    d(iron, x + side * 42 - 5, z - 39, 12, 78)
    d(p.mid, x + side * 42 - 3, z - 35, 8, 70)
    d(p.rim, x + side * 42 - 4, z - 27, 9, 2)
  }
}
