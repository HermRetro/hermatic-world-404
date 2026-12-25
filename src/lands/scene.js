import { brush } from '../art/brush.js'
import { marker } from '../interiors/trail.js'
import { beyond } from '../lighting/air.js'
import { cover, shining } from '../lighting/lights.js'
import { painted } from './kit/paint/cells.js'
import { leaves } from './kit/paint/leaves.js'
import { darkness } from './kit/paint/dark.js'
import { waters } from './kit/paint/water.js'
import { words } from './kit/text/front.js'
import { screens } from './kit/screen/index.js'
import { size, air, solid, colOf, rowOf, leftOf, topOf } from './kit/tiles.js'
import { heardRings } from './sound/rings.js'

// Drawings of small things reach out over them, and E stands clear of that. `rim` is how far the light on an
// edge goes into the rock behind it; a look with a longer one says so in `reach`.
const tiny = 28
const rim = 18

// Draws every land the camera can see, in the same coordinates and under the
// same light as the old trails.
export function landView() {
  const cells = painted()
  const night = darkness()
  const wrong = screens()
  const pools = new WeakMap()
  let world = null

  // Whether open air shows anywhere on the pages in sight.
  function outdoors({ pages, col0, row0 }, leaves) {
    return leaves.some(({ name, rects }) => {
      const { bits, cols } = pages.get(name)
      return rects.some(([x, y, w, h]) => {
        for (let r = rowOf(y) - row0; r <= rowOf(y + h - 1) - row0; r++)
          for (let c = colOf(x) - col0; c <= colOf(x + w - 1) - col0; c++)
            if (bits[r * cols + c] & air) return true
        return false
      })
    })
  }

  const holds = ({ left, top, right, bottom }, x, y) => x >= left && x < right && y >= top && y < bottom

  const inView = (land, { ox, oy, W, H }) =>
    land.right > ox && land.left < ox + W && land.bottom > oy && land.top < oy + H

  // Things in sight, the farthest back first.
  function near(w, { ox, oy, W, H }) {
    const layer = (it) => it.layer ?? it.kind.layer ?? 0
    return w.awake
      .filter(
        (it) =>
          it !== w.carried &&
          w.here(it, false) &&
          it.x > ox - 160 - it.w &&
          it.x < ox + W + 160 + it.w &&
          it.y > oy - 120 &&
          it.y < oy + H + 160 + it.h &&
          !w.covered(it),
      )
      .sort((a, b) => layer(a) - layer(b))
  }

  // What a cover hides: the squares of the place, those that touch it, and the rock around them as far as the
  // light on the edges goes into it. With each stands how many squares it is away.
  function hiding({ look, sheet }, cells) {
    const { cols, rows, bits } = sheet
    const far = Math.ceil((look.reach ?? rim) / size)
    const all = new Map()
    for (const i of cells)
      for (let r = -far; r <= far; r++)
        for (let c = -far; c <= far; c++) {
          const [col, row] = [(i % cols) + c, Math.floor(i / cols) + r]
          const at = row * cols + col
          const away = Math.max(Math.abs(r), Math.abs(c))
          if (col < 0 || col >= cols || row < 0 || row >= rows) continue
          if ((away < 2 || bits[at] & solid) && away < (all.get(at) ?? Infinity)) all.set(at, away)
        }
    return all
  }

  function uncover(ctx, land, { ox, oy, W, H }, leaves) {
    for (const v of land.veils) v.hides ??= hiding(land, v.cells)
    const open = land.veils.filter((v) => v.open > 0)
    for (const v of land.veils) {
      if (v.open >= 1) continue
      const squares = []
      for (const [i, away] of v.hides) {
        const x = leftOf(land.col0 + (i % land.sheet.cols))
        const y = topOf(land.row0 + Math.floor(i / land.sheet.cols))
        if (x + size <= ox || x >= ox + W || y + size <= oy || y >= oy + H) continue
        // The rock between this and a place she has found belongs to the nearer of the two.
        if (!open.some((other) => other !== v && other.hides.get(i) <= away)) squares.push([x, y])
      }
      if (!squares.length) continue
      ctx.save()
      ctx.beginPath()
      for (const [x, y] of squares) ctx.rect(x, y, size, size)
      ctx.clip()
      ctx.globalAlpha = 1 - v.open
      cells.show(ctx, land, leaves, true)
      ctx.restore()
    }
  }

  // The backdrop may go on past the land, so that whoever stands at its end does not see the woods of the old
  // road beside it. Neighbours are painted afterwards and stay whole.
  function outskirts(ctx, land, scene) {
    if (!land.look.beyond || !land.look.backdrop) return
    const { left, top, right, bottom } = beyond(land)
    const rects = [
      [left, top, right - left, land.top - top],
      [left, land.bottom, right - left, bottom - land.bottom],
      [left, land.top, land.left - left, land.bottom - land.top],
      [land.right, land.top, right - land.right, land.bottom - land.top],
    ].filter(
      ([x, y, w, h]) =>
        w > 0 && h > 0 && inView({ left: x, top: y, right: x + w, bottom: y + h }, scene),
    )
    if (!rects.length) return
    within(ctx, rects)
    land.look.backdrop(ctx, scene)
    ctx.restore()
  }

  /** Lamps and glowing plants of the old road shine through nothing that is painted over them. */
  function smother(ctx, lands, { ox, oy }) {
    const covering = lands.filter((land) => land.look.backdrop).map(beyond)
    if (covering.length) cover(ctx, (x, y) => covering.some((b) => holds(b, x + ox, y + oy)))
  }

  function ground(ctx, land, scene) {
    const { look } = land
    if (look.backdrop && outdoors(land, scene.leaves)) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(land.left, land.top, land.right - land.left, land.bottom - land.top)
      ctx.clip()
      look.backdrop(ctx, scene)
      ctx.restore()
    }
    cells.show(ctx, land, scene.leaves)
    cells.expect(land, scene.leaves, scene)
    look.life?.(ctx, scene)
  }

  function within(ctx, rects) {
    ctx.save()
    ctx.beginPath()
    for (const rect of rects) ctx.rect(...rect)
    ctx.clip()
  }

  function water(ctx, land, scene) {
    if (!pools.has(land)) pools.set(land, waters(land.look.water))
    const wet = pools.get(land)
    for (const { name, rects } of scene.leaves) {
      if (scene.leaves.length > 1) within(ctx, rects)
      wet.still(ctx, { ...land, sheet: land.pages.get(name) }, scene, scene.t)
      if (scene.leaves.length > 1) ctx.restore()
    }
    for (const it of scene.w.awake) {
      if (it.land !== land || it.kind.paintsWater || !scene.w.here(it, false)) continue
      for (const pool of scene.w.poolsOf(it)) wet.pool(ctx, pool, scene.t)
    }
  }

  return {
    /** Everything behind her. */
    paint(ctx, g, view, t) {
      const w = g.wild
      // After a new game the lands have the same names, but not the ground she has changed.
      if (w !== world) cells.clear()
      world = w
      const { ox, oy } = view
      const lands = [...w.lands.values()].filter((land) => land.sheet && inView(beyond(land), view))
      const scenes = lands.map((land) => ({ ...view, t, land, g, w, leaves: leaves(w, land, view) }))
      ctx.save()
      ctx.translate(-ox, -oy)
      const b = brush(ctx)
      smother(ctx, lands, view)
      for (const scene of scenes) outskirts(ctx, scene.land, scene)
      for (const scene of scenes) ground(ctx, scene.land, scene)
      const things = near(w, view)
      for (const it of things) it.kind.paint?.(it, b, w, t)
      for (const scene of scenes) water(ctx, scene.land, scene)
      for (const it of things) it.kind.over?.(it, b, w, t)
      for (const { land, leaves } of scenes) uncover(ctx, land, view, leaves)
      w.gear.paint(b, t, ctx)
      w.bits.paint(b)
      for (const it of things) it.kind.shade?.(it, shining(ctx), view)
      ctx.restore()
      wrong(ctx, g, view, scenes, things)
      if (w.dark > 0.02) {
        // A little of the room answers her wherever she is.
        const own = { x: g.hero.x - ox, y: g.hero.y - 18 - oy, radius: 40, power: 0.5 }
        night(ctx, [own, ...shining(ctx)], w.dark)
      }
      ctx.save()
      ctx.translate(-ox, -oy)
      w.gear.shine(b, t, ctx)
      ctx.restore()
      cells.tidy()
    },
    /** Everything before her: leaves, glass, words. */
    front(ctx, g, view, t) {
      const w = g.wild
      ctx.save()
      ctx.translate(-view.ox, -view.oy)
      const b = brush(ctx)
      // Leaves and posts before her go with the place when a cloud or a tunnel takes it away.
      const clear = 1 - (g.hero.ride?.cover ?? 0)
      for (const it of near(w, view)) {
        ctx.globalAlpha = it.trip ? 1 : clear
        if (ctx.globalAlpha) it.kind.near?.(it, b, w, t)
      }
      ctx.globalAlpha = 1
      w.gear.front(b, t, ctx)
      ctx.globalAlpha = clear
      for (const land of clear ? w.lands.values() : [])
        if (land.look?.front && inView(land, view)) land.look.front(ctx, { ...view, t, land, g, w })
      ctx.globalAlpha = 1
      heardRings(b, w, view)
      w.gear.glass(b, t, ctx)
      const target = !w.paper && !w.rewinding && !g.hero.ride && !g.hero.looking && w.target(g.hero)
      // Whoever is speaking has the plate over them; E goes on with it.
      if (target && w.line?.it !== target.it) {
        const { it } = target
        const { x = 0, y = Math.min(0, it.h - tiny) } = it.kind.sign ?? {}
        marker(b, it.x + x, it.y - it.h - 14 + y, t, true)
      }
      ctx.restore()
      words(ctx, w, view, t)
    },
  }
}
