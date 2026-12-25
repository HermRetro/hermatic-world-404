import { once } from '../../kit/behind/marks.js'
import { alongOf, seen, sound } from '../../kit/behind/stage.js'

// Something very large swims by where there is no water. One sees it only inside the cubes of sea that stand about
// back there: a head in this one, a flank in the next, and nothing at all between them.
const R = Math.round
const [wide, tall] = [330, 74]
const pace = 27
const tones = { body: '#1d4460', back: '#163650', belly: '#2f6478', line: '#3f7f90' }

const body = once(wide, tall, (b) => {
  for (let x = 0; x < wide; x++) {
    const u = x / wide
    // Tail at the left, a long back, a blunt head at the right.
    const thick =
      u < 0.16 ? 3 + 7 * (u / 0.16) : 10 + 46 * Math.sin(Math.min(1, (u - 0.16) / 0.62) * 1.57)
    const front = u > 0.93 ? (thick / 2) * (1 - Math.sqrt(1 - ((u - 0.93) / 0.07) ** 2)) : 0
    const mid = 36 + 4 * Math.sin(u * 3)
    const [top, foot] = [R(mid - thick / 2 + front), R(mid + thick / 2 - front * 0.6)]
    b.d(tones.body, x, top, 1, foot - top)
    b.d(tones.back, x, top, 1, Math.min(6, foot - top))
    const under = R((foot - top) * 0.3)
    b.d(tones.belly, x, foot - under, 1, under)
    if (u > 0.55 && under > 4) for (let v = 1; v < under; v += 4) b.d(tones.body, x, foot - v, 1, 1)
  }
  // The flukes, a fin, scars, and a mouth that goes on for longer than one would think.
  for (let n = 0; n < 22; n++) {
    b.d(tones.back, n, 37 - R(22 - n) * 0.8, 5, 4)
    b.d(tones.back, n, 38 + R(22 - n) * 0.6, 5, 3)
  }
  for (let n = 0; n < 34; n++) b.d(tones.back, 196 - n * 0.9, 56 + n * 0.5, 15 - n * 0.3, 2)
  b.line(tones.line, 246, 47, 322, 42, 1)
  for (const [x, y, long] of [
    [96, 26, 20],
    [140, 21, 12],
    [118, 33, 16],
    [214, 20, 26],
  ])
    b.line(tones.line, x, y, x + long, y - 3, 1)
})
const eye = [280, 37]

export const whale = (more) => ({
  act: {
    name: 'whale',
    large: true,
    passes: true,
    fade: 2,
    lasts: 16,
    begin(it, w) {
      it.x = alongOf(it, w) * it.layer.rate - 330 - wide
      it.open = 0
      sound(it, w, 'whale', { volume: 0.5, note: -7 })
    },
    hold(it, w) {
      it.x = alongOf(it, w) * it.layer.rate - wide / 2 + (it.age > 8 ? 60 : -60)
      it.open = w.quiet >= 1 ? 1 : 0
    },
    step(it, w, dt) {
      const looks = w.quiet >= 1 && eyed(it, seen(it, w).x + eye[0], w)
      it.open = Math.max(0, Math.min(1, it.open + (looks ? dt : -dt)))
      // While somebody sits there it lies still, as soon as its eye is where there is water to look through.
      it.x += pace * (1 - it.open) * dt
      if (seen(it, w).x > 340) it.over = true
    },
    paint(it, b, s) {
      const { cubes, period } = it.layer.art
      const foot = s.foot
      const y = foot - 66
      for (const cube of cubes)
        for (
          let left = cube.x + Math.floor((s.left - cube.x) / period) * period;
          left < s.right;
          left += period
        ) {
          const [from, to] = [Math.max(left + 1, it.x), Math.min(left + cube.wide - 1, it.x + wide)]
          const top = Math.max(y, foot + cube.foot - cube.high + 1)
          if (to <= from || top >= y + tall) continue
          const u = R(from - it.x)
          b.ctx.drawImage(
            body(),
            u,
            top - y,
            R(to - from),
            tall - (top - y),
            R(from),
            top,
            R(to - from),
            tall - (top - y),
          )
          const [ex, ey] = [it.x + eye[0], y + eye[1]]
          if (ex > left + 6 && ex < left + cube.wide - 6 && ey > top + 4) {
            b.d('#10283c', ex - 4, ey - 2, 9, 5)
            const wider = R(3 * it.open)
            if (wider) b.d('#dff7f4', ex - 3, ey + 1 - wider, 7, wider)
            if (wider > 1) b.d('#10283c', ex - 1, ey + 1 - wider, 3, wider)
            if (it.open > 0.5) s.shine(ex, ey, 16, '#a5f3ee', 0.4)
          }
        }
    },
  },
  comes: { after: 14, chance: 0.8, rest: 110 },
  ...more,
})

// Columns of the standing piece of sea she can touch. Behind it one would hardly see an eye.
const near = [90, 105]

/** Whether she can look it in the eye: it is in the picture at `x`, inside a cube, and nothing stands before it. */
function eyed(it, x, w) {
  const col = (w.hero.x + x - it.land.left) / 16
  if (Math.abs(x) > 290 || (col > near[0] && col < near[1])) return false
  const { cubes, period } = it.layer.art
  const at = (((it.x + eye[0]) % period) + period) % period
  return cubes.some(({ x, wide: w }) => at > x + 14 && at < x + w - 14)
}
