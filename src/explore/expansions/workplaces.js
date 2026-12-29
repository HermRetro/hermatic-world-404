// Silhouette, small workshop, and the person who owns it share one key.
// Roof dimensions are measured up from the balcony, independent of its height.
import { wheel, lamp, note, bookcase, lineOf, flame, bag, crate } from '../life/craft.js'
import { halo } from '../scenery/light.js'
import { ring } from '../scenery/near/workshop.js'
const { cos, sin, round, abs, PI } = Math

export const roofs = {
  cinema: [126, 61, 'red', 'marquee'],
  diner: [124, 41, 'pine', 'coach'],
  ticket: [114, 68, 'red', 'hip'],
  moon: [127, 67, 'steel', 'barn'],
  orbit: [129, 93, 'iron', 'dome'],
  pump: [116, 62, 'iron', 'teeth'],
  assay: [96, 37, 'wood', 'salt'],
  silk: [134, 82, 'pine', 'cocoon'],
  barrel: [105, 72, 'steel', 'bell'],
  reed: [113, 98, 'grain', 'reed'],
  mosaic: [112, 67, 'iron', 'arch'],
  pilot: [125, 98, 'red', 'lantern'],
  scrim: [110, 65, 'shade', 'keel'],
  glassworks: [122, 76, 'wood', 'kiln'],
  press: [118, 55, 'red', 'books'],
}

function crescent(b, c, x, y, r) {
  b.disk(c.cloth, x, y, r)
  b.disk(c.dark, x + round(r * 0.41), y - round(r * 0.32), r - 2)
}
function petal(b, c, x, y, r, angle) {
  for (let i = 0; i < 8; i++) {
    const a = angle + (i * PI) / 4
    b.disk(i % 2 ? c.steel : c.red, x + cos(a) * r * 0.64, y + sin(a) * r * 0.64, r * 0.28)
  }
  b.disk(c.grain, x, y, r * 0.35)
  b.disk(c.light, x, y, r * 0.18)
}
function spool(b, c, x, y, r, angle) {
  b.disk(c.ink, x, y, r + 2)
  b.disk(c.steel, x, y, r)
  for (let i = 0; i < 5; i++) {
    const a = angle + i * PI * 0.4
    b.disk(c.dark, x + cos(a) * r * 0.62, y + sin(a) * r * 0.62, r * 0.245)
  }
  b.disk(c.grain, x, y, r * 0.18)
}
function jar(b, c, x, y, col, h = 24) {
  b.d(c.ink, x - 5, y - h, 11, h - 5)
  b.disk(c.ink, x, y - h * 0.4, 10, h * 0.43)
  b.disk(col, x, y - h * 0.4, 8, h * 0.35)
  b.d(col, x - 3, y - h + 2, 7, h * 0.55)
  b.d(c.rope, x - 5, y - h, 11, 3)
  b.d(c.cloth, x - 5, y - h * 0.48, 2, 4)
}
function lens(b, c, x, y, t, length) {
  const tilt = -0.57 + 0.21 * sin(t * 0.37)
  for (const [k, col] of [
    [18, c.ink],
    [14, c.grain],
    [8, c.wood],
  ]) {
    b.line(
      col,
      x - 17 * cos(tilt),
      y - 17 * sin(tilt),
      x + length * cos(tilt),
      y + length * sin(tilt),
      k,
    )
  }
  const a = x + length * cos(tilt),
    v = y + length * sin(tilt)
  b.line(c.ink, a - 6, v - 12, a + 6, v + 12, 7)
  b.line(c.ice, a - 4, v - 11, a + 6, v + 10, 3)
  b.disk(c.ink, x, y, 6)
  b.disk(c.rope, x, y, 4)
}
function harp(b, c, x, y, n, t) {
  for (let i = -n; i <= n; i++) {
    const u = x + 12 * i,
      l = 11 + abs(i) * 4
    b.d(c.rope, u, y, 1, l + 3)
    b.disk(c.grain, u, y + l, 4, 8)
    b.d(c.wood, u - 5, y + l + 5, 11, 3)
    b.disk(c.light, u + sin(t * 3 + i) * 2, y + l + 10, 2)
  }
}
function ribs(b, c, x, y, r) {
  for (let i = -3; i <= 3; i++) {
    const a = x + i * r * 0.29,
      h = r * (0.9 - 0.055 * i * i)
    b.line(c.ink, a, y, a + i * 4, y - h, 6)
    b.line(c.cloth, a, y - 2, a + i * 4, y - h, 3)
  }
  b.d(c.shade, x - r, y, r * 2, 5)
}

