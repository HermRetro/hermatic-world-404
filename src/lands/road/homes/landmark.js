import { floorAt } from '../../../trails/atlas.js'
import { ink } from '../../../art/brush.js'
import { iron, wood } from '../../kit/parts/rides/art.js'
import { speck } from '../../kit/paint/raster.js'
import { greatHole } from '../../kit/parts/squares/great-hole.js'

// What the eight landmarks have in common. A piece of each fell into another land and left a hole; Nell keeps up what
// stood on it. Once the piece is home, `home-<land>` is on for good, and the place becomes more than it was.
const R = Math.round

/** The signal that says the piece from this land is home. */
export const homeOf = (land) => 'home-' + land
/** The ground of the road, or of one of its trails. */
export const ground = (x, trail = '') => R(floorAt(x, trail))

/**
 * Something that belongs to a landmark: `broken` as long as its piece is away, `whole` afterwards. Both are lists of
 * painters, `paint`, `over`, `atop` and `near` as in every kind, called with `age`, the seconds since it came home, as
 * their fifth argument (Infinity if that was before this visit). `start` and `step` are the hooks of every kind, and
 * `it.at` is when it came home, or null.
 * @param {string} land
 * @param {Record<string, any>} options
 */
export function landmark(
  land,
  { id, x, y, w, h, broken = {}, whole = {}, start, step, mend, layer = -3, ...more },
) {
  const signal = homeOf(land)
  const kind = {
    layer,
    ...more,
    start(it, world) {
      it.at = world.on(it.land, signal) ? -Infinity : null
      start?.(it, world)
    },
    step(it, world, dt) {
      if (it.at === null && world.on(it.land, signal)) {
        it.at = world.time
        mend?.(it, world)
      }
      step?.(it, world, dt)
    },
  }
  for (const hook of ['paint', 'over', 'atop', 'near'])
    if (broken[hook] || whole[hook])
      kind[hook] = (it, b, world, t) =>
        (it.at === null ? broken : whole)[hook]?.(it, b, world, t, world.time - it.at)
  return { kind, id: id ?? 'mended-' + land, x, y, w, h, free: true }
}

/**
 * Things that are only there once a piece is home: they are set down when it comes, and after every loading.
 * `needs` is what else has to have been found by then.
 */
export const afterwards = (land, things, needs = null) => ({
  kind: {
    always: true,
    start(it, w) {
      for (const one of it.own ?? []) w.remove(one)
      it.own = null
      later.step(it, w)
    },
    step: (it, w) => later.step(it, w),
  },
  things,
  needs,
  signal: homeOf(land),
  id: 'after-' + land,
  x: things[0].x,
  y: things[0].y,
  w: 16,
  h: 16,
  free: true,
})
const later = {
  step(it, w) {
    if (!it.own && w.on(it.land, it.signal) && (!it.needs || w.found.has(it.needs)))
      it.own = it.things.map((one) => w.add(it.land, one))
  },
}

const flying = 5
/** Every bird near a landmark goes up when its piece clicks home, and comes back. */
export const birds = (land, x, y) =>
  landmark(land, {
    id: 'birds-' + land,
    x,
    y,
    w: 300,
    h: 200,
    layer: 6,
    whole: {
      over(it, { d }, w, t, age) {
        if (age > flying || w.reduced) return
        for (let n = 0; n < 14; n++) {
          const late = age - speck(n, 1) * 0.4
          if (late < 0) continue
          const p = Math.min(1, late / (flying - 0.6))
          const up = Math.sin(p * Math.PI)
          const side = n % 2 ? 1 : -1
          const u = R(it.x + side * (24 + speck(n, 2) * 90) + side * up * (30 + speck(n, 3) * 70))
          const v = R(it.y - speck(n, 4) * 30 - up * (70 + speck(n, 5) * 70))
          const wing = [-2, 0, 2, 0][Math.floor(age * 11 + n) % 4]
          d(ink, u - 1, v, 3, 2)
          for (const k of [-1, 1]) {
            d(ink, u + k * 2, v + (wing >> 1), 2, 1)
            d(ink, u + k * 4, v + wing, 2, 1)
          }
        }
      },
    },
  })

/** One of Nell's posts from the ground at `x` up to `top`, with her red thread round it. */
export function prop({ d, line }, x, top, foot, lean = 0) {
  line(ink, x + lean - 1, top, x - 1, foot, 7)
  line(wood.dark, x + lean, top, x, foot, 5)
  line(wood.face, x + lean, top, x, foot, 3)
  line(wood.light, x + lean, top, x, foot, 1)
  const v = R(top + (foot - top) * 0.32)
  const u = R(x + lean * 0.68)
  for (const k of [0, 3, 6]) d('#c8434f', u - 1, v + k, 7, 2)
  d('#e98a70', u - 1, v, 7, 1)
}

/** A plank she has put across, nailed at both ends. */
export function plank({ d }, x, y, wide) {
  d(ink, x - 1, y - 1, wide + 2, 8)
  d(wood.dark, x, y, wide, 6)
  d(wood.face, x, y, wide, 4)
  d('#ffcc87', x, y, wide, 1)
  for (const u of [3, wide - 5]) d(iron.light, x + u, y + 2, 2, 2)
}

/** A missing piece in the face of a landmark. Where a task comes first
 * the handheld or the lens can still look through to the other side. */
export function foremost(art, scar = null) {
  const hole = greatHole({ art })
  function atop(it, b, w, t) {
    if (scar && !it.filled) {
      const lit = w.gear.tools.pocket.lights().some((p) => Math.hypot(p.x - it.x, p.y - it.y + 40) < 94)
      if (!lit && !w.hero.old) {
        if (w.found.has(scar.after)) {
          // A notch, one fifth the size of the piece, in the local material.
          const x = it.x - 8
          const y = it.y - 48
          const [dark, rim] = scar.tones
          const [col, row] = it.gap
          for (let j = 0; j < 5; j++) {
            const start = x + (j === row && !col ? 3 : 0)
            const wide = j === row ? 12 : 15
            b.d(dark, start, y + j * 3, wide, 3)
            b.d(rim, start, y + j * 3 + 3, wide)
          }
          b.d(rim, x + 5, y + 5, 5, 5)
          b.d(dark, x + 6, y + 6, 3, 3)
        }
        return
      }
      // The glass and the old page open a window above the working parts.
      const { ctx } = b
      ctx.save()
      ctx.translate(it.x, it.y - 72)
      ctx.scale(0.5, 0.5)
      ctx.translate(-it.x, 72 - it.y)
      hole.kind.paint(it, b, w, t)
      ctx.restore()
      return
    }
    hole.kind.paint(it, b, w, t)
  }
  return { ...hole, kind: { ...hole.kind, layer: 0, paint: undefined, atop } }
}
