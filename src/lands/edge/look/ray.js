import { emit } from '../../../lighting/lights.js'

// Somebody as wide as a village and exactly the colour of the evening. One sees it by its rim, by the lamps on
// its back and by what is not to be seen behind it.
const R = Math.round
const S = Math.sin

// The five lights that everybody takes for lamps of a road, and its eye, in parts of half its width.
const lamps = [1, 5, 9, 13, 17].map((n) => n / 30)
export const eyeAt = 25 / 30

/** How far its back lies below its highest line, `u` from -1 to 1, for one that is 960 wide. */
export const fall = (u) => 48 * Math.max(0, Math.abs(u) - 0.62) ** 1.4 * 3.8
/** And how thick it is there. */
export const thick = (u) => 158 * Math.sqrt(Math.max(0, 1 - u * u)) * (1 - 0.35 * Math.abs(u))

/** Where its eye lies under its back, seen from the middle of that. */
export const eyeOf = (half) => [half * eyeAt, ((fall(eyeAt) + 30) * half) / 480]

function lamp({ d, ctx }, x, y, k, glow) {
  const n = (v) => Math.max(1, R(v * k))
  d('#7c7290', x - n(1), y - n(14), n(2), n(14))
  d('#524d6d', x - n(3), y - n(20), n(6), n(7))
  d('#fff3bb', x - n(2), y - n(19), n(4), n(5))
  d('#524d6d', x - n(1), y - n(22), n(2), n(2))
  if (glow) emit(ctx, x, y - n(17), 34 * Math.min(3, k), 0xffcc87, glow)
}

/** `open` from 0 to 1, `look` where it looks, from -1 to 1 to the side and up or down. */
function eye({ d }, x, y, k, open, [u, v], tones) {
  const half = R(21 * k)
  const step = Math.max(1, R(k))
  for (let n = -half; n <= half; n += step) {
    const bow = 1 - (n / half) ** 2
    const up = R(10 * k * bow * open)
    const down = R(6 * k * bow * (0.35 + 0.65 * open))
    if (open > 0.05) d('#fff6ea', x + n, y - up, step, up + down)
    d(tones.lash, x + n, y - up - step, step, step * 2)
    d(tones.rim, x + n, y + down, step, step)
  }
  if (open < 0.15) return
  const [px, py] = [x + R(u * 10 * k), y - R(2 * k) + R(v * 4 * k)]
  const deep = R(7 * k * open)
  for (let n = -deep; n < deep; n += step) {
    const wide = R(Math.sqrt(Math.max(0, deep * deep - n * n)) * 0.92)
    d('#7c7290', px - wide, py + n, 2 * wide, step)
    const inner = R(wide * 0.56)
    if (Math.abs(n) < deep * 0.62) d('#524d6d', px - inner, py + n, 2 * inner, step)
  }
  d('#fff3bb', px - R(3 * k), py - R(4 * k), Math.max(2, R(2.4 * k)), Math.max(2, R(2.4 * k)))
}

/**
 * It lies or swims with the highest line of its back at `y`, `half` as wide to each side of `x`.
 * - `way` 1 with its eye to the right, -1 to the left; `beat` how strongly its wings go, in pixels
 * - `body` how much of its colour is there, 0 to 1; `known` its rim is drawn whole, for whoever has met it
 * - `open`, `look` its eye; `glow` of its lamps; `view` `{ ox, W }` so that nothing is painted that is not seen
 * @param {any} b
 */
export function drawRay(b, x, y, half, { t = 0, way = 1, beat = 2, breath = 0, body = 0.08, ...more }) {
  const { known = false, open = 0, look = [0, 0], glow = 0.8, view = null, tone = '#d2abb8' } = more
  const { d, ctx } = b
  const k = half / 480
  const step = Math.max(4, 4 * R(k))
  const rim = Math.max(1, R(k))
  const wing = (u) => R(beat * Math.abs(u) ** 3 * S(t * 0.7 - u * way * 4))
  const from = view ? Math.max(-half, Math.floor((view.ox - x) / step) * step - step) : -half
  const to = view ? Math.min(half, view.ox + view.W - x + step) : half
  const tops = (u) => R(y + fall(u) * k + (beat > 4 ? wing(u) : 0))
  const alpha = ctx.globalAlpha
  for (let v = Math.max(-half, from); v < to; v += step) {
    const u = (v + step / 2) / half
    if (Math.abs(u) >= 1) continue
    const top = tops(u)
    const down = R(thick(u) * k) + breath + wing(u)
    if (down < 1) continue
    ctx.globalAlpha = alpha * body
    d(tone, x + v, top, step, down)
    ctx.globalAlpha = alpha * body * 0.8
    d(tone, x + v, top, step, R(down * 0.4))
    ctx.globalAlpha = alpha
    const n = Math.floor((v + half) / step)
    if (known || n % 7) d(known && n % 9 === 4 ? '#fff6ea' : '#e6c4c4', x + v, top, step, rim)
    if (known) d('#c39bae', x + v, top + rim, step, rim)
    if (n % 5 > 1) d('#e6c4c4', x + v, top + down, step, rim)
  }
  ctx.globalAlpha = alpha
  for (const u of lamps) lamp(b, R(x + u * way * half), tops(u), Math.max(0.5, k), glow)
  const [ex, ey] = eyeOf(half)
  eye(b, R(x + ex * way), R(y + ey), Math.max(0.4, k), open, [look[0], look[1]], {
    lash: known || open > 0.1 ? '#a998ab' : '#d8b8c0',
    rim: '#e6c4c4',
  })
}