// Street signs are built into the wall or the ridge and leave both doors clear.
export function shopSign(b, c, p, r, v, t) {
  const { d, line, disk } = b
  const y = v - 74
  switch (p.plan) {
    case 'cinema':
      d(c.ink, -r + 4, -106, 2 * r - 8, 36)
      d(c.red, -r + 7, -103, 2 * r - 14, 30)
      for (let i = -9; i <= 9; i++)
        for (const k of [-100, -76])
          disk((i + 10 + Math.floor(t * 3)) % 4 ? c.grain : c.light, i * 12, k, 2)
      for (const i of [-1, 1]) spool(b, c, i * 20, y - 11, 19, t * 0.45)
      for (let i = -4; i <= 4; i++) d(c.cloth, 9 * i, -94 + abs(i), 6, 14 - abs(i) * 2)
      break
    case 'diner':
      for (let i = -7; i < 8; i++) d(i % 2 ? c.red : c.cloth, 15 * i - 7, -75, 15, 13 + 3 * cos(i * 2))
      for (const x of [-77, 77]) {
        disk(c.ink, x, -36, 23)
        disk(c.grain, x, -36, 19)
        disk(c.dark, x, -36, 15)
        jar(b, c, x, -23, c.ice)
      }
      break
    case 'ticket':
      d(c.ink, -r + 21, y - 78, 6, 86)
      line(c.grain, -r + 24, y - 71, -r + 56, y - 71 + 21 * sin(t * 0.5), 7)
      line(c.red, -r + 24, y - 71, -r + 43, y - 71 + 12 * sin(t * 0.5), 7)
      for (const k of [-1, 1]) for (let j = 0; j < 4; j++) d(c.grain, 67 * k - 17, -65 + 6 * j, 34, 2)
      break
    case 'moon':
      disk(c.ink, 0, y - 5, 29)
      disk(c.dark, 0, y - 5, 25)
      crescent(b, c, 0, y - 5, 20)
      for (const k of [-1, 1]) {
        jar(b, c, k * 56, -1, c.ice, 37)
        jar(b, c, k * 85, -1, c.steel, 28)
      }
      break
    case 'orbit':
      lens(b, c, 31, y - 67, t, 74)
      for (let i = 0; i < 3; i++) ring(b, c.rope, 0, -93, 22 + i * 8, 6 + i * 4, 0.3 * i)
      disk(c.light, 0, -93, 6)
      break
    case 'pump':
      for (const k of [-1, 1]) {
        d(c.ink, k * 49 - 8, -125, 16, 125)
        d(c.iron, k * 49 - 6, -124, 12, 124)
        for (let j = -116; j < 0; j += 24) d(c.steel, k * 49 - 9, j, 18, 4)
      }
      wheel(b, c, 0, -94, 19, t * 0.38)
      break
    case 'assay':
      for (const k of [-1, 1]) line(c.wood, k * 86, -112, k * 38, -12, 8)
      wheel(b, c, 0, y + 2, 22, t * 0.18)
      break
    case 'silk':
      lineOf(b, c.ice, -r, -97, r, -97, 13, 2)
      for (let i = -3; i <= 3; i++) {
        const x = i * 35,
          h = 16 - abs(i) * 3
        disk(c.pine, x, -80 + h, 9, 13)
        disk(c.rope, x - 1, -81 + h, 6, 10)
        d(c.cloth, x - 4, -83 + h, 7, 2)
      }
      break
    case 'barrel':
      harp(b, c, 0, -152, 6, t)
      break
    case 'reed':
      for (let i = -9; i <= 9; i++) {
        const x = i * 11
        line(c.wood, x, y - 3, x * 0.14, y - 90, 2)
        d(c.rope, x, y + 5, 3, 8 + sin(i * 2) * 4)
      }
      for (const k of [-1, 1]) for (let i = 0; i < 4; i++) d(c.wood, k * 64 - 20, -27 + i * 6, 39, 4)
      break
    case 'mosaic':
      for (const x of [-67, 67]) {
        disk(c.ink, x, -109, 35)
        ring(b, c.grain, x, -109, 30, 30)
        petal(b, c, x, -109, 27, 0)
      }
      break
    case 'pilot':
      d(c.ink, -22, y - 88, 45, 56)
      d(c.grain, -18, y - 85, 37, 47)
      d(c.dark, -15, y - 83, 31, 43)
      d(c.light, -14 + round(10 + 10 * sin(t * 0.54)), y - 81, 9, 39)
      d(c.ink, -29, y - 95, 58, 9)
      break
    case 'scrim':
      ribs(b, c, 0, y + 6, 63)
      break
    case 'glassworks':
      for (const k of [-1, 1]) {
        disk(c.ink, k * 68, -38, 28)
        disk(c.red, k * 68, -38, 22)
        flame(b, c, k * 68, -23, t)
      }
      break
    case 'press':
      for (let i = -3; i <= 3; i++) {
        d(c.cloth, i * 30 - 12, -118, 24, 32 + sin(t + i) * 2)
        d(c.ink, i * 30 - 9, -115, 18, 5)
        for (let j = 0; j < 4; j++) d(c.wood, i * 30 - 9, -107 + 5 * j, 15 + sin(j + i) * 3, 2)
      }
  }
}

