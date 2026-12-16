import { ink, plum, violet } from '../../../brush.js'
import { glass, foundation, glow, spark } from './details.js'

const tide = 145
const shadow = '#14263e',
  wall = '#254061',
  face = '#38627a',
  edge = '#64949b'
const R = Math.round
const S = Math.sin

export function skyline(b, f) {
  const { d, rnd } = b
  for (let layer = 0; layer < 2; layer++) {
    const color = layer ? (f.night ? '#1a2847' : '#353b5f') : f.night ? '#373d60' : '#745473'
    for (let x = -15; x < f.W; x += 19 + R(rnd() * 37)) {
      const top = 90 + layer * 37 + R(33 * S(x / 78) + 20 * S(x / 28) + rnd() * 21)
      const w = R(9 + rnd() * 15)
      d(color, x - w, top, 2 * w + 1, f.H - top)
      if (rnd() < 0.32) {
        const spire = R(21 + rnd() * 60)
        for (let j = 0; j < spire; j++) {
          const half = R(w * (j / spire) ** 1.6)
          d(color, x - half, top - spire + j, 2 * half + 1)
        }
        d(color, x - 1, top - spire - 9, 3, 15)
      } else for (let j = -w; j < w; j += 7) d(color, x + j, top - 4, 4, 4)
      for (let k = 0; k < 4; k++)
        for (let i = -w + 4; i < w - 2; i += 6)
          d(layer ? '#202743' : '#443856', x + i, top + 8 + k * 17, 2, 8)
    }
  }
  d(f.night ? '#103049b8' : '#285371c8', 0, tide, f.W, f.H - tide)
  for (let j = 1; j < 6; j++) d('#10274324', 0, tide + j * 13, f.W, f.H - tide - j * 13)
  for (let x = 0; x < f.W; x += 47 + R(rnd() * 110)) {
    const length = 35 + rnd() * 128
    const width = 4 + rnd() * 27
    for (let j = 0; j < length; j++) {
      const left = x - j * 0.36
      d('#85efde0b', left, tide + j, width + j * 0.09)
      d('#c8f5e111', left + width + 7, tide + j, 3)
    }
  }
  for (let j = 0; j < 440; j++) d('#7de7dc59', rnd() * f.W, tide + rnd() * 107, 1 + rnd() * 1.35)
}

function buttress({ d, rnd }, x, y, h, w) {
  for (let j = 0; j < h; j += 9) {
    const a = x - w,
      b = y - j - 9
    d(ink, a, b, 2 * w, 11)
    d(wall, a + 1, b + 1, 2 * w - 2, 8)
    d(face, a + 1, b + 1, w, 7)
    d(edge, a + 1, b + 1, 2, 7)
    d('#568296', a + 3 + rnd() * 3, b + 2, rnd() * 4)
  }
  for (const j of [0, h]) {
    d(ink, x - w - 4, y - j - 3, 2 * w + 8, 9)
    d(face, x - w - 3, y - j - 2, 2 * w + 6, 4)
    d(edge, x - w - 3, y - j - 2, 2 * w + 5)
  }
}

function weeds({ d, rnd }, x, y, len) {
  let lean = rnd() * 3
  for (let j = 0; j < len; j++) {
    const left = x + S(lean + j * 0.21) * 2
    d('#1d4656', left, y + j, 2)
    if (j % 4 === 0) {
      const sign = j % 8 === 0 ? 1 : -1
      d('#288283', left + sign * 2, y + j, 3, 2)
      d('#5acbad', left + sign * 2, y + j + 1, 2)
    }
  }
}

