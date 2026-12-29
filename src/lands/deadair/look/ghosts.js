import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { living } from '../../kit/screen/effects.js'
import { goOn } from '../../kit/paint/patience.js'
import { speck } from '../../kit/paint/raster.js'

// Whoever is far away behind the snow is made of it. A drawing is given in light and shade from 1, nearly
// nothing, to 9, all light, and comes out as grain that keeps its own two tones in any noise. Once the land is in
// colour the same drawing has quiet tones instead.
const R = Math.round
const grain = 2
const most = 9
// With reduced motion the noise lies still and all that lives in it has one tone. Then the darker part of a drawing is
// a shade of the air, or there would be no face in it.
const flat = [
  '#141a35',
  '#1d2547',
  '#2b3560',
  '#38446f',
  '#435079',
  '#46537e',
  living[1],
  living[1],
  living[1],
]
// A broken transmission on the dark half-tones. Pale outlines and the
// lights of the face stay steady while the signal comes into focus.
const broadcast = [
  '#111831',
  '#192041',
  '#272f57',
  '#2c3866',
  '#384574',
  '#485282',
  '#54487e',
  living[1],
  living[1],
]
const quiet = [
  '#141a35',
  '#1d2547',
  '#2b3560',
  '#3d4a7c',
  '#55639a',
  '#7480b0',
  '#97a0c6',
  '#bfc5dd',
  '#e6e4ea',
]

// Half of the raster is even, as in print, or a face would be lost in the grain.
const print = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16)
const raster = (i, j, seed) => 0.55 * print[(j % 4) * 4 + (i % 4)] + 0.45 * speck(i, j, seed)
// Whoever is small would be lost all the same. They are cut out of two tones, with only a little grain at the change.
const cutOut = (i, j, seed) => 0.42 + 0.22 * speck(i, j, seed)

/** Writes levels into a sheet of small squares. All sizes are in pixels. */
function pencil(sheet, wide, tall) {
  function d(level, x, y, w, h = 1) {
    const [left, top] = [Math.max(0, R(x / grain)), Math.max(0, R(y / grain))]
    const right = Math.min(wide, Math.max(left + 1, R((x + w) / grain)))
    const bottom = Math.min(tall, Math.max(top + 1, R((y + h) / grain)))
    for (let j = top; j < bottom; j++) sheet.fill(level, j * wide + left, j * wide + right)
  }
  function disk(level, x, y, rx, ry = rx) {
    for (let v = -ry; v < ry; v += grain) {
      const half = rx * Math.sqrt(Math.max(0, 1 - ((v + 1) / ry) ** 2))
      if (half >= 1) d(level, x - half, y + v, half * 2, grain)
    }
  }
  function line(level, x0, y0, x1, y1, thick = 2) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / grain))
    for (let n = 0; n <= steps; n++)
      d(
        level,
        x0 + ((x1 - x0) * n) / steps - thick / 2,
        y0 + ((y1 - y0) * n) / steps - thick / 2,
        thick,
        thick,
      )
  }
  return { d, disk, line }
}

/**
 * `noisy(w, h, paint)` returns `show(ctx, x, y, { dir, look, n })`, which stands the drawing with the middle of its
 * foot at a point. `paint(p, n)` draws pose `n` with `p.d(level, x, y, w, h)`, `p.disk` and `p.line`, looking right.
 * `look` is `snow`, `flat` or `colour`. `small` keeps the shape of a small figure.
 *
 * It takes a few milliseconds to make a large one, so that is done in short sittings. Until then one sees nothing, or
 * the pose before.
 */
export function noisy(w, h, paint, { seed = 0, tones = quiet, small = false } = {}) {
  const [wide, tall] = [Math.ceil(w / grain), Math.ceil(h / grain)]
  const shade = small ? cutOut : raster
  const plain = { colour: tones, flat }
  const poses = new Map()
  let shown = null

  function* make(n, look) {
    const sheet = new Uint8Array(wide * tall)
    paint(pencil(sheet, wide, tall), n)
    const image = canvas(w, h)
    const ctx = image.getContext('2d')
    const inkOf = (i, j) => {
      const level = sheet[j * wide + i]
      if (!level) return null
      if (plain[look]) return plain[look][level - 1]
      const grit = (shade(i, j, 53 + seed) - 0.5) * 2.3
      return broadcast[Math.max(0, Math.min(most - 1, Math.round(level - 1 + grit)))]
    }
    for (let j = 0; j < tall; j++) {
      let from = 0
      let last = null
      for (let i = 0; i <= wide; i++) {
        const ink = i < wide ? inkOf(i, j) : null
        if (ink === last) continue
        if (last) {
          ctx.fillStyle = last
          ctx.fillRect(from * grain, j * grain, (i - from) * grain, grain)
        }
        from = i
        last = ink
      }
      if (j % 8 === 7) yield
    }
    return image
  }

  return (ctx, x, y, { dir = 1, look = 'snow', n = 0 } = {}) => {
    const key = look + n
    if (!poses.has(key)) poses.set(key, { job: make(n, look), image: null })
    const pose = poses.get(key)
    if (goOn(pose)) shown = pose.image
    if (!shown) return
    ctx.save()
    ctx.translate(R(x), R(y))
    ctx.scale(dir < 0 ? -1 : 1, 1)
    ctx.drawImage(shown, -R(w / 2), -h)
    ctx.restore()
  }
}