// The work is visible from the threshold. The upper floor is used for
// storage, projection or drying, depending on what happens at the bench.
export function industry(b, c, p, x, y, t) {
  const { d, line, disk } = b
  const h = -p.levels[0].rise
  const side = p.side
  const bench = () => {
    for (const i of [-36, 36]) d(c.shade, x + i - 4, -34, 9, 34)
    d(c.ink, x - 51, -37, 103, 10)
    d(c.wood, x - 49, -36, 99, 5)
    d(c.grain, x - 48, -36, 97, 2)
  }
  switch (p.plan) {
    case 'cinema': {
      const u = -side * 72
      d(c.ink, u - 57, h - 93, 115, 82)
      d(c.steel, u - 54, h - 90, 109, 76)
      disk(c.cloth, u + 29, h - 65, 14)
      for (let i = 0; i < 108; i++)
        d(c.iron, u - 54 + i, h - 31 + sin(i * 0.05 + t) * 10, 1, 17 - sin(i * 0.05 + t) * 10)
      bench()
      d(c.iron, x - 23, -73, 47, 36)
      d(c.grain, x - 18, -67, 34, 5)
      for (let k of [-1, 1]) spool(b, c, x + k * 21, -85, 20, t * 0.8)
      d(c.ink, x - 42, -64, 20, 17)
      halo(b.ctx, x - 44, -55, 28 + 3 * sin(27 * t), c.light)
      break
    }
    case 'diner':
      bench()
      jar(b, c, x + 22, -37, c.ice)
      disk(c.cloth, x - 16, -39, 19, 3)
      for (let i = 0; i < 4; i++) disk(i % 2 ? c.grain : c.wood, x - 16, -43 - i * 4, 14, 3)
      for (let j = 0; j < 4; j++)
        disk(c.cloth + '78', x - 14 + sin(t * 2 + j) * 5, -60 - ((t * 10 + j * 7) % 29), 3, 2)
      for (const u of [-114, 89]) {
        d(c.red, u - 29, h - 33, 58, 22)
        d(c.wood, u - 31, h - 12, 62, 12)
      }
      break
    case 'ticket':
      bench()
      bookcase(b, c, x - 39, -37, 81, 64)
      for (let i = -1; i <= 1; i++) note(b, c, x + i * 23, -49)
      for (let i = -1; i <= 1; i++) {
        const u = i * 69
        disk(c.grain, u, h - 62, 22)
        disk(c.dark, u, h - 62, 19)
        line(c.cloth, u, h - 62, u + 12 * cos(i * 2), h - 62 + 12 * sin(i * 2), 3)
        line(c.light, u, h - 62, u + 16 * cos(t * 0.22), h - 62 + 16 * sin(t * 0.22), 2)
      }
      break
    case 'moon':
      bench()
      disk(c.ink, x, -48, 37, 15)
      disk(c.wood, x, -45, 33, 12)
      disk(c.cloth, x, -52, 31, 8)
      line(c.rope, x + 9, -51, x + 17 * sin(t), -87, 5)
      for (const u of [-119, -92, -68, 92]) jar(b, c, u, h, c.steel, 36 + (u % 13))
      break
    case 'orbit':
      bench()
      for (let i = 0; i < 4; i++) {
        const r = 17 + i * 11,
          a = t / (i + 2) + i
        ring(b, c.wood, x, -85, r, r * 0.69, 0.13)
        disk(i % 2 ? c.ice : c.red, x + cos(a) * r, -85 + sin(a) * r * 0.69, 3 + i)
      }
      disk(c.light, x, -85, 11)
      halo(b.ctx, x, -85, 39, c.light)
      line(c.wood, 54, h, 54, h - 39, 7)
      lens(b, c, 54, h - 40, t, 61)
      break
    case 'pump':
      for (const k of [-25, 25]) {
        const a = t * 1.5 + k / 16
        d(c.ink, x + k - 17, -79, 34, 79)
        d(c.iron, x + k - 14, -77, 28, 74)
        d(c.ice, x + k - 9, -39 + sin(a) * 17, 18, 11)
        line(c.rope, x + k, -36 + sin(a) * 17, x + k + 14 * cos(a), -100 + 14 * sin(a), 4)
        wheel(b, c, x + k, -100, 18, a)
      }
      for (let i = -2; i <= 1; i++) jar(b, c, i * 31, h, c.pine, 21 + 5 * i)
      break
    case 'assay': {
      const dy = sin(t * 0.83) * 7
      bench()
      d(c.wood, x - 2, -99, 5, 62)
      line(c.grain, x - 34, -88 + dy, x + 34, -88 - dy, 4)
      for (const k of [-1, 1]) {
        const u = x + k * 34,
          v = -63 - k * dy
        for (const n of [-11, 11]) line(c.rope, u, v - 25, u + n, v)
        disk(c.grain, u, v, 13, 4)
        disk(k > 0 ? c.steel : c.wood, u, v - 5, 8, 6)
      }
      crate(b, c, 65, h, 53, 38)
      bag(b, c, 96, h - 38, 11)
      break
    }
    case 'silk':
      bench()
      for (let i = -1; i <= 1; i++) {
        disk(c.pine, x + i * 29, -60, 15, 23)
        for (let j = 0; j < 6; j++) d(c.cloth, x + i * 29 - 10, -75 + j * 6, 21, 2)
      }
      for (let i = 0; i < 4; i++) {
        const a = t + i * 1.56,
          u = sin(a) * 101,
          v = h - 55 + cos(a * 2) * 17
        disk(c.rope, u, v, 2, 6)
        for (const k of [-1, 1]) disk(c.cloth, u + k * 5, v - 3, 2 + abs(cos(6 * t + i)) * 5, 5)
      }
      break
    case 'barrel':
      d(c.ink, x - 48, -135, 97, 7)
      harp(b, c, x, -129, 3, t)
      for (let i = -1; i <= 1; i++) {
        const u = x + i * 32
        d(c.wood, u - 13, -50, 27, 50)
        disk(c.iron, u, -49, 14, 5)
        disk(c.ice, u, -49, 10, 2)
        d(c.steel, u - 13, -18, 27, 5)
        disk(c.ice, u, -94 + ((t * 49 + i * 12 + 45) % 45), 1, 3)
      }
      harp(b, c, 0, h - 92, 9, t)
      break
    case 'reed':
      bench()
      for (let i = -5; i <= 5; i++) line(c.grain, x + i * 6, -37, x + i * 8, -81 + sin(i * 2) * 6, 3)
      for (let j = 0; j < 6; j++) d(j % 2 ? c.wood : c.rope, x - 34, -44 - 4 * j, 69, 3)
      for (let u = -114; u < 125; u += 38) {
        if (abs(u + 48) < 38) continue
        d(c.pine, u - 12, h - 20, 25, 20)
        d(c.grain, u - 14, h - 22, 29, 4)
        lineOf(b, c.rope, u - 12, h - 20, u + 12, h - 20, -13, 2)
      }
      break
    case 'mosaic':
      bench()
      for (let i = -4; i <= 4; i++)
        for (let j = 0; j < 4; j++)
          d([c.ice, c.grain, c.red, c.pine][(i + j + 4) % 4], x + 9 * i, -46 - j * 10, 8, 8)
      for (const u of [-99, 0, 99]) {
        disk(c.ink, u, h - 51, 41)
        petal(b, c, u, h - 51, 38, t * 0.05)
      }
      break
    case 'pilot':
      bench()
      lamp(b, c, x, -68)
      halo(b.ctx, x, -68, 48 + sin(t * 2) * 5, c.light)
      for (const k of [-1, 1]) jar(b, c, x + k * 33, -37, c.grain, 31)
      ribs(b, c, -83, h - 5, 37)
      break
    case 'scrim':
      bench()
      ribs(b, c, x, -40, 41)
      for (let i = -5; i <= 5; i++) disk(c.cloth, i * 21, h - 49 + 11 * cos(i * 0.6), 11 - abs(i), 8)
      for (let i = -3; i <= 3; i++) line(c.ice, i * 21, h - 49 + 11 * cos(i * 0.6), i * 17, h - 18, 3)
      break
    case 'glassworks':
      disk(c.ink, x, -49, 49)
      d(c.ink, x - 49, -50, 99, 50)
      disk(c.wood, x, -50, 43)
      d(c.wood, x - 43, -50, 87, 50)
      disk(c.dark, x, -41, 31)
      flame(b, c, x, -19, t)
      halo(b.ctx, x, -39, 62, c.red)
      for (let i = -3; i <= 4; i++)
        jar(b, c, 50 + i * 22, h, [c.sage, c.ice, c.red][(i + 6) % 3], 35 + 12 * sin(i * 4))
      break
    case 'press':
      bench()
      d(c.ink, x - 43, -111, 87, 12)
      for (const k of [-35, 35]) d(c.wood, x + k - 5, -102, 10, 68)
      wheel(b, c, x, -95, 19, t * 0.8)
      d(c.cloth, x - 29, -46, 58, 7)
      d(c.iron, x - 29, -71 + sin(t * 1.6) * 14, 58, 11)
      bookcase(b, c, -130, h, 102, 69)
  }
}

