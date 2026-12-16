import { machinery } from './details/works.js'
import { cistern, mistwayLife } from './details/reef.js'
import { brush, ink, violet, rose, peach, cream } from '../brush.js'
import { glow, star, lamp } from '../interiors/details.js'
import { marker } from '../interiors/trail.js'
import { connection, mechanism } from './play.js'
import { vines, crates, boards, east, lamp as beacon, relic, hollow } from '../regions/lantern-hollow.js'
import { stone, roof } from './stone.js'

const S = Math.sin
function crate(b, actor, state, locked) {
  const { d, line } = b
  const x = state.x - actor.half,
    y = state.y - actor.height,
    w = actor.half * 2
  d(ink, x, y, w, w)
  d('#6d3746', x + 2, y + 2, w - 4, w - 4)
  for (let i = 3; i < w - 3; i += 6) d('#975049', x + i, y + 2, 5, w - 4)
  for (const side of [2, w - 5]) {
    d(rose, x + side, y + 2, 3, w - 4)
    d(peach, x + 1, y + side, w - 2, 2)
    d(ink, x + 3, y + side, 2, 2)
    d(ink, x + w - 5, y + side, 2, 2)
  }
  line('#462943', x + 4, y + 5, x + w - 7, y + w - 6, 3)
  line(peach, x + 4, y + 4, x + w - 6, y + w - 6, 2)
  line(rose, x + 4, y + w - 6, x + w - 6, y + 4, 2)
  if (actor.buoyant) {
    d(ink, x + 1, y + w - 8, w - 2, 5)
    d('#54bfc1', x + 2, y + w - 7, w - 4, 3)
    d(cream, x + 3, y + w - 7, 5)
  } else {
    b.disk(ink, state.x, y + 15, 7)
    b.disk(locked ? '#86ffdc' : peach, state.x, y + 15, 5)
    d(ink, state.x - 2, y + 13, 5, 5)
  }
}
function vinesAndFalls(b, g, t, left, right, top, bottom) {
  const { d, disk } = b
  const target = connection(g)
  for (const v of vines) {
    const { x, top: a, bottom: z } = v
    if (x < left - 42 || x > right + 42 || a.y > bottom + 42 || z.y < top) continue
    if (v.id === 'hollow:falls') {
      for (let i = -14; i < 15; i++) {
        const h = z.y - a.y
        d(i % 4 ? '#365675' : '#508299', x + i, a.y, 1, h)
        const u = (t * 0.91 + (i + 17) * 0.16) % 1
        d('#95c7cc', x + i, a.y + h * u * u, 1, 1 + 7 * u)
        disk('#89d7dd', x + i, z.y - 3 - 3 * S(t * 5 + i), 2)
      }
    }
    d(ink, x - 12, a.y, 25, 9)
    for (const k of [-7, 7]) {
      d('#162739', x + k - 2, a.y - 4, 5, z.y - a.y + 7)
      d('#589480', x + k, a.y - 4, 2, z.y - a.y + 4)
      for (let j = a.y + 3; j < z.y - 6; j += 9) {
        d('#86cd9b', x - 7, j, 15, 2)
        if (j % 4 < 2) {
          const tug =
            g.hero.climbing && Math.abs(x - g.hero.x) < 10
              ? 5 * Math.max(0, 1 - Math.abs(j - g.hero.y) / 90)
              : 0
          const u =
            x + k * 1.8 + S(t * 2 + j) * (1 + tug) + S(t * 2 + j * 0.03) * g.world.zones[1].wind * 2
          disk('#316465', u, j + 1, 5, 3)
          d('#9edb92', u - 3, j - 1, 4)
        }
      }
    }
    for (const point of [a, z]) {
      if (g.trail !== point.trail || g.hero.climbing) continue
      const near = target?.id === v.id
      if (g.started || near) marker(b, x, point.y - (near ? 62 : 22), t, near)
    }
  }
}
function barrier(b) {
  const { d, line } = b
  for (let x of [boards.left, boards.right - 7]) {
    d(ink, x - 2, 388, 11, 87)
    d('#bd6952', x, 390, 6, 85)
    d(peach, x, 390, 1, 85)
  }
  for (let i = 0; i < 3; i++) {
    const y = 403 + i * 24
    line(ink, boards.left - 12, y, boards.right + 6, y - 8, 9)
    line(rose, boards.left - 11, y + 1, boards.right + 6, y - 7, 6)
    line(peach, boards.left - 11, y + 1, boards.right + 10, y - 7)
    d(ink, boards.left, y + 1, 2, 2)
  }
}
export function underLake() {
  const drawStone = stone()
  return (ctx, g, t, x, y, W, H) => {
    if (x > 1380 || x + W < -850 || y > 1020 || y + H < 100) return
    ctx.save()
    ctx.translate(-x, -y)
    drawStone(ctx, x, y, W, H)
    const b = brush(ctx)
    const visible = (a, z, w, h) => a + w >= x && a <= x + W && z + h >= y && z <= y + H
    const on = g.discoveries.has(beacon.id)
    if (visible(-680, 330, 454, 390)) machinery(b, g, t, visible)
    if (visible(-230, 580, 458, 244)) cistern(b, g, t)
    if (visible(703, 369, 265, 143)) mistwayLife(b, t, g.discoveries.has(boards.id), visible)
    for (const a of crates) {
      const state = g.machines[a.id]
      if (visible(state.x - 18, state.y - 36, 36, 36))
        crate(b, a, state, a.plate && g.discoveries.has(a.plate))
    }
    if (visible(boards.left - 19, 382, 57, 110)) {
      if (!g.discoveries.has(boards.id)) barrier(b)
      else
        for (const x of [boards.left - 9, boards.right + 7]) {
          const y = Math.round(east.surface(x))
          b.line(ink, x - 7, y - 5, x + 2, y - 10, 6)
          b.line(rose, x - 6, y - 5, x + 2, y - 9, 3)
          b.d(peach, x + 3, y - 9, 3, 2)
        }
    }
    for (let u = -480; u < 1200; u += 126) {
      const v = roof(u) + 36
      if (!visible(u - 42, v - 42, 84, 90)) continue
      if (on || u > 200) lamp(b, u, v, t, 37)
      else b.d(violet, u - 4, v, 9, 11)
      if (on) glow(b, u, v + 6, 42)
    }
    for (let i = 0; i < 94; i++) {
      const u = -649 + ((i * 119) % 1830) + 5 * S(i + t)
      const v = 412 + 37 * S(i * 17 + t * 0.83)
      if (!visible(u, v, 4, 4) || v < roof(u) + 8) continue
      b.d(S(i + t * 2) > 0.25 ? cream : '#7bc8c7', u, v, 2)
    }
    const season = g.world.zones[1]
    if (season.event === 'bloom')
      for (let u = -640; u < 1200; u += 21) {
        if (u < x - 28 || u > x + W + 28) continue
        const v = roof(u) + 10 + S(t + u) * 3
        b.line('#436179', u, roof(u), u, v)
        b.disk('#88ffdc', u, v, 4, 3)
        if (u % 2 === 0) glow(b, u, v, 18, true)
      }
    vinesAndFalls(b, g, t, x, x + W, y, y + H)
    if (g.discoveries.has(relic.id)) {
      for (let x of [-627, -303, ...vines.map((v) => v.x)]) {
        const y = roof(x) + 22
        if (!visible(x - 32, y - 32, 64, 64)) continue
        glow(b, x, y, 26, true)
        b.disk('#65dccf', x, y, 6)
        star(b, x, y, 3)
      }
    }
    if (g.trail === hollow) {
      const p = mechanism(g)
      if (p) marker(b, g.hero.x, g.hero.y - 60, t, true)
      if (!g.discoveries.has(beacon.id) && p?.id !== beacon.id) marker(b, -627, 387, t, false)
      if (!g.discoveries.has(boards.id) && p?.id !== boards.id)
        marker(b, (boards.left + boards.right) / 2, 378, t, false)
    }
    ctx.restore()
  }
}
