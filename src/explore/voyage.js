import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../art/brush.js'
import { clearance } from './quays.js'
import { span } from './course.js'
import { trestle } from './scenery/railway.js'
import { blend } from './scenery/palettes.js'
import { whales } from './scenery/whales.js'
import { water } from './scenery/water.js'
import { halo } from './scenery/light.js'
import { crossingSky, heavens } from './scenery/sky.js'
import { strait, railCut, shaft } from './scenery/vistas.js'

const { round, sin } = Math
const iron = '#101428'

export function wake(ctx, x, y, p, t, amount, dir) {
  const { d } = brush(ctx)
  // Both sides of the bow push short, broken fans of foam outwards.
  // They start at the waterline and separate into smaller glints.
  for (let n = 0; n < round(57 * amount); n++) {
    const phase = (n * 0.619 + t * 0.68) % 1
    const scatter = sin(12.7 * n + t) * phase
    const v = y + 16 + phase * (n % 2 ? 13 : 5) + scatter * 3
    const u = x - dir * (25 + phase * (72 + 19 * sin(n * 9)))
    const color = phase < 0.37 ? 'a1' : phase < 0.71 ? '67' : '3a'
    d(p.light + color, u, v, 1 + (n % 6) * (1 - phase))
    if (n % 3 === 0) {
      const wave = 7 * phase * (1 - phase)
      d(p.light + color, x + dir * (31 + phase * 9), y + 14 - wave + scatter * 4, 3)
    }
  }
}

// The last span of the cutting or station frames the open valley.
function gate(ctx, image, w, side, y, p, kind) {
  const { d, line, disk } = brush(ctx)
  const { width: W, height: H } = image
  const edge = side > 0 ? W - w : w
  const at = side > 0 ? Math.max(0, edge) : 0
  if (w > 0) ctx.drawImage(image, at, 0, Math.min(w, W), H, at, 0, Math.min(w, W), H)
  if (w >= W + 108) return
  const tunnel = kind === 'cart'
  const radius = tunnel ? 50 : 58
  const beam = tunnel ? 13 : 11
  const stone = blend(p.near, iron, 0.43)
  const face = blend(p.mid, stone, 0.51)
  const rim = blend(p.rim, p.mid, 0.65)
  const crown = 9
  // Only the spring of each arch is in frame. The keystones are
  // higher up, so the valley remains open even on a narrow screen.
  for (const dir of [-1, 1]) {
    for (let i = 0; i <= radius; i++) {
      const x = edge + dir * (beam - 1 + i)
      const height = crown + radius - round(Math.sqrt(radius ** 2 - (radius - i) ** 2))
      const base = height - round((i / radius) * crown) + (tunnel ? sin(i * 0.17) * 3 : 0)
      d(iron, x, 0, 1, base + 1)
      if (base > 6) d(stone, x, 0, 1, base - 6)
      if (base > 12) d(face, x, base - 11, 1, 5)
      if (base > 5) d(rim, x, base - 5)
    }
  }
  const top = radius + crown - 8
  const foot = y + 30
  d(iron, edge - beam, 0, 2 * beam + 1, H)
  d(stone, edge - beam + 4, 0, 2 * beam - 7, H)
  d(face, edge + 1, 0, beam - 5, H)
  d(rim, edge + beam - 5, 0, 2, H)
  for (let v = top; v < H + 34; v += 34) {
    line(iron, edge - beam + 3, v - 34, edge + beam - 5, v, 3)
    line(iron, edge - beam + 3, v, edge + beam - 5, v - 34, 3)
  }
  for (const v of [top, foot]) {
    d(iron, edge - beam - 5, v - 2, beam * 2 + 11, 11)
    d(face, edge - beam - 3, v, beam * 2 + 7, 5)
    d(rim, edge - beam - 2, v, beam * 2 + 5)
    for (const dir of [-1, 1]) d(p.mid, edge + dir * beam - 1, v + 3, 3, 2)
  }
  const lamp = top + 42
  disk(iron, edge, lamp, 10)
  disk(face, edge, lamp, 7)
  disk(p.light, edge, lamp, 4)
  halo(ctx, edge, lamp, 28, p.light)
}

