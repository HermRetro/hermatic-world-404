import { once } from '../../../kit/behind/marks.js'
import { part } from '../tones.js'

// The storm. It is let down on hangers from T 22 on, three clouds long, and it is lit from within when the lightning
// stands in the valley and once more, for good, when everybody has gone.
const R = Math.round
const [body, shade, fold, gold, lit] = ['#4c4666', '#3d3758', '#5e5470', '#c99e78', '#a79a9c']

const sewn = (w, h, bright) =>
  once(w, h, ({ d }) => {
    const c = w >> 1
    const [cloth, under, fringe] = bright ? [lit, '#8a7a8c', '#c9bdb5'] : [body, shade, fold]
    const foot = (u) => h - 3 - R(3 + 3 * Math.sin(u * 0.2) + 2 * Math.sin(u * 0.47))
    d(under, c - 1, 0, 2, 12)
    for (let v = 8; v < h; v++) {
      const u = (v - 8) / (h - 8)
      const half = R(Math.min(w * 0.3, 8 + (v - 8) * 1.5) + w * 0.09 * u + 3 * Math.sin(v * 0.13))
      // The last hand's breadth ends along the hem.
      if (v > h - 13) {
        for (let u = -half; u < half; u++)
          if (v <= foot(u)) d(u < -half + 5 ? fringe : u < half * 0.35 ? cloth : under, c + u, v)
        continue
      }
      d(cloth, c - half, v, 2 * half, 1)
      d(under, c + R(half * 0.35), v, half - R(half * 0.35), 1)
      d(fringe, c - half, v, 5, 1)
      if (v > 20) d(under, c - 1 - R(5 * u), v, 2, 1)
    }
    // Sleeves that end in the air.
    for (let v = 12; v < h * 0.72; v++)
      for (const side of [-1, 1]) {
        const at = c + side * R(w * 0.24 + v * 0.22)
        d(side < 0 ? cloth : under, at - 9, v, 18, 1)
        if (v > h * 0.72 - 3) d(gold, at - 9, v, 18, 1)
      }
    for (let u = -R(w * 0.38); u < R(w * 0.38); u++) d(gold, c + u, foot(u), 1, 2)
  })
const all = [
  { x: 120, y: 236, w: 150, h: 150, late: 0 },
  { x: 380, y: 250, w: 120, h: 118, late: 1.2 },
  { x: 610, y: 244, w: 170, h: 176, late: 0.5 },
].map((one) => ({ ...one, images: [sewn(one.w, one.h, false), sewn(one.w, one.h, true)] }))
const long = 760

/** How much light is in them. */
export const inCoats = (t) =>
  Math.max(
    0.8 * part(t, 27.2, 27.4) * (1 - part(t, 27.8, 28.3)),
    0.6 * part(t, 36.2, 36.5) * (1 - part(t, 36.8, 37.6)),
  )

export const coats = {
  name: 'coats',
  paint(it, { ctx, d }, s) {
    const { t } = it.land.kept
    const now = s.w.reduced ? R(t / 5) * 5 : t
    if (now < 21) return
    const glow = s.w.reduced ? 0 : inCoats(t)
    for (const { x, y, w, late, images } of all) {
      const down = part(now, 21.5 + late, 26 + late) * (1 - 0.5 * part(now, 36, 40))
      if (!down) continue
      const top = R(s.foot - y - (1 - down) * 260 - 40)
      const first = x + Math.floor((s.left - w - x) / long) * long
      for (let u = first; u < s.right; u += long) {
        if (u + w < s.left) continue
        // The hanger goes up as far as one can see.
        d(shade, u + (w >> 1), s.top, 1, Math.max(0, top - s.top))
        ctx.drawImage(images[0](), u, top)
        if (glow <= 0.02) continue
        ctx.save()
        ctx.globalAlpha *= glow
        ctx.drawImage(images[1](), u, top)
        ctx.restore()
      }
    }
  },
}
