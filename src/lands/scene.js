import { brush } from '../art/brush.js'
import { marker } from '../interiors/trail.js'
import { shining } from '../lighting/lights.js'
import { painted } from './kit/paint/cells.js'
import { leaves } from './kit/paint/leaves.js'
import { darkness } from './kit/paint/dark.js'
import { rockAround } from './kit/paint/sealed.js'
import { waters } from './kit/paint/water.js'
import { words } from './kit/text/front.js'
import { screens } from './kit/screen/index.js'
import { size, air, colOf, rowOf, leftOf, topOf } from './kit/tiles.js'
import { heardRings } from './sound/rings.js'

// Drawings of small things reach out over them, and E stands clear of that.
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

  function uncover(ctx, land, view, leaves) {
    const { ox, oy, W, H } = view
    for (const v of land.veils) {
      if (v.open >= 1) continue
      const { cols } = land.sheet
      const inSight = (cells) =>
        [...cells]
          .map((i) => [leftOf(land.col0 + (i % cols)), topOf(land.row0 + Math.floor(i / cols))])
          .filter(([x, y]) => x + size > ox && x < ox + W && y + size > oy && y < oy + H)
      const squares = inSight(v.cells)
      if (!squares.length) continue
      ctx.save()
      ctx.beginPath()
      // The light on an edge reaches this far into the rock behind it, and the cover has to hide that too.
      for (const [x, y] of squares) ctx.rect(x - rim, y - rim, size + 2 * rim, size + 2 * rim)
      for (const [x, y] of inSight(rockAround(land, v))) ctx.rect(x, y, size, size)
      ctx.clip()
      ctx.globalAlpha = 1 - v.open
      cells.show(ctx, land, leaves, true)
      ctx.restore()
    }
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
      const lands = [...w.lands.values()].filter((land) => land.sheet && inView(land, view))
      const scenes = lands.map((land) => ({ ...view, t, land, g, w, leaves: leaves(w, land, view) }))
      ctx.save()
      ctx.translate(-ox, -oy)
      const b = brush(ctx)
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
