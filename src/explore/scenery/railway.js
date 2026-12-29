import { brush } from '../../art/brush.js'
import { smooth } from '../../lands/kit/behind/marks.js'
import { elevation, siding, span } from '../course.js'
import { halo } from './light.js'
import { blend, palette } from './palettes.js'

const { min, max, round } = Math
const ink = '#101428'

// From the platform the line curves away into the hills. In the cab the
// same sleepers pass under the wheels. Only the far side of the bend is
// foreshortened. Neither axle ever rides on that portion of the track.
export function trestle(ctx, x, y, p, at, side, limit = span + 44) {
  const { d, line } = brush(ctx)
  const { width: W, height: H } = ctx.canvas
  const along = min(at, span - at)
  const near = x - side * along
  const foot = y + 10 + elevation(at)
  const bend = 1 - smooth(along / 306)
  // Let the line recede just past the wheels. At rest the bright edge
  // stops with the platform. The same curve comes forward as we board.
  const depth = (u) => smooth((u - along - 29) / 109) * bend
  const top = (u) => foot - elevation(u)
  const rail = blend(p.rim, p.mid, 0.28 + bend * 0.57)
  const far = blend(p.mid, p.far, 0.38)
  const start = max(-44, (side > 0 ? -near : near - W) - 48)
  const end = min(limit + 1, (side > 0 ? W - near : near) + 48)
  if (end < start || foot - 62 > H) return
  const colors = Array.from({ length: 13 }, (_, i) => ({
    steel: blend(ink, far, i / 13),
    tie: blend(p.mid, far, i / 13),
    rim: blend(rail, far, i / 13),
  }))
  for (let i = start; i < end; i++) {
    const u = near + side * i
    const z = depth(i)
    const v = top(i)
    const h = 11 - round(z * 8)
    const { steel, tie, rim } = colors[round(z * 12)]
    const sleeper = (side > 0 ? i + 51 : span - i + 51) % 17
    d(steel, u, v, 1, h)
    d(rim, u, v, 1, z > 0.45 ? 1 : 2)
    if (sleeper < 11 && h > 5) d(tie, u, v + 4, 1, h - 5)
    if (i % 153 || i <= 0 || i >= span || v + h >= H || i >= limit - 38) continue
    const r = round(6 - 4 * z)
    d(steel, u - r, v + h - 1, 2 * r + 1, H - v + 1)
    d(tie, u - r + 1, v + h - 1, r - 1, H - v + 1)
    const w = round(42 - z * 21)
    for (const dir of [-1, 1]) {
      if (i + dir * w > limit) continue
      const reach = i + dir * w
      line(steel, u, v + h + w, u + dir * w * side, top(reach) + 9 - 8 * depth(reach), r)
    }
    if (i % 306 === 0 && z < 0.9) {
      const size = round((1 - z) * 5)
      const head = v - size * 6
      d(steel, u - size / 2, head, size, v - head + 1)
      d(tie, u - size / 2 + 1, head, 2, v - head)
      d(steel, u - size, head - size, size * 2 + 1, size * 2 + 1)
      d(p.light, u - size * 0.6, head - size * 0.6, size * 1.2 + 1, size)
      halo(ctx, u, head, size * 4, p.light)
    }
  }
}

// The last support is a signal house at the far end of the bridge.
// From there the line turns out of sight. No rail or support can
// extend into a neighbouring district from the back of the station.
export function sidings(ctx, path, ox, oy, W, night, moving, below) {
  const end = siding(W)
  for (const s of path.stops) {
    if ((s.kind !== 'train' && s.kind !== 'cart') || s === moving) continue
    if (!!s.ground.below !== below) continue
    const x = s.x - ox
    const y = round(s.y) - oy
    const far = x + s.exit * end
    const { height: H } = ctx.canvas
    if (min(x, far) > W + 46 || max(x, far) < -46 || y > H + 89) continue
    const p = palette(s.site, night)
    trestle(ctx, x, y, p, s.exit > 0 ? 0 : span, s.exit, end)
    if (far < -36 || far > W + 36) continue
    const { d, line } = brush(ctx)
    const v = y - elevation(end) + 10
    const steel = blend(p.mid, p.far, 0.38)
    const shade = blend(p.near, p.mid, 0.53)
    if (v < H) {
      d(steel, far - 8, v, 17, H - v)
      d(shade, far - 8, v, 4, H - v)
      line(steel, far, v + 28, far - s.exit * 22, v, 3)
    }
    d(shade, far - 16, v - 28, 33, 32)
    d(steel, far - 14, v - 26, 29, 24)
    d(shade, far - 19, v - 31, 39, 5)
    d(p.far, far - 19, v - 31, 39)
    d(shade, far - 16, v - 12, 33, 2)
    for (let j = -1; j <= 1; j++) d(j ? shade : p.light + '9b', far + j * 8 - 2, v - 23, 5, 7)
  }
}