// The two sides of a lancet meet at a point. Leave the central opening
// untouched so the water and distant skyline show through.
function span(b, x, base, w, h, broken = false) {
  const { d, rnd } = b
  for (let j = -w; j <= w; j++) {
    if (broken && j > -17 && j < 8) continue
    const u = Math.abs(j) / w
    const y = R(base - h * Math.sqrt(1 - u * 0.64 - u * u * 0.36))
    const depth = R(11 + u * 6)
    d(ink, x + j, y, 1, depth + 3)
    d(j % 11 === 0 ? shadow : wall, x + j, y + 1, 1, depth - 1)
    d(face, x + j, y + 1, 1, 4)
    d(edge, x + j, y)
    if (rnd() < 0.06) weeds(b, x + j, y + depth, 4 + rnd() * 25)
  }
  if (!broken) {
    d(ink, x - 6, base - h - 6, 13, 23)
    d(face, x - 5, base - h - 5, 11, 21)
    d(edge, x - 4, base - h - 3, 9, 2)
    spark(b, x, base - h + 6, glass)
  }
}

function lancet({ d }, x, base, width, h, lit) {
  for (let i = -width; i <= width; i++) {
    const height = h - R((Math.abs(i) / width) ** 1.5 * h * 0.43)
    d(ink, x + i, base - height, 1, height)
    if (Math.abs(i) < width - 1) {
      d(lit ? '#52bcbf' : '#24415d', x + i, base - height + 3, 1, height - 5)
      d(lit ? '#c1ffdc' : face, x + i, base - height + 3, 1, 6)
    }
  }
  d(shadow, x - 1, base - h + 4, 2, h - 5)
  d(shadow, x - width, base - h * 0.58, 2 * width)
}

function bellTower(b, x, y, lit) {
  const { d, disk, line } = b
  d(ink, x - 41, y - 141, 83, 145)
  d(shadow, x - 38, y - 139, 77, 140)
  for (let i = 0; i < 14; i++) {
    const bx = x - 38 + (i % 2) * 5
    for (let j = 0; j < 4; j++) d('#1d3654', bx + j * 18, y - 137 + i * 10, 17, 9)
  }
  for (const side of [-1, 1]) {
    const a = x + side * 38
    buttress(b, a, y, 148, 9)
    for (let i = 0; i < 43; i++) {
      const half = Math.max(1, R(12 * (i / 43) ** 1.8))
      d(ink, a - half, y - 193 + i, half * 2 + 1)
      d(violet, a - half + 1, y - 193 + i, half)
    }
    d('#bba0aa', a, y - 197, 1, 42)
    lancet(b, x + side * 23, y - 98, 6, 34, lit)
    lancet(b, x + side * 23, y - 7, 6, 30, lit)
    weeds(b, a - 2, y - 97, 47)
  }
  for (let j = -34; j <= 34; j++) {
    const h = R(43 - Math.abs(j) * 1.23)
    d(ink, x + j, y - 139 - h, 1, h + 5)
    d(plum, x + j, y - 138 - h, 1, h + 3)
    d('#79799a', x + j, y - 139 - h, 1, 3)
  }
  lancet(b, x, y - 97, 10, 57, lit)
  d(ink, x - 48, y - 97, 97, 7)
  d(violet, x - 48, y - 96, 97, 4)
  d(edge, x - 48, y - 96, 97)
  const cy = y - 61
  for (const [r, c] of [
    [30, ink],
    [28, face],
    [26, shadow],
    [24, wall],
    [20, ink],
  ])
    disk(c, x, cy, r)
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6
    const dx = Math.cos(angle),
      dy = S(angle)
    const a = x + dx * 16,
      h = cy + dy * 16
    disk(lit ? '#71ddcc' : face, a, h, 4)
    disk(lit ? '#367fa0' : shadow, a, h, 2)
    line(lit ? glass : edge, x + dx * 22, cy + dy * 22, x + dx * 26, cy + dy * 26)
  }
  disk(lit ? '#64cfda' : wall, x, cy, 10)
  if (lit) {
    disk('#b2fff0', x - 2, cy - 2, 7)
    disk('#f7fff1', x - 4, cy - 4, 3)
    glow(b, x, cy, 46, '#65ebec')
  }
  lancet(b, x, y, 11, 29, lit)
}

