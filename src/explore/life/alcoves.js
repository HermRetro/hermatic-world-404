import { woodcut } from '../scenery/woodcut.js'
import { halo } from '../scenery/light.js'
import { bookcase, lineOf, note, wheel } from './craft.js'
import { folded, jar, tuft, furnishing } from './fittings.js'
import { panelProgress, canUncover } from './household.js'

const { round, sin, cos, abs, sign } = Math

// Paint each discovery facing right. Left-hand rooms turn the whole pair of
// stamps around. The seam is also the solid boundary used by the walker.
function behind(b, c, kind, w, h, x) {
  const { d, disk, line } = b
  d(c.ink, 0, -h, w, h)
  for (let i = 6; i < w - 3; i += 13) d(c.dark, i, 8 - h, 12, h - 12)
  if (kind === 'shelves') {
    // A scribe has been piecing together the missing endpapers.
    for (let i = 0; i < 6; i++) {
      const u = 19 + i * 21,
        v = -83 + round(6 * cos(i * 8))
      d(c.rope, u, v, 17, 26)
      for (let j = 0; j < 4; j++) d(c.wood, u + 3, v + 4 + 4 * j, 5 + b.rnd() * 7)
      disk(c.red, u + 9, v + 1, 2)
    }
    folded(b, c, 111, 0, 35, c.wood)
    jar(b, c, 36, 0, c.iron, 10)
    line(c.steel, 36, -7, 23, -39, 2)
    line(c.rope, 30, -25, 22, -37, 4)
  } else if (kind === 'silk') {
    furnishing(b, c, 12, 58, -69, 69, 'rack')
    for (const x of [84, 106]) {
      line(c.grain, x, -h, x, -65, 1)
      disk(c.wood, x, -56, 9, 14)
      disk(c.rope, x, -56, 5, 10)
    }
  } else if (kind === 'clock') {
    // A half-assembled bird, driven by clockwork.
    wheel(b, c, 46, -48, 28)
    wheel(b, c, 89, -72, 19)
    disk(c.wood, 122, -47, 18, 12)
    disk(c.grain, 128, -62, 10)
    disk(c.ink, 131, -63, 2)
    d(c.rope, 136, -62, 9, 3)
    for (let i = 0; i < 3; i++) line(c.red, 119, -51 + i * 3, 95, -49 + i * 7, 3)
    for (const u of [117, 127]) line(c.steel, u, -39, u - 4, 0, 3)
    line(c.wood, 46, -48, 46, 0, 3)
  } else if (kind === 'roots') {
    for (const u of [24, 56, 133, 154]) {
      const r = 12 + (u % 10),
        v = -21 - 3 * (u % 13)
      d(c.pine, u - 3, v, 6, -v)
      disk(c.sage, u, v, r, 12)
      disk(c.pine, u, v + 5, r, 5)
      disk(c.ice, u - 4, v - 6, 3)
    }
    tuft(b, c, x - 19, 0, 11)
    halo(b.ctx, x, -18, 74, '#78ffba')
  } else if (kind === 'paper') {
    // The same fold repeated at three scales.
    for (const [a, v, r] of [
      [25, -66, 12],
      [81, -79, 22],
      [109, -35, 17],
    ]) {
      for (const q of [-1, 1]) {
        line(c.ice, a, v, a + q * r, v - r * 0.6, 2)
        line(c.steel, a, v + 5, a + q * r, v - r * 0.6)
      }
      line(c.steel, a, v, a, v + 5)
    }
  } else if (kind === 'steam') {
    for (let i = 0; i < 7; i++) {
      const radius = 62 - i * 7
      disk(i % 2 ? c.iron : c.steel, 72, -30, radius, radius * 0.91)
    }
    d(c.pine, 5, -20, w - 9, 20)
    for (let i = 0; i < 10; i++) d(c.ice, 9 + i * 11, -19 + (i % 4), 8)
    for (const u of [23, 111]) tuft(b, c, u, 0, 21)
  } else if (kind === 'velvet') {
    for (const u of [34, 127]) {
      disk(c.wood, u, -57, 24, 33)
      disk(c.iron, u, -57, 21, 30)
      for (let i = -2; i <= 2; i++) disk(c.cloth, u + 21, -57 + i * 11, 2)
    }
    for (const u of [24, 128]) wheel(b, c, u, -16, 14)
    note(b, c, x, -65)
  } else if (kind === 'reeds') {
    lineOf(b, c.wood, 9, -84, w - 8, -87, 20, 2)
    for (let i = 0; i < 7; i++) {
      const f = (i + 0.5) / 7,
        u = 9 + f * (w - 17),
        v = -84 - 3 * f + 80 * f * (1 - f)
      d(c.rope, u, v, 2, 17)
      disk(i % 3 ? c.red : c.sage, u, v + 18, 5, 10)
      d(c.cloth, u - 4, v + 13, 9, 3)
    }
    folded(b, c, 16, 0, 32, c.pine)
  }
  // Keep a shallow pool of light even after the keepsake has gone.
  disk(c.ink, x, -3, 25, 3)
  halo(b.ctx, x, -20, 50, c.grain)
}

