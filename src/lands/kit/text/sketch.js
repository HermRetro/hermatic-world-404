import { speck } from '../paint/raster.js'
import { write } from './write.js'

// A hand that draws on paper: never quite straight, and always the same way
// twice. `tones` are the ink, a second colour and a faint one.
export function sketch(b, tones, { rough = 0.7, thick = 1 } = {}) {
  const [ink, second, faint] = tones
  let tone = ink
  let strokes = 0
  const dab = (x, y, w = thick, h = thick) => b.d(tone, x, y, w, h)

  function line(x, y, X, Y) {
    const salt = ++strokes
    const long = Math.max(Math.abs(X - x), Math.abs(Y - y), 1)
    const flat = Math.abs(X - x) > Math.abs(Y - y)
    for (let i = 0; i <= long; i++) {
      // Crayon skips on the paper, ink does not.
      if (thick > 1 && speck(i, salt, 5) < 0.12) continue
      const stray = Math.round((speck(Math.floor(i / 7), salt) - 0.5) * 2 * rough)
      const u = i / long
      dab(x + (X - x) * u + (flat ? 0 : stray), y + (Y - y) * u + (flat ? stray : 0))
    }
    return pen
  }

  const pen = {
    /** Changes the colour: `ink`, `second`, `faint` or any other. */
    use(name = 'ink') {
      tone = { ink, second, faint }[name] ?? name
      return pen
    },
    line,
    dot(x, y, r = 1) {
      dab(x - r + 1, y - r + 1, r * 2 - 1, r * 2 - 1)
      return pen
    },
    /** A line through many points: `[x, y, x, y, …]`. */
    path(points) {
      for (let i = 2; i < points.length; i += 2)
        line(points[i - 2], points[i - 1], points[i], points[i + 1])
      return pen
    },
    box(x, y, w, h) {
      return pen.path([x, y, x + w, y, x + w, y + h, x, y + h, x, y])
    },
    ring(x, y, r, ry = r) {
      const steps = Math.max(10, Math.round(r * 5))
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2
        dab(x + Math.round(Math.cos(a) * r), y + Math.round(Math.sin(a) * ry))
      }
      return pen
    },
    /** Slanted strokes for shade. */
    hatch(x, y, w, h, gap = 3) {
      for (let j = 0; j < h; j++) for (let i = (j % gap) + 0; i < w; i += gap) b.d(tone, x + i, y + j)
      return pen
    },
    arrow(x, y, X, Y) {
      line(x, y, X, Y)
      const a = Math.atan2(Y - y, X - x)
      for (const turn of [2.5, -2.5])
        line(X, Y, Math.round(X + Math.cos(a + turn) * 5), Math.round(Y + Math.sin(a + turn) * 5))
      return pen
    },
    words(text, x, y, options = {}) {
      write(b, text, x, y, { color: tone, font: 'small', ...options })
      return pen
    },
    /** Her, about as high as a thumb. `x`, `y` are her feet. */
    girl(x, y) {
      // Hair first, then the face is left out of it, then headphones.
      for (let v = 0; v < 13; v++) {
        const half = v < 3 ? 5 + v : v < 9 ? 8 : 8 - (v - 8)
        for (const side of [-1, 1]) {
          const from = v < 5 ? 0 : 5
          const u = side > 0 ? x + from : x - half
          b.d(tone, u, y - 30 + v, half - from + (side > 0 ? 1 : 0))
        }
      }
      for (const side of [-1, 1]) {
        b.d(second, x + side * 9 - 1, y - 24, 3, 5)
        b.d(tone, x + side * 2, y - 23, 1, 2)
        line(x + side * 2, y - 5, x + side * 3, y)
        line(x + side * 3, y - 14, x + side * 8, y - 10)
      }
      b.d(tone, x - 1, y - 20, 3, 1)
      for (let v = 0; v < 11; v++) b.d(tone, x - 2 - (v >> 2), y - 16 + v, 5 + 2 * (v >> 2))
      return pen
    },
    /** A loose square of the world, on its own legs. */
    crumb(x, y, size = 10) {
      pen.box(x - size / 2, y - size - 3, size, size)
      line(x - 2, y - 3, x - 3, y)
      line(x + 2, y - 3, x + 3, y)
      b.d(tone, x - 2, y - size + 1, 1, 2)
      b.d(tone, x + 2, y - size + 1, 1, 2)
      return pen
    },
    tree(x, y, h = 24) {
      line(x, y, x, y - h)
      for (let i = 1; i < 4; i++) {
        const v = y - h + i * h * 0.25
        const wide = 2 + i * h * 0.09
        pen.path([x - wide, v + 3, x, v - h * 0.16, x + wide, v + 3])
      }
      return pen
    },
    house(x, y, w = 24) {
      const h = Math.round(w * 0.55)
      pen.box(x - w / 2, y - h, w, h)
      pen.path([x - w / 2 - 3, y - h, x, y - h - w * 0.4, x + w / 2 + 3, y - h])
      return pen.box(x - 2, y - 8, 5, 8)
    },
    water(x, y, w) {
      for (let i = 0; i < w; i += 8)
        pen.path([x + i, y, x + i + 2, y - 1, x + i + 5, y - 1, x + i + 7, y])
      return pen
    },
    star(x, y) {
      b.d(tone, x - 2, y, 5, 1)
      b.d(tone, x, y - 2, 1, 5)
      return pen
    },
    /** A clock face with the hours between `from` and `to` filled in. */
    clock(x, y, r, from, to) {
      for (let v = -r; v <= r; v++)
        for (let u = -r; u <= r; u++) {
          if (u * u + v * v > (r - 2) * (r - 2)) continue
          const hour = ((Math.atan2(u, -v) / Math.PI) * 6 + 12) % 12
          const inside =
            from % 12 <= to % 12
              ? hour >= from % 12 && hour <= to % 12
              : hour >= from % 12 || hour <= to % 12
          if (inside) b.d(second, x + u, y + v)
        }
      pen.ring(x, y, r)
      for (let i = 0; i < 4; i++)
        dab(
          x + Math.round(Math.sin((i * Math.PI) / 2) * (r - 2)),
          y - Math.round(Math.cos((i * Math.PI) / 2) * (r - 2)),
        )
      return pen
    },
  }
  return pen
}
