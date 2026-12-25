import { hull } from '../../kit/behind/marks.js'
import { speck, tint } from '../../kit/paint/raster.js'
import { etched } from './etch.js'

// Toothed wheels of any size, and the one beat they all keep: a tooth a second, in four quick steps.
const whole = 2 * Math.PI
/** So many poses until a wheel looks the same again: four for each tooth, four teeth from arm to arm. */
export const poses = 16

/** How many quarter teeth have gone by. `pace` is how many seconds one tooth takes; Infinity stands. */
export function beaten(w, pace = 1) {
  if (pace === Infinity) return 0
  const t = w.time / pace
  const full = Math.floor(t)
  if (w.reduced) return full * 4
  return full * 4 + Math.min(4, Math.floor(((t - full) * pace) / 0.05))
}

const tallOf = (r) => Math.max(3, Math.round(r * 0.09))

/** Tooth `n` of a wheel round (x, y), for one that has lost some. It is as `gear` would have drawn it. */
export function toothOn(b, { r, teeth }, x, y, n, pose, { body, rim }) {
  const pitch = whole / teeth
  const a = (n + 0.5 + pose / 4) * pitch
  const [s, c] = [Math.sin(a), Math.cos(a)]
  const corner = (far, side) => [x + far * c - side * s, y + far * s + side * c]
  const [foot, tip] = [r * pitch * 0.31, r * pitch * 0.18]
  const top = r + tallOf(r)
  hull(b, body, [corner(r - 2, -foot), corner(top, -tip), corner(top, tip), corner(r - 2, foot)])
  if (s < 0) b.line(rim, ...corner(top - 1, -tip), ...corner(top - 1, tip), 1)
}

/**
 * A wheel with `teeth` of them, as `show(ctx, x, y, pose)`. `tones` are `body`, `shade`, `rim` and, where nothing
 * shall be seen between its arms, `hole`. A `bare` one has no teeth: `toothOn` puts them on one by one. Drawn when
 * first seen, one pose at a time.
 */
export function gear({ r, teeth, tones, arms = Math.max(3, teeth / 4), bare = false }) {
  const [body, shade, rim] = [tones.body, tones.shade, tones.rim].map((one) => tint(one))
  const hole = tones.hole ? tint(tones.hole) : 0
  const pitch = whole / teeth
  const tall = tallOf(r)
  const half = Math.ceil(r + tall + 1)
  const size = 2 * half + 1
  const inner = r > 20 ? r * 0.76 : 0
  const hub = r * 0.24
  const made = []
  const draw = (pose) =>
    etched(size, size, (i, j) => {
      const [x, y] = [i - half, j - half]
      const far = Math.hypot(x, y)
      if (far > r + (bare ? 0 : tall)) return 0
      const angle = Math.atan2(y, x) - (pose / 4) * pitch
      const lit = x * 0.5 + y < -r * 0.12
      if (far > r - 0.5) {
        // A tooth is narrower at its tip.
        const u = Math.abs(((angle / pitch) % 1) + (angle < 0 ? 1 : 0) - 0.5) * 2
        const wide = 0.62 - (0.26 * (far - r)) / tall
        if (u > wide) return 0
        return far > r + tall - 1.2 && lit ? rim : body
      }
      if (far > r - 1.8 && lit) return rim
      if (far > inner || far < hub) {
        if (far < hub * 0.42) return hole || shade
        if (far < hub && far > hub - 1.4) return lit ? rim : shade
        return x + y > r * 0.55 && far > inner ? shade : body
      }
      const round = whole / arms
      const off = (angle / round - Math.round(angle / round)) * round * far
      const thick = Math.max(1.6, r * 0.07)
      if (Math.abs(off) < thick) return off < -thick + 1.2 ? rim : body
      if (far > inner - 1.6 || far < hub + 1.2) return shade
      return hole && speck(x, y, 3) > 0.985 ? shade : hole
    })
  return (ctx, x, y, pose = 0) => {
    const n = ((Math.round(pose) % poses) + poses) % poses
    made[n] ??= draw(n)
    ctx.drawImage(made[n], Math.round(x) - half, Math.round(y) - half)
  }
}

/**
 * How far a wheel has to be turned already, in quarter teeth, so that its teeth go between those of another:
 * `a` is `{ teeth, phase }`, `angle` where the second lies from there.
 */
export function meshed(a, teeth, angle) {
  const [here, there] = [whole / a.teeth, whole / teeth]
  const along = (angle - (a.phase / 4) * here) / here
  return Math.round(((angle + Math.PI) / there - 0.5 + along) * 4)
}