function landing(ctx, image, h, side, p, x) {
  const { d, line } = brush(ctx)
  const { width: W, height: H } = image
  const edge = side > 0 ? h : H - h
  const at = side > 0 ? 0 : Math.max(0, edge)
  if (h > 0) ctx.drawImage(image, 0, at, W, Math.min(h, H), 0, at, W, Math.min(h, H))
  if (h >= H + 55) return
  // The back of the opening curves into the shaft. Reveal the actual
  // scenery through the arch, behind both the cables and the passenger.
  for (let i = -32; i <= 32; i++) {
    const u = x + i
    const v = edge + side * round(Math.sqrt(33 ** 2 - i * i) * 0.74)
    const a = Math.max(0, Math.min(v, edge))
    const span = Math.min(H, Math.max(v, edge)) - a
    if (span > 0) ctx.drawImage(image, u, a, 1, span, u, a, 1, span)
    d(iron, u, v - 4, 1, 9)
    if (i % 9) d(p.mid, u, v - 2, 1, 4)
    d(p.far, u, v + side * 2)
  }
  // Two gallery lips, with the entire cage and both cables in the well
  // between them. A girder spanning the picture would cross the passenger.
  for (const dir of [-1, 1]) {
    const a = x + dir * 36
    d(iron, a, edge - 9, dir * W, 19)
    d(p.mid, a, edge - 6, dir * W, 9)
    d(p.far, a, edge - 6, dir * W, 2)
    for (let k = 0; k < W / 2; k += 48) {
      const u = a + dir * k
      d(iron, u - 2, edge - 8, 6, 16)
      d(p.far, u, edge - 4, 2, 3)
      line(iron, u, edge, u + dir * 28, edge - side * 34, 4)
    }
    d(iron, a - 4, edge - 14, 9, 29)
    d(p.rim, a - 1, edge - 11, 3, 23)
  }
}