function front(b, c, kind, w, h) {
  const { d, disk, line } = b
  d(c.ink, 0, -h, w, h)
  switch (kind) {
    case 'shelves':
      for (let u = 0; u < 2; u++) bookcase(b, c, u * 80 + 4, -4, 75, 91)
      d(c.wood, 3, -101, w - 5, 5)
      d(c.grain, 3, -100, w - 5, 1)
      line(c.red, 15, -43, 22, -57, 5)
      break
    case 'silk':
    case 'velvet':
      for (let x = 0; x < w; x++) {
        const col = kind === 'silk' ? c.pine : c.red
        const f = sin(x * 0.3)
        const v = round(5 + f * 3)
        d(f < -0.6 ? c.shade : col, x, -h, 1, h - v)
        if (f < 0) d(c.ink + '60', x, -h, 1, h - v)
        if (f > 0.9) d(c.cloth + '40', x, -h, 1, h - v)
        d(c.grain, x, -v - 7, 1, 2)
        d(c.rope, x, -v - 4, 1, 1)
      }
      if (kind === 'velvet') {
        for (let i = 0; i < 3; i++) {
          const u = i * 52
          for (let j = 0; j < 13; j++) lineOf(b, c.shade, u, -h + j, u + 52, -h + j, 19, 3)
          lineOf(b, c.grain, u, -h + 13, u + 52, -h + 13, 19, 2)
        }
      } else
        for (let i = 0; i < 5; i++) {
          const x = 14 + i * 26
          for (const q of [-1, 1]) for (const s of [-1, 1]) line(c.rope, x, -50 + 11 * q, x + s * 7, -50)
        }
      break
    case 'reeds':
      for (let i = 1; i < w; i += 5) {
        d(i % 3 ? c.wood : c.sage, i, -h + 1, 4, h - 3)
        d(c.rope, i, -h + 2, 1, h - 6)
      }
      for (const y of [-87, -79, -34, -15, -10]) d(c.pine, 0, y, w, 3)
      break
    case 'clock':
      furnishing(b, c, 0, 59, -101, 101, 'case')
      furnishing(b, c, 57, w, -99, 99, 'drawers')
      break
    case 'roots':
      for (let i = 0; i < 12; i++) {
        let u = i * 15
        for (let j = 0; j < h; j += 4) {
          const v = i * 15 + 8 * sin(i * 13 + j * 0.073)
          line(c.dark, u, j - h, v, j - h + 5, 18)
          line(i % 2 ? c.pine : c.iron, u, j - h, v, j - h + 5, 12)
          line(c.sage + '70', u - 4, j - h, v - 4, j - h + 5, 2)
          if (b.rnd() < 0.05) disk(c.sage, v - 4, j - h, 2)
          u = v
        }
      }
      break
    case 'steam':
      for (let i = 0; i < w; i += 17) {
        d(c.iron, i, -h, 16, h)
        d(c.steel, i, -h, 2, h)
        for (let y = -h + 10; y < 0; y += 16) d(c.dark, i, y, 16, 2)
      }
      for (const y of [-96, -27]) d(c.steel, 0, y, w, 5)
      wheel(b, c, 44, -57, 21)
      break
    case 'paper':
      for (let i = 0; i < w; i += 17) {
        d(i % 2 ? c.iron : '#2d4973', i, -h, 17, h)
        d(c.steel, i, -h, 1, h)
      }
      for (let i = 0; i < 3; i++) {
        const a = 16 + i * 35,
          v = -45 - i * 10
        d(c.steel, a, v, 30, -v - 14)
        d(c.iron, a + 1, v + 1, 28, -v - 16)
        line(c.ice, a, v, a + 15, v - 16)
        line(c.ice, a + 15, v - 16, a + 30, v)
        for (let q = 0; q < 2; q++) d(c.steel, a + 6 + q * 12, v + 7, 6, 9)
      }
      break
  }
  d(c.shade, 0, -h, w, 5)
  d(c.wood, 0, -h + 1, w, 2)
}

export function alcove(p, c) {
  if (!p.screen) return null
  const [edge, kind] = p.screen
  const wall = edge < 0 ? p.left : p.right
  const w = abs(wall - p.x - edge) + 6,
    h = 104
  const back = woodcut(w, h, 42, 0, h)
  const screen = woodcut(w, h, 43, 0, h)
  behind(back.b, c, kind, w, h, abs(p.findX - edge))
  front(screen.b, c, kind, w, h)
  return { back: back.finish(), screen: screen.finish(), w, h }
}
export function recess(ctx, p, art) {
  if (!art) return
  const [edge] = p.screen
  ctx.save()
  ctx.translate(edge, round(p.findFloor.top - p.y))
  ctx.scale(sign(edge), 1)
  ctx.drawImage(art.back, 0, -art.h)
  ctx.restore()
}

export function reveal(b, c, g, p, art, t) {
  if (!art) return
  const { ctx, d, disk } = b
  const { w, h } = art
  const [edge, kind] = p.screen
  ctx.save()
  ctx.translate(edge, round(p.findFloor.top - p.y))
  ctx.scale(sign(edge), 1)
  const f = panelProgress(g, p)
  const shift = round(f * w)
  if (f < 1) {
    if (kind === 'reeds' || kind === 'steam') {
      const up = round(h * f)
      if (h > up) ctx.drawImage(art.screen, 0, up, w, h - up, 0, -h, w, h - up)
    } else if (kind === 'silk' || kind === 'paper' || kind === 'velvet' || kind === 'roots') {
      if (w > shift) ctx.drawImage(art.screen, shift, -h, w - shift, h)
    } else if (w > shift) ctx.drawImage(art.screen, 0, 0, w - shift, h, shift, -h, w - shift, h)
  }
  d(c.ink, -3, -h - 4, w + 6, 5)
  d(c.wood, -2, -h - 3, w + 4, 2)
  if (!f && canUncover(g, p)) {
    const pulse = sin(t * 2.5)
    disk(c.ink, 6, -34, 5)
    disk(c.grain, 6, -34, 3)
    d(c.cloth, 5, -36, 2, 2)
    if (pulse > 0) halo(ctx, 6, -34, 12 + round(8 * pulse), c.light)
  }
  ctx.restore()
}
