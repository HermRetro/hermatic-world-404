import { cool } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { topOf } from '../../kit/tiles.js'
import { speck } from '../../kit/paint/raster.js'
import { spark } from '../tower/times.js'

// Once in forty seconds, from a hole in the roof of the cave down to the rod of the belfry, for eight tenths of a
// second of T. Whoever stands still while it is there has all the time in the world to look at it. It is as firm
// as everything else that hangs, and has seven bends to put a foot on.
const R = Math.round
/** @type {[string, number][]} */
const layers = [
  ['#8cc6d0', 8],
  ['#ffcc87', 5],
  ['#fff3bb', 2],
]
const [core, edge, halo] = ['#fff3bb', '#ffcc87', '#8cc6d0']
const bends = 7
// In the hole it begins, two squares over the floor of the room up there.
const top = 3

/** Whether it is there at a time. */
export const strikes = (t) => t >= spark.from && t < spark.until

const kind = {
  always: true,
  layer: 3,
  start: (it) => (it.was = null),
  step(it, w) {
    const { land } = it
    const host = (it.host ??= land.things.find((one) => one.name === 'belfry'))
    it.x = R(host.x) + 40
    it.y = R(host.y) - host.h - 34
    it.head = topOf(land.row0 + top)
    const on = strikes(land.kept.t)
    if (on && it.was === false && Math.abs(w.hero.x - it.x) < 700) w.noise('thunder', it.x, it.head + 60)
    it.was = on
  },
  rope: (it) => (strikes(it.land.kept.t) ? [it.x, it.head, it.y + 34] : null),
  light: (it) => (strikes(it.land.kept.t) ? { x: it.x, y: it.y - 60, radius: 160 } : null),
  paint(it, b, w) {
    const { t } = it.land.kept
    if (!strikes(t)) return
    // It comes and goes softly, by T like all the rest.
    const much = Math.min(1, (t - spark.from) * 6 + 0.25, (spark.until - t) * 5 + 0.15)
    const { ctx } = b
    const long = it.y - it.head
    const spots = Array.from({ length: bends + 1 }, (_, n) => {
      const side = n && n < bends ? (n % 2 ? 1 : -1) * (5 + 6 * speck(n, 1, 71)) : 0
      return [
        it.x + R(side),
        it.head + R((long * (n + (n && n < bends ? speck(n, 2, 71) * 0.4 : 0))) / bends),
      ]
    })
    ctx.save()
    ctx.globalAlpha = much
    // A pale tree of small branches, and the trunk before it.
    for (let n = 1; n < bends; n++) {
      const [x, y] = spots[n]
      const way = n % 2 ? 1 : -1
      const [u, v] = [x + way * (14 + R(speck(n, 3, 71) * 20)), y + 14 + R(speck(n, 4, 71) * 16)]
      b.line(halo, x, y, u, v, 2)
      b.line(edge, x, y, R((x + u) / 2), R((y + v) / 2), 1)
      b.line(halo, u, v, u + way * 6, v + 12)
    }
    for (const [tone, thick] of layers)
      for (let n = 0; n < bends; n++) {
        const [[x, y], [u, v]] = [spots[n], spots[n + 1]]
        const off = (thick / 2) | 0
        b.line(tone, x - off, y, u - off, v, thick)
      }
    ctx.restore()
    for (let y = it.head; y < it.y; y += 70) emit(ctx, it.x, y, 84, cool, 0.55 * much)
    // A knot of light sits on the rod.
    b.disk(edge, it.x, it.y, 5)
    b.disk(core, it.x, it.y, 3)
  },
}

export const lightning = () => ({ kind, id: 'lightning', x: 0, y: 0, w: 60, h: 500, free: true })
