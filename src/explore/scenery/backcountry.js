import { blend } from './palettes.js'
import { enclosed } from './sky.js'
import { hull } from '../../lands/kit/behind/marks.js'
import { drift } from '../../lands/kit/paint/raster.js'

const { round, sin, cos, abs, PI } = Math

// Keep the second horizon quiet behind the close landmarks. All groups
// taper inside their own panorama. The shared ridge and water carry on.
export function backcountry(b, p, move) {
  const { d, rnd } = b
  const shade = blend(p.mid, p.far, 0.49)
  const glint = blend(p.haze, p.light, 0.37)
  const far = blend(p.far, p.mid, 0.24)
  const lights = []
  if (enclosed(p)) {
    // Fissures high in the vault. Loose little fragments catch the
    // light briefly as they drift down between the columns.
    for (const x of [-317, -245, 207, 318]) {
      const width = 15 + rnd() * 39
      for (let i = -width; i < width; i++) {
        const y = round(70 + drift(i * 0.07, x, 17) * 16 + 105 * (1 - abs(i) / width) ** 2)
        d(far, x + i, 20, 1, y)
        if (i > width * 0.68) d(shade, x + i, 20, 1, y)
      }
      for (let i = 0; i < 4; i++) lights.push([x + width * rnd() - width / 2, 86 + 88 * rnd(), rnd()])
    }
    move(({ d }, t) => {
      for (const [x, y, u] of lights) {
        const a = (t * 0.14 + u) % 1
        d(glint, x + sin(7 * a) * 4, y + 57 * a, 1, 1 + 2 * sin(PI * a))
      }
    })
    return
  }
  if (p.water) {
    // Islands and low reed beds, with a late boat crossing a gap in them.
    for (const x of [-268, 252]) {
      const r = 55 + 69 * rnd()
      for (let i = -r; i < r; i++) {
        const h = round((10 + 12 * drift(i * 0.05, p.seed, 2)) * (1 - (i / r) ** 2))
        d(shade, x + i, 192 - h, 1, h)
        if (rnd() < 0.07 && h > 6) b.pine(x + i, 194 - h, 7 + rnd() * 19, shade)
      }
    }
    move((b, t) => {
      const x = round(104 * sin(t * 0.074 + p.seed))
      const h = 188 + sin(t * 1.3)
      b.d(shade, x - 12, h, 24, 2)
      b.d(shade, x - 9, h + 2, 18, 2)
      b.d(shade, x - 1, h - 16, 1, 17)
      hull(b, far, [
        [x - 2, h - 15],
        [x - 10, h - 2],
        [x - 2, h - 2],
      ])
      b.d(glint, x + 6, h - 3, 2, 2)
    })
    return
  }
  const forest = ['forest', 'downs'].includes(p.country)
  const works = ['paper', 'ruin', 'desert'].includes(p.country)
  for (const side of [-1, 1]) {
    let x = side * (154 + 36 * rnd())
    while (abs(x) < 372) {
      const h = round(16 + 51 * rnd())
      if (forest) b.pine(x, 199, h, shade)
      else if (works) {
        d(shade, x - 11, 191 - h, 22, h + 56)
        d(far, x - 9, 192 - h, 4, h)
        d(shade, x - 12, 189 - h, 24, 4)
        lights.push([x, 198 - h, rnd()])
      } else {
        hull(b, far, [
          [x - 55, 213],
          [x, 172 - h],
          [x + 48, 215],
        ])
        hull(b, shade, [
          [x, 172 - h],
          [x + 48, 215],
          [x + 10, 216],
        ])
      }
      x += side * (forest ? 7 + 17 * rnd() : 31 + 27 * rnd())
    }
  }
  move(({ d, line }, t) => {
    for (const [x, y, u] of lights) if (sin(t * 0.63 + u * 21) > -0.4) d(glint, x, y, 2, 3)
    const k = t * 0.051 + p.seed
    for (let i = 0; i < 5; i++) {
      const x = round(sin(k) * 251 - i * 11)
      const y = round(98 + sin(k * 3 + i * 0.4) * 12 + i * 3)
      const flap = round(2 * cos(t * 3.5 - i * 0.72))
      for (const sign of [-1, 1]) line(shade, x, y, x + sign * 3, y + flap)
    }
  })
}
