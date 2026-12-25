import { spotOf } from '../look/flags.js'
import { flown } from '../parts/flags/grammar.js'
import { colOf, rowOf, air } from '../../kit/tiles.js'
import { smooth } from '../../kit/behind/marks.js'
import { byHour, far, mid, near } from './tones.js'

// What she has written small somebody repeats large: a while after she has hoisted something a cloud comes together
// into the last of her flags, holds it for a moment and forgets it.
const R = Math.round
const [wait, gather, holds, fades] = [20, 4, 15, 5]
const whole = gather + holds + fades
const [long, high, zoom] = [28, 18, 4]
const [wide, tall] = [long * zoom, high * zoom]
// How long it looks for a piece of sky before it gives up.
const patience = 90

/** Lumps of light where the cloth is light, and shade where it is not. Nobody up there can spell. */
const cloudOf = (word) =>
  byHour(wide + 60, tall + 50, (tall + 50) >> 1, (b, part) => {
    const c = part === 'night' ? { ...mid.night, rim: '#7e8bb3', lit: '#53628f' } : far[part]
    const dark = part === 'night' ? '#141c38' : near[part].deep
    const spots = []
    for (let v = 0; v < high; v++)
      for (let u = 0; u < long; u++) {
        const tone = spotOf(word, u, v)
        if (!tone) continue
        const light = tone === '#ead9b4'
        const lean = 3 * Math.sin(v * 0.55) + 0.12 * u * Math.sin(v * 1.3)
        const at = [
          (u + 0.5) * zoom - wide / 2 + lean,
          (v + 0.5) * zoom - tall / 2 + 2 * Math.sin(u * 0.4),
        ]
        spots.push([
          at[0] + 2 * b.rnd() - 1,
          at[1] + 2 * b.rnd() - 1,
          light,
          !u || !v || u > 26 || v > 16,
        ])
      }
    const lay = (list, color, r, dx = 0, dy = 0) => {
      for (const [x, y] of list) b.disk(color, R(x + dx), R(y + dy), r, Math.max(1, R(r * 0.8)))
    }
    const rim = spots.filter((one) => one[3])
    lay(rim, c.rim, 6, -1, -2)
    lay(rim, c.body, 5, 1, 1)
    lay(spots, c.body, 4)
    // Torn off to the side the wind blows to.
    for (let n = 0; n < 7; n++)
      b.d(c.body, wide / 2 - 4, R(tall * (n / 7 - 0.45)), R(8 + 18 * b.rnd()), n % 2 ? 2 : 1)
    const [light, shade] = [spots.filter((one) => one[2]), spots.filter((one) => !one[2])]
    lay(shade, dark, 3)
    lay(light, c.lit, 3)
    lay(light, c.rim, 2, -1, -1)
  })
const clouds = new Map()
const cloud = (word) => clouds.get(word) ?? clouds.set(word, cloudOf(word)).get(word)

/** The newest line that she has hoisted herself, as `{ clips, x }`. */
function hersOf(it) {
  const { land } = it
  it.lines ??= land.things.filter((one) => one.id?.startsWith(land.id + '/line-'))
  let last = null
  for (const one of it.lines) {
    const now = one.hers && flown(land, one.mast)
    if (now && now.own.some(Boolean) && (!last || now.since > last.since)) last = { ...now, x: one.x }
  }
  return last
}

// The middle of a piece of sky as large as the cloud, in the picture as it is, rather beside her than right over her.
function clearing(s) {
  const { left, right, top, bottom, dx, dy, w } = s
  const [halfX, halfY] = [wide / 2 + 6, tall / 2 + 4]
  const free = (x, y) => {
    for (let u = -halfX; u <= halfX; u += halfX / 3)
      for (let v = -halfY; v <= halfY; v += halfY / 2)
        if (!(w.plane.bitsAt(colOf(x + u + dx), rowOf(y + v + dy)) & air)) return false
    return true
  }
  const [midX, midY] = [(left + right) / 2, top + (bottom - top) * 0.33]
  let best = null
  let least = Infinity
  for (let y = top + halfY + 8; y < top + (bottom - top) * 0.62; y += 20)
    for (let x = left + halfX + 8; x < right - halfX - 8; x += 24) {
      const away = Math.abs(Math.abs(x - midX) - (right - left) / 4) + 2 * Math.abs(y - midY)
      if (away < least && free(x, y)) [best, least] = [{ x, y }, away]
    }
  return best
}

export const writing = (options) => ({
  act: {
    name: 'writing',
    start(it) {
      it.told = null
      it.word = it.spot = null
      it.t = it.sought = 0
    },
    step(it, w, dt) {
      if (w.ticks % 30 === 0) {
        const line = hersOf(it)
        if (line && line.own !== it.told) {
          it.told = line.own
          it.word = line.own.findLast(Boolean)
          it.mast = line.x
          it.spot = null
          it.t = -wait
          it.sought = 0
        }
      }
      if (!it.word) return
      if (it.t < 0) it.t = Math.min(0, it.t + dt)
      else if (it.spot) it.t += dt
      else it.sought += dt
      if (it.t > whole || it.sought > patience) it.word = null
    },
    paint(it, b, s) {
      const { word, t } = it
      if (!word || t < 0) return
      if (!it.spot) {
        if (s.w.ticks % 20 < 2) it.spot = clearing(s)
        return
      }
      const { ctx } = b
      const { x, y } = it.spot
      const come = smooth(t / gather)
      const gone = smooth((t - gather - holds) / fades)
      ctx.save()
      ctx.globalAlpha *= 0.94 * Math.min(1, 1.5 * come) * (1 - gone)
      // The arrow of COME points at the mast, up there as well.
      if (it.mast < x + s.dx) {
        cloud(word)(ctx, s.w, x, y, pieces(s, come, gone))
      } else {
        ctx.translate(2 * R(x), 0)
        ctx.scale(-1, 1)
        cloud(word)(ctx, s.w, x, y, pieces(s, come, gone))
      }
      ctx.restore()
      function pieces({ w }, come, gone) {
        if (w.reduced || (come === 1 && gone === 0)) return undefined
        // Bank by bank from both sides, and away with the wind.
        return (image, left, top) => {
          for (let v = 0, n = 0; v < image.height; v += 9, n++) {
            const aside = (n % 2 ? 1 : -1) * (26 + 9 * (n % 3)) * (1 - come) + (30 + 12 * (n % 4)) * gone
            ctx.drawImage(image, 0, v, image.width, 9, left + R(aside), top + v, image.width, 9)
          }
        }
      }
    },
  },
  ...options,
})
