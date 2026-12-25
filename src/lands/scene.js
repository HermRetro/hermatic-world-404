import { brush } from '../art/brush.js'
import { marker } from '../interiors/trail.js'
import { shining } from '../lighting/lights.js'
import { painted } from './kit/paint/cells.js'
import { darkness } from './kit/paint/dark.js'
import { waters } from './kit/paint/water.js'
import { words } from './kit/text/front.js'
import { screens } from './kit/screen/index.js'
import { size, air, colOf, rowOf, leftOf, topOf } from './kit/tiles.js'
import { heardRings } from './sound/rings.js'

// Draws every land the camera can see, in the same coordinates and under the
// same light as the old trails.
export function landView() {
  const cells = painted()
  const night = darkness()
  const wrong = screens()
  const pools = new WeakMap()

  function outdoors(land, view) {
    const { sheet, col0, row0 } = land
    const { bits, cols, rows } = sheet
    const c0 = Math.max(0, colOf(view.ox) - col0)
    const c1 = Math.min(cols - 1, colOf(view.ox + view.W) - col0)
    const r0 = Math.max(0, rowOf(view.oy) - row0)
    const r1 = Math.min(rows - 1, rowOf(view.oy + view.H) - row0)
    for (let r = r0; r <= r1; r++)
      for (let c = c0; c <= c1; c++) if (bits[r * cols + c] & air) return true
    return false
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
          it.era !== 'then' &&
          it.x > ox - 160 - it.w &&
          it.x < ox + W + 160 + it.w &&
          it.y > oy - 120 &&
          it.y < oy + H + 160 + it.h &&
          !w.covered(it),
      )
      .sort((a, b) => layer(a) - layer(b))
  }

  function uncover(ctx, land, view) {
    const { ox, oy, W, H } = view
    for (const v of land.veils) {
      if (v.open >= 1) continue
      const { cols } = land.sheet
      const squares = []
      for (const i of v.cells) {
        const x = leftOf(land.col0 + (i % cols))
        const y = topOf(land.row0 + Math.floor(i / cols))
        if (x + size > ox && x < ox + W && y + size > oy && y < oy + H) squares.push([x, y])
      }
      if (!squares.length) continue
      ctx.save()
      ctx.beginPath()
      // The rock's painted edge wanders, so the cover reaches a little past it.
      for (const [x, y] of squares) ctx.rect(x - 5, y - 5, size + 10, size + 10)
      ctx.clip()
      ctx.globalAlpha = 1 - v.open
      cells.show(land, view, ' cover ', (image, x, y) => ctx.drawImage(image, x, y), 0)
      ctx.restore()
    }
  }

  function ground(ctx, land, scene) {
    const { look } = land
    if (look.backdrop && outdoors(land, scene)) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(land.left, land.top, land.right - land.left, land.bottom - land.top)
      ctx.clip()
      look.backdrop(ctx, scene)
      ctx.restore()
    }
    const page = scene.w.oldWorld ? ' old ' : ' '
    cells.show(land, scene, page, (image, x, y) => ctx.drawImage(image, x, y))
    look.life?.(ctx, scene)
  }

  function water(ctx, land, scene) {
    if (!pools.has(land)) pools.set(land, waters(land.look.water))
    const wet = pools.get(land)
    wet.still(ctx, land, scene, scene.t)
    for (const it of scene.w.awake) {
      const pool = it.land === land && !it.kind.paintsWater && it.kind.pool?.(it, scene.w)
      if (pool) wet.pool(ctx, pool, scene.t)
    }
  }

  return {
    clear: cells.clear,
    /** Everything behind her. */
    paint(ctx, g, view, t) {
      const w = g.wild
      const { ox, oy } = view
      const lands = [...w.lands.values()].filter((land) => land.sheet && inView(land, view))
      const scene = (land) => ({ ...view, t, land, g, w })
      ctx.save()
      ctx.translate(-ox, -oy)
      const b = brush(ctx)
      for (const land of lands) ground(ctx, land, scene(land))
      const things = near(w, view)
      for (const it of things) it.kind.paint?.(it, b, w, t)
      for (const land of lands) water(ctx, land, scene(land))
      for (const it of things) it.kind.over?.(it, b, w, t)
      for (const land of lands) uncover(ctx, land, view)
      w.gear.paint(b, t, ctx)
      w.bits.paint(b)
      ctx.restore()
      wrong(ctx, g, view, lands.map(scene), things)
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
        marker(b, it.x + (it.kind.sign?.x ?? 0), it.y - it.h - 14 + (it.kind.sign?.y ?? 0), t, true)
      }
      ctx.restore()
      words(ctx, w, view, t)
    },
  }
}
