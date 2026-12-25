import { ink, plum, violet } from '../art/brush.js'

const strata = {
  den: [ink, '#394665', '#7789aa', '#cdeaff'],
  glade: [ink, '#263b41', '#3e6355', '#749562'],
  spring: [ink, '#21324a', '#305264', '#548384'],
  dial: [ink, '#472f46', '#794555', '#bc7260'],
  orbit: [ink, '#28264a', '#53537a', '#9886ae'],
  prism: [ink, '#28254a', '#544e81', '#9385bd'],
  caverns: [ink, '#222944', '#374575', '#7688b2'],
  mill: [ink, '#242644', plum, violet],
}

// Heights along each bank, sampled at 16-pixel intervals from left to right.
const ridges = {
  den: [1, 19, 30, 48, 57, 61, 60, 52, 45, 30, 21, 9, 1],
  glade: [1, 12, 26, 38, 49, 63, 71, 66, 48, 39, 22, 6, 1],
  spring: [1, 7, 26, 33, 64, 71, 66, 64, 66, 54, 29, 22, 1],
  dial: [1, 8, 12, 34, 43, 66, 68, 74, 90, 86, 37, 19, 1],
  orbit: [1, 27, 41, 106, 114, 72, 67, 58, 42, 44, 17, 9, 1],
  prism: [1, 14, 29, 20, 59, 84, 70, 102, 119, 54, 58, 26, 1],
  caverns: [1, 11, 53, 84, 89, 102, 100, 96, 74, 69, 32, 21, 1],
  mill: [1, 7, 26, 42, 68, 82, 84, 82, 75, 51, 33, 19, 1],
}

// A fissure in the rock widens to a walkable throat. The edge of the
// overhang catches light from the ground, even in the lower caverns.
export function cleft(b, x, y, kind, open = true) {
  const { d } = b
  const [, shade, face, light] = strata[kind] ?? strata.mill
  const height = kind === 'den' ? 43 : kind === 'caverns' ? 65 : 53
  for (let i = 1; i <= height; i++) {
    const a = i / height
    const width = Math.round(
      kind === 'den' ? 28 * Math.sqrt(1 - a * a) : 22 - 6 * a - 16 * Math.max(0, (a - 0.7) / 0.3),
    )
    const lean = kind === 'orbit' || kind === 'spring' ? -8 : 6
    const u = x + Math.round(lean * a + 2 * Math.sin(i * 0.19))
    if (!open) {
      d(ink, u, y - i, 2)
      if (i % 17 > 5) d(face, u + 2, y - i, 1)
      continue
    }
    const left = u - width
    d(shade, left - 6, y - i, 2 * width + 11)
    d(face, left - 5, y - i, 4)
    if (i > 16 && i % 13 > 2) d(light, left - 5, y - i, 1)
    d('#0a1025', left, y - i, 2 * width + 1)
    if (i < height - 7) d(ink, u + width - 4, y - i, 4)
  }
  if (!open) return
  for (let j = 0; j < 4; j++) {
    const w = 5 + j * 3
    d(j === 3 ? face : shade, x - w, y - 12 + 3 * j, w * 2, 2)
    d(j === 3 ? light : face, x - w, y - 12 + 3 * j, w)
  }
}

export function outcrop(b, x, ground, kind, active) {
  const { rock, d, line, rnd } = b
  const y = Math.round(ground(x))
  const colors = strata[kind]
  const ridge = ridges[kind]
  const snowy = kind === 'den'
  if (kind === 'glade') {
    for (const a of [-62, -43, 54]) b.pine(x + a, y - 16, 88 + rnd() * 40, '#172d37', '#436852')
  }
  // Keep the ridge and scree fixed when a passage is discovered. Each
  // section extends down the slope, including both sides of the millrace.
  for (let i = -96; i <= 96; i++) {
    const j = Math.min(11, Math.floor((i + 96) / 16))
    const h = ridge[j] + (ridge[j + 1] - ridge[j]) * ((i + 96 - j * 16) / 16)
    const u = x + i
    const foot = Math.round(ground(u))
    const v = Math.round(foot - h - rnd() * (snowy ? 1 : 3))
    const seam = Math.sin(i * 0.12) * 4 + Math.sin(i * 0.4) * 1.5
    d(ink, u, v, 1, foot - v)
    d(colors[1], u, v + 1, 1, Math.round(h * 0.83))
    d(colors[2], u, v + 1, 1, Math.max(1, h * 0.3 + seam))
    d(colors[3], u, v + 1, 1, snowy ? 7 + seam * 0.6 : 1 + rnd() * 2)
    if (h > 26) {
      d(colors[2], u, v + h * 0.57 + seam, 1, 3)
      d(ink, u, v + h * 0.67 + seam, 1, 1 + rnd() * 2)
    }
  }
  if (kind === 'glade') {
    for (const side of [-1, 1]) {
      const u = x + side * 36
      line(ink, u - 4, y - 83, u - 4, y - 31, 12)
      line('#623946', u - 2, y - 81, u - 2, y - 31, 8)
      for (const [a, h] of [
        [-11, 9],
        [5, 18],
        [29, 6],
      ]) {
        line(ink, u, y - 68, u + side * a, y - h, 7)
        line('#724348', u + 1, y - 68, u + side * a + 1, y - h, 4)
        line('#ac6653', u + 1, y - 68, u + side * a + 1, y - h)
      }
      for (const dx of [-11, 2, 17]) {
        const v = y - 74 - rnd() * 18
        b.disk('#203b3d', u + dx, v, 21, 15)
        b.disk('#467053', u + dx, v - 7, 18, 11)
        b.disk('#678755', u + dx - 3, v - 13, 11, 5)
      }
      b.hanging(u + 6, y - 74, 30)
    }
  }
  if (kind !== 'mill') cleft(b, x, y, kind, active)
  for (const side of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const u = x + side * (35 + j * 10)
      const v = Math.round(ground(u))
      const h = Math.round(6 + rnd() * (24 - j * 3))
      rock(u, v + 3, 7 + rnd() * 6, h + 3, colors)
      if (snowy) b.disk('#dbedff', u, v - h, 7, 3)
    }
  }
}