// At street height the roof is often out of view. Build the storefront out
// to the road, using its actual curve for piers and stepped foundations.
export function frontageDetail(b, c, p, r, high) {
  const { d, disk, line } = b
  const foot = (x) => Math.max(0, round(p.site.floor.surface(p.x + x) - p.y))
  function base(a, z, y, col) {
    for (let x = a; x <= z; x++) {
      const bottom = foot(x)
      d(c.ink, x, y, 1, bottom - y + 2)
      if (x > a + 2 && x < z - 2) d((x - a) % 21 < 2 ? c.dark : col, x, y + 4, 1, -y - 4)
      if (bottom > 0) d(c.shade, x, 0, 1, bottom)
    }
  }
  function arch(x, y, w, h, color) {
    for (let i = -w; i <= w; i++) {
      const top = y - round(h * Math.sqrt(1 - (i / w) ** 2))
      d(c.ink, x + i, top, 1, -top)
      if (abs(i) < w - 3) d(color, x + i, top + 3, 1, -top - 3)
      if (abs(i) < w - 10) d(c.dark, x + i, top + 13, 1, -top - 13)
    }
  }
  function pane(x, y, w, h) {
    d(c.ink, x - w - 4, y - h - 4, 2 * w + 8, h + 8)
    d(c.wood, x - w - 2, y - h - 2, 2 * w + 4, h + 4)
    d(c.grain, x - w, y - h, 2 * w, h)
    d(c.cloth, x - w, y - h, 2 * w, h * 0.49)
    for (let i = -w + 9; i < w; i += 11) d(c.dark, x + i, y - h, 2, h)
    d(c.ink, x - w, y - h * 0.51, 2 * w, 2)
    d(c.shade, x - w - 6, y + 1, w * 2 + 12, 5)
  }
  function awning(a, z, y, col, depth) {
    const w = (z - a) / 9
    d(c.ink, a - 3, y - 3, z - a + 6, depth + 5)
    for (let j = 0; j < 9; j++) {
      const u = round(a + j * w)
      d(j % 2 ? col : c.wood, u, y, Math.ceil(w), depth)
      d(j % 2 ? c.grain : c.rope, u, y + depth - 4, Math.ceil(w), 5)
      disk(c.shade, u + w * 0.5, y + depth + 2, w * 0.5, 4)
    }
  }
  function chimney(x, y) {
    d(c.ink, x - 15, y, 31, foot(x) - y)
    d(c.iron, x - 12, y + 3, 25, -y - 3)
    d(c.steel, x - 10, y + 3, 4, -y - 3)
    for (let i = y; i < -10; i += 29) d(c.shade, x - 16, i, 33, 5)
    d(c.wood, x - 18, y - 5, 37, 10)
    d(c.grain, x - 18, y - 5, 37, 2)
  }
  switch (p.plan) {
    case 'cinema':
      for (const k of [-1, 1]) {
        const u = k * 112
        d(c.ink, u - 18, high - 44, 37, 44 - high + foot(u))
        d(c.shade, u - 15, high - 41, 31, 41 - high)
        for (let j = -1; j <= 1; j++) d(j ? c.grain : c.red, u + j * 9 - 2, high - 39, 5, 30 - high)
        d(c.rope, u - 18, high - 46, 37, 4)
        d(c.ink, k * 68 - 19, -66, 38, 57)
        d(c.red, k * 68 - 16, -63, 32, 51)
        disk(c.grain, k * 68, -43, 11)
        line(c.dark, k * 68 - 12, -21, k * 68 + 11, -37, 5)
      }
      arch(0, -41, 44, 35, c.wood)
      break
    case 'diner':
      base(-153, 153, -138, c.iron)
      for (const k of [-1, 1]) {
        pane(k * 79, -83, 37, 39)
        for (let i = 0; i < 5; i++) d(c.steel, 111 * k - 12, -57 + i * 8, 24, 3)
        d(c.red, k * 145 - 5, -134, 9, 134)
      }
      break
    case 'ticket':
      base(-147, 147, -136, c.shade)
      for (const k of [-1, 1]) {
        pane(k * 82, -29, 35, 68)
        d(c.ink, k * 82 - 43, -35, 86, 8)
        d(c.grain, k * 82 - 42, -35, 84, 2)
        d(c.wood, k * 134 - 5, -136, 10, 135)
      }
      awning(-162, 162, -145, c.red, 28)
      break
    case 'moon':
      for (let i = -4; i <= 4; i++) line(c.wood, i * 26, high + 9, i * 17, -71, 6)
      arch(0, -23, 42, 65, c.iron)
      break
    case 'orbit':
      base(-137, 137, -90, c.iron)
      for (const k of [-1, 1]) {
        arch(k * 80, -43, 40, 77, c.steel)
        pane(k * 80, -26, 20, 47)
        disk(c.grain, k * 80, -93, 5)
      }
      break
    case 'pump':
      for (const k of [-1, 1]) {
        chimney(129 * k, high - 46 + (k < 0 ? 49 : 0))
        d(c.ink, k * 89 - 38, -121, 76, 19)
        d(c.steel, k * 89 - 34, -117, 68, 10)
        disk(c.dark, k * 96, -51, 27)
        disk(c.ice, k * 96, -51, 20)
        line(c.ink, k * 96, -51, k * 96 + 9, -64, 2)
      }
      break
    case 'assay':
      base(84, 163, -65, c.wood)
      awning(79, 171, -79, c.iron, 12)
      pane(125, -30, 23, 26)
      for (let i = 0; i < 3; i++) bag(b, c, 95 + 21 * i, -2, 10)
      break
    case 'silk':
      for (const k of [-1, 1]) {
        arch(k * 78, -51, 50, 58, c.pine)
        pane(k * 78, -22, 27, 38)
        for (let i = 0; i < 8; i++) disk(c.pine, k * 82 + 9 * i - 31, -10, 9, 11)
      }
      break
    case 'barrel':
      for (const k of [-1, 1]) {
        base(95 * k - 38, 95 * k + 38, -82, c.wood)
        disk(c.ink, k * 95, -80, 39, 9)
        disk(c.ice, k * 95, -80, 36, 6)
        for (let i = -71; i < 0; i += 28) d(c.steel, k * 95 - 38, i, 76, 5)
      }
      break
    case 'reed':
      base(-136, 137, -92, c.pine)
      // Reed bundles are lashed to the uprights above the wet plinth.
      for (let u = -133; u < 134; u += 4) {
        const end = foot(u)
        d(c.mortar + '52', u, -87, 1, 87 + end)
        d(c.recess, u, -10, 4, 10 + end)
      }
      for (const k of [-1, 1]) {
        for (const j of [39, 122]) {
          const x = k * j
          d(c.mortar, x - 5, -89, 11, 89 + foot(x))
          d(c.shade, x - 3, -89, 7, 88 + foot(x))
          d(c.wood, x - 2, -89, 2, 88 + foot(x))
          for (const a of [-76, -19]) for (let v = 0; v < 3; v++) d(c.grain, x - 5, a + v * 3, 10, 1)
        }
        pane(k * 75, -42, 27, 30)
        for (let j = 0; j < 3; j++) d(c.shade, k * 75 - 24, -32 + j * 5, 49, 3)
      }
      for (let i = -157; i <= 157; i++) {
        const y = -92 - round((157 - abs(i)) * 0.31) + round(sin(i * 0.28) * 1.5)
        d(c.ink, i, y - 4, 1, 22)
        d(i % 5 ? c.wood : c.grain, i, y, 1, 16 + round(2 * sin(i * 3)))
        d(c.rope, i, y + 3, 1, 4)
      }
      break
    case 'mosaic':
      for (const k of [-1, 1]) arch(k * 67, -68, 45, 96, c.iron)
      for (let j = 0; j < 6; j++) for (const k of [-1, 1]) d(c.steel, k * 119 - 12, -34 * j - 31, 25, 29)
      arch(0, -29, 37, 54, c.wood)
      break
    case 'pilot':
      base(-150, 150, -106, c.shade)
      for (const k of [-1, 1]) {
        pane(86 * k, -30, 34, 51)
        line(c.ink, k * 37, high, k * 149, -101, 14)
        line(c.red, k * 37, high, k * 149, -101, 9)
        d(c.iron, k * 140 - 5, -104, 10, 104)
        disk(c.ink, 50 * k, -64, 12)
        disk(c.light, 50 * k, -64, 7, 9)
      }
      break
    case 'scrim':
      arch(0, -39, 106, 82, c.iron)
      for (const k of [-1, 1]) {
        for (let i = 0; i < 3; i++)
          line(c.rope, k * (48 + i * 23), -4, k * (40 + i * 17), -88 + i * 8, 5)
        pane(k * 77, -25, 21, 26)
      }
      break
    case 'glassworks':
      chimney(127, high - 94)
      chimney(-128, high - 64)
      for (const k of [-1, 1]) {
        arch(68 * k, -48, 40, 82, c.wood)
        for (let i = -2; i <= 2; i++) d(c.red, k * 68 + 7 * i, -99, 3, 23)
      }
      break
    case 'press':
      base(-155, 112, -132, c.iron)
      awning(-162, 122, -151, c.red, 19)
      pane(-91, -30, 39, 40)
      for (let j = 0; j < 7; j++) d(j % 2 ? c.rope : c.wood, 52 + j, -8 - j * 7, 45, 6)
  }
}