export function cathedral(b, f) {
  const { d, rock, rnd } = b
  // Match each arch's springing line to a capital. The column below
  // terminates in solid stone even on the deepest part of the seabed.
  for (const [x, cap, w] of [
    [36, 153, 13],
    [217, 153, 16],
    [406, 177, 12],
    [626, 179, 15],
    [802, 179, 15],
    [940, 231, 12],
    [1257, 166, 16],
    [1408, 166, 12],
  ]) {
    const base = Math.round(f.ground(x)) + 11
    buttress(b, x, base, base - cap, w)
    weeds(b, x - 8, cap + 4, 25)
  }
  span(b, 126, 153, 91, 76)
  span(b, 311, 177, 94, 70, true)
  span(b, 714, 179, 88, 62)
  span(b, 1333, 166, 76, 71, true)
  for (const x of [22, 88, 173, 245, 361, 442, 490, 557, 666, 793, 920, 1001, 1051, 1196, 1230, 1383]) {
    const y = f.ground(x)
    const radius = 8 + rnd() * 21
    foundation(b, f.ground, x, Math.round(radius), y + 3)
    rock(x, y + 4, radius, 7 + rnd() * 26, [ink, shadow, wall, face])
    for (let j = 0; j < 11; j++) {
      const bx = x + rnd() * 28 - 14
      const stem = f.ground(bx)
      const height = 4 + rnd() * 28
      for (let k = 0; k < height; k++) {
        d(j % 2 ? '#318481' : '#1e5c66', bx + 2 * S(k * 0.25 + j), stem - k, 2)
        if (k > height - 2) d(j % 2 ? glass : '#69b5a2', bx + 2 * S(k * 0.25 + j), stem - k)
      }
    }
  }
  for (const x of [70, 255, 392, 463, 536, 667, 774, 916, 1187, 1350]) {
    const y = f.ground(x)
    for (let j = 0; j < 3; j++) {
      const a = x + j * 4,
        top = y - 6 - R(rnd() * 11)
      b.line('#7fbfbc', a, f.ground(a), a - 1, top)
      b.disk('#47869a', a - 1, top, 5, 2)
      b.disk(glass, a - 1, top - 1, 3, 1)
    }
    glow(b, x + 3, y - 10, 18, '#74efdb')
  }
  foundation(b, f.ground, 1120, 47, f.ground(1120) - 1)
  bellTower(b, 1120, f.ground(1120), f.restored)
  d('#10496042', 0, tide, f.W, f.H - tide)
  for (let j = 0; j < 5; j++) {
    d('#98e4de14', 0, tide + j * 2, f.W)
    for (let i = 0; i < 100; i++)
      d('#b6fce87a', rnd() * f.W, tide + j * 2 + R(rnd() * 3), 1 + rnd() * (26 - j * 4))
  }
}

export function bubbles({ d }, f) {
  const { ox, t, W } = f
  for (const vent of [57, 207, 368, 516, 637, 803, 952, 1120, 1264, 1390]) {
    const x = vent - ox
    if (x < -16 || x > W + 16) continue
    const pearl = vent === 1120 && f.restored
    const base = f.ground(vent) - (pearl ? 61 : 4)
    for (let j = 0; j < (pearl ? 9 : 5); j++) {
      const a = (t * 0.25 + vent * 0.054 + j * 0.217) % 1
      const bx = x + S(a * 11 + j) * 5 + S(j) * 6
      const by = base - (base - tide) * a
      const color = pearl ? '#d4fff1' : '#86d6da99'
      if (j % 3 === 0 || pearl) {
        d(color, bx - 1, by - 2, 3)
        d(color, bx - 2, by - 1, 1, 3)
        d(color, bx - 1, by + 2, 3)
        d(color, bx + 2, by - 1, 1, 3)
        d('#d9fff9', bx - 1, by - 1)
      } else d(color, bx, by, 1, 2)
    }
  }
  for (let j = 0; j < W; j += 26) d('#cefff79f', j, tide + S(j + t * 2) * 2, 7 + 5 * S(t + j))
}