export function passage(W, H) {
  const image = canvas(W, H)
  const film = image.getContext('2d')
  const mirror = canvas(W, H).getContext('2d')
  const paintSky = heavens(W, H)
  const b = brush(film)
  // One continuous waterway, also visible from the gangway. Moving
  // onto the boat simply continues the current camera along that water.
  function sea(ctx, p, stop, u, t, deck, left, right, trip = null) {
    // Lower the distant shore and its haze together. The sun (or moon)
    // stays in the same place through openings above and below a bridge.
    const offset = deck - round(H * 0.7)
    const shift = Math.max(0, round(offset * 0.7))
    const level = 159 + shift + Math.min(0, round(offset * 0.49))
    const top = Math.max(0, deck + 13 - clearance)
    if (top >= H || right <= left) return
    const covered = stop.vista !== 'wreck'
    if (shift) {
      b.d(p.top, 0, 0, W, shift)
      film.save()
      film.translate(0, shift)
    }
    const sky = covered ? { ...p, clear: 0, stars: 0, aurora: 0 } : { ...p, height: p.height - shift }
    paintSky(film, sky, t, 0)
    if (shift) film.restore()
    // Reflection rows sample up to ten pixels on either side of the inlet.
    strait(brush(film, 431), p, W, level, u, t, stop.vista, left - 11, right + 11)
    if (level < H) {
      mirror.drawImage(image, 0, 0)
      water(film, { ...p, seed: 37 }, mirror.canvas, level, t, span * u * 0.46)
      if (!covered && p.clear > 0.33) {
        const sun = round(W / 2 + Math.min(W * 0.34, 160))
        film.globalAlpha = p.clear * (0.46 + 0.22 * p.moon)
        // Reflected rays spread into the ripples below the widest part
        // of the disc.
        const start = Math.max(4, level - p.height - p.radius)
        for (let j = 0; j < 47; j++) {
          const v = 2 * j + start
          const angle = sin(t * 1.1 + j * 2.37)
          const x = sun + sin(j * 43.7) * (9 + v * 0.31) + angle * 7
          const w = round(2 + (1 + angle) * (5 + j * 0.08))
          b.d(p.light + (j % 3 ? '60' : '99'), x - w / 2, level + v, w)
        }
        film.globalAlpha = 1
      }
      for (let i = 0; i < W * 0.21; i++) {
        const v = (i * 71) % 172
        const a = ((i * 137 + (W + 120) * 12 - span * u * (0.24 + v * 0.004)) % (W + 120)) - 60
        b.d(p.light + (i % 4 ? '47' : 'a4'), a, level + v + sin(t + i) * 2, 2 + (v % 13))
      }
    }
    if (trip && stop.vista === 'wreck')
      whales(b, mirror, p, W, level, trip.age - trip.approach, trip.from.exit)
    ctx.drawImage(image, left, top, right - left, H - top, left, top, right - left, H - top)
  }
  function inlets(ctx, path, ox, oy, night, t) {
    for (const stop of path.stops) {
      if (stop.kind !== 'ferry') continue
      const bay = stop.ground.bay
      const deck = round(stop.y) - oy
      if (bay.right < ox || bay.left > ox + W || deck < -87 || deck + 13 - clearance >= H) continue
      const u = (stop.exit > 0 ? 0 : 1) + (ox + Math.ceil(W / 2) - stop.x) / span
      sea(
        ctx,
        crossingSky(stop, night, 0),
        stop,
        u,
        t,
        deck,
        Math.max(0, bay.left - ox),
        Math.min(W, bay.right - ox + 1),
      )
    }
  }
  // As on foot, the piers stand behind the station and the walking
  // surface. Reuse the reflection buffer on land to carry the same rail
  // across the portal, without redrawing the piers in front of the path.
  function tracks(x, y, p, ride) {
    mirror.clearRect(0, 0, W, H)
    trestle(mirror, x, y, p, ride.at, ride.side)
    return mirror.canvas
  }
  function draw(ctx, x, y, p, ride, t, trip = null) {
    const { stop, u, side, extent } = ride
    const { kind, vista } = stop
    if (kind === 'ferry') {
      sea(ctx, p, stop, u + (Math.ceil(W / 2) - x) / span, t, y, 0, W, trip)
      return
    }
    const enclosed = kind === 'cart' || vista === 'beacon' || (kind === 'lift' && vista !== 'signal')
    const tunnel = enclosed
      ? {
          ...p,
          sky: blend(p.sky, p.mid, 0.62),
          haze: blend(p.mid, p.far, 0.42),
          clear: 0,
          stars: 0,
          aurora: 0,
        }
      : p
    paintSky(film, tunnel, t, 0)
    if (kind === 'lift') {
      shaft(b, W, H, p, u, t, vista)
      landing(ctx, image, extent, side, p, x)
    } else {
      railCut(b, p, W, H, u, t, vista)
      gate(ctx, image, extent, side, y, p, kind)
      if (extent >= W) trestle(ctx, x, y, p, ride.at, side)
      else if (extent > -17) {
        const w = Math.min(W, extent + 17)
        const a = side > 0 ? W - w : 0
        ctx.drawImage(mirror.canvas, a, 0, w, H, a, 0, w, H)
      }
    }
  }
  // Redraw only the open side from the same water surface. This also
  // works on the native pixel renderer, which has no path clipping.
  function channel(ctx, x, exit) {
    const start = exit > 0 ? Math.max(0, x) : 0
    const length = exit > 0 ? W - start : Math.min(x, W)
    if (length > 0) ctx.drawImage(image, start, 0, length, H, start, 0, length, H)
  }
  return { inlets, draw, channel, tracks }
}
