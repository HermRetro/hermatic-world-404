import { speck } from '../../kit/paint/raster.js'

// The air itself says which way T goes. Dust hangs while she stands; forward, short streaks follow above
// whatever falls; back, they run ahead below it.
const R = Math.round
const field = 96
const mod = (n, m) => ((n % m) + m) % m
const [near, far, gold] = ['#ffe3a3', '#c99e78', '#fff3bb']

export function motion(ctx, scene) {
  const { land, w, ox, oy, W, H } = scene
  const { kept, state } = land
  grains(ctx, w, kept.t, ox, oy, W, H)
  if (w.reduced || !state.goes) return
  for (const it of state.pieces) {
    if (kept.t < it.span[0] || kept.t > it.span[1]) continue
    if (it.x + it.w / 2 < ox || it.x - it.w / 2 > ox + W || it.y < oy - 40 || it.y - it.h > oy + H + 40)
      continue
    streaks(ctx, it, kept.t, state.goes)
  }
}

function streaks(ctx, it, t, goes) {
  const [left, top] = [R(it.x - it.w / 2), R(it.y - it.h)]
  const many = Math.max(2, R(it.w / 26))
  for (let n = 0; n < many; n++) {
    const u = R(speck(n, it.w, 11) * (it.w - 6)) + 3
    const at = mod(t * 40 + speck(n, 2, 12) * 40, 40)
    const long = 4 + R(speck(n, 3, 13) * 10)
    ctx.fillStyle = n % 3 ? far : near
    ctx.fillRect(left + u, goes > 0 ? top - 6 - R(at * 0.5) - long : R(it.y) + 6 + R(at * 0.5), 1, long)
  }
}

// One grain in a field of six squares each way. They sink a little slower than the stones.
function grains(ctx, w, t, ox, oy, W, H) {
  const sunk = w.reduced ? 0 : t * 22
  for (let i = Math.floor(ox / field) - 1; i <= (ox + W) / field; i++)
    for (let n = 0; n < 2; n++) {
      const [a, c, e] = [speck(i, n, 21), speck(i, n, 22), speck(i, n, 23)]
      const long = field * (3 + n)
      const x = R(i * field + a * field + 9 * Math.sin(t * 0.5 + 6 * e))
      for (let y = oy - mod(oy - R(sunk * (0.6 + 0.6 * e)) - c * long, long); y < oy + H; y += long) {
        if (w.plane.filled(x, y, y + 2)) continue
        ctx.fillStyle = e > 0.7 ? gold : far
        ctx.fillRect(x, R(y), e > 0.85 ? 2 : 1, e > 0.85 ? 2 : 1)
      }
    }
}
