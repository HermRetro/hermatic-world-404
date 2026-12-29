import { brush } from '../../../art/brush.js'
import { woodcut } from '../woodcut.js'
import { drift, speck } from '../../../lands/kit/paint/raster.js'
import { blend } from '../palettes.js'
import { halo } from '../light.js'

const { round, sin, abs, max } = Math
// Match the horizontal and vertical ratios. Keep an exact integer
// width across the whole district, including the adjoining stand.
export const speed = 2 / 3

// A group has one origin on the ground, even when it includes several
// objects, moving lights or shadows. Keep the image with its own district,
// so it stays put when the camera crosses a border.
export function strip(site, p, compose) {
  const groups = []
  function add(at, radius, height, draw, motion = null) {
    const x = round(at * speed)
    const foot = (u) => round(site.floor.surface(site.left + at + u / speed) * speed)
    const y = foot(0)
    const bottom = 360
    const strokes = motion ? [motion] : []
    let image
    function prepare() {
      if (!draw || image) return
      const cut = woodcut(2 * radius + 1, height + bottom, p.seed * 6151 + at, radius, height)
      draw(
        cut.b,
        (fn) => strokes.push(fn),
        (u) => foot(u) - y,
      )
      image = cut.finish()
    }
    function paint(ctx, left, ground, t, found = false, age = Infinity, repair = 0) {
      const a = left + x,
        v = ground + y
      // Allow sparks, ripples and light to leave the bounds of the solid
      // object. Do not pop them out as its last edge scrolls offscreen.
      const margin = 48
      if (
        a + radius < -margin ||
        a - radius > ctx.canvas.width + margin ||
        v - height > ctx.canvas.height + margin ||
        v + bottom < -margin
      )
        return
      prepare()
      if (image) ctx.drawImage(image, a - radius, v - height)
      if (!strokes.length) return
      ctx.save()
      ctx.translate(a, v)
      const b = brush(ctx)
      for (const stroke of strokes) stroke(b, t, found, age, repair)
      ctx.restore()
    }
    groups.push({ x, radius, prepare, paint })
  }
  compose(add, p)
  function paint(ctx, left, ground, t, found = false, age = Infinity, repair = 0) {
    for (const group of groups) group.paint(ctx, left, ground, t, found, age, repair)
  }
  paint.prepare = function* (left, right) {
    for (const group of groups)
      if (group.x + group.radius >= left && group.x - group.radius <= right) yield group.prepare()
  }
  return paint
}

// Every foundation returns to the slope in its own plane. The last
// columns taper below the visible bank. Only the actual path gets a rim.
export function footing(b, p, r, ground, depth = 0, stone = false) {
  const { d, rnd } = b
  const shade = blend(p.near, '#101331', 0.35)
  const edge = blend(p.mid, p.rim, 0.16)
  const surface = (x) => {
    const distance = abs(x) / r
    const lip = ground(x) - depth * (1 - distance ** 2)
    const fall = (370 + max(0, -lip)) * max(0, (distance - 0.62) / 0.38) ** 3
    return round(lip + fall - 9 + 10 * drift(x * 0.036, 6, p.seed) + 5 * drift(x * 0.13, 7, p.seed))
  }
  for (let x = -r; x <= r; x++) {
    const y = surface(x)
    if (y >= 360) continue
    const face = drift(x * 0.04, p.seed)
    d(shade, x, y, 1, 360 - y)
    d(p.near, x, y, 1, Math.min(360 - y, 12 + 55 * face))
    // The rim belongs on the upward-facing shelf. Once the ground
    // turns away, single-pixel tufts read as a dotted vertical seam.
    const slope = abs(surface(x + 1) - surface(x - 1))
    if (slope > 6) continue
    d(p.mid, x, y, 1, 3 + face * 11)
    if (slope > 3) continue
    if (rnd() < 0.58) d(edge, x, y - 1, 1, 1 + rnd() * 3)
    if (stone && x % 12 === 0) d(shade, x, y + 8, 1, rnd() * 19)
    if (!stone && rnd() < 0.12) {
      const h = 3 + rnd() * 9
      b.line(p.mid, x, y + 1, x + 2, y - h)
      d(edge, x + 2, y - h, 2, 2)
    }
  }
  return surface
}

export function flicker(move, p, x, y, r = 22, rate = 1) {
  move((b, t) => {
    b.ctx.globalAlpha = 0.67 + 0.21 * sin(t * 1.6 * rate + x) + 0.1 * sin(t * 3.55 * rate + y)
    halo(b.ctx, x, y, r, p.light)
    b.ctx.globalAlpha = 1
  })
}

// Particles use their source's clock and parallax. The tail of each
// plume fades before the next loop, including when motion is disabled.
export function motes(move, p, x, y, w, h, fall = false, count = 14) {
  move((b, t) => {
    for (let i = 0; i < count; i++) {
      const age = (t * (0.07 + speck(i, x) * 0.1) + speck(i, 37)) % 1
      const phase = t * 1.5 + 3.7 * i
      const a = x + w * (speck(i, 15) - 0.5) + sin(phase) * 7 + age * 21
      const v = y + (fall ? 1 : -1) * h * age + 3 * sin(phase * 0.56)
      const light = sin(age * Math.PI) * (0.63 + 0.37 * sin(phase))
      b.ctx.globalAlpha = light
      if (light > 0.8) halo(b.ctx, a, v, 8, p.light)
      if (fall) b.line(i % 2 ? p.rim : p.light, a, v, a + sin(phase) * 3, v + 2, 2)
      else b.d(p.light, a, v, light > 0.67 ? 2 : 1)
    }
    b.ctx.globalAlpha = 1
  })
}

// Town repairs and the older road discoveries are independent. A layer
// may use the current repair without holding the player's save in a stamp.
export function onRepair(move, draw) {
  move((b, t, _found, _age, repair) => draw(b, t, repair))
}
