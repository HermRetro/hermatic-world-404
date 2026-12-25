import { clamp } from '@hermretro/hermatic-engine/core/math'
import { brush } from '../art/brush.js'
import { trailSign, marker } from '../interiors/trail.js'
import { beyond } from '../lighting/air.js'
import { cover, shining } from '../lighting/lights.js'
import { borders } from './borders.js'
import { neighbours } from './kit/paint/borders.js'
import { painted } from './kit/paint/cells.js'
import { hoursKey } from './kit/paint/key.js'
import { cell } from './kit/paint/ground.js'
import { alone, clearing, drawn } from './kit/paint/country.js'
import { fringeOf } from './kit/paint/fringe.js'
import { hems } from './kit/paint/hems.js'
import { around, leaves } from './kit/paint/leaves.js'
import { begin } from './kit/paint/patience.js'
import { darkness } from './kit/paint/dark.js'
import { shaded } from './kit/paint/shaded.js'
import { coverOf } from './kit/paint/sealed.js'
import { skies } from './kit/paint/skies.js'
import { waters } from './kit/paint/water.js'
import { words } from './kit/text/front.js'
import { screens } from './kit/screen/index.js'
import { size, air, colOf, rowOf, leftOf, topOf } from './kit/tiles.js'
import { heardRings } from './sound/rings.js'

// Drawings of small things reach out over them, and E stands clear of that.
const tiny = 28

// Draws every land the camera can see, in the same coordinates and under the
// same light as the old trails.
export function landView() {
  const cells = painted()
  const night = darkness()
  const dim = shaded()
  const meet = neighbours()
  const mingle = skies()
  const hang = hems()
  // What has shone in the picture behind her, and the colour of its dark, for what is painted before her.
  let lights = []
  let color
  const wrong = screens()
  const pools = new WeakMap()
  let world = null

  // Whether open air shows anywhere on the pages in sight, or just beside it: a wall may be broken off there.
  function outdoors({ pages, col0, row0 }, leaves) {
    return leaves.some(({ name, rects }) => {
      const { bits, cols } = pages.get(name)
      return rects.some(([x, y, w, h]) => {
        for (let r = rowOf(y) - row0 - 1; r <= rowOf(y + h - 1) - row0 + 1; r++)
          for (let c = colOf(x) - col0 - 1; c <= colOf(x + w - 1) - col0 + 1; c++)
            if (c >= 0 && c < cols && bits[r * cols + c] & air) return true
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

  function uncover(ctx, land, view, leaves) {
    const { ox, oy, W, H } = view
    const { cols } = land.sheet
    /** @type {(square: number[], far: number) => boolean} */
    const inside = ([x, y], far) =>
      x + size > ox - far && x < ox + W + far && y + size > oy - far && y < oy + H + far
    for (const v of land.veils) {
      if (v.open >= 1) continue
      const near = coverOf(land, v)
        .map((i) => [leftOf(land.col0 + (i % cols)), topOf(land.row0 + Math.floor(i / cols))])
        .filter((square) => inside(square, cell))
      cells.soon(land, leaves, near, true)
      const squares = near.filter((square) => inside(square, 0))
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

  /**
   * The part of a rectangle that is in the picture.
   * @param {number[]} rect
   */
  function meeting(rect, { ox, oy, W, H }) {
    const [x, y, w, h] = rect
    const [left, top] = [Math.max(x, ox), Math.max(y, oy)]
    return [left, top, Math.min(x + w, ox + W) - left, Math.min(y + h, oy + H) - top]
  }

  /** The far country of a land in some rectangles, with nothing of the old road's woods left behind it. */
  function farCountry(ctx, land, scene, rects, own = true) {
    const { backdrop, country } = land.look
    if (!backdrop && country) return
    const seen = rects.map((rect) => meeting(rect, scene)).filter(([, , w, h]) => w > 0 && h > 0)
    if (!seen.length) return
    const only = (parts, paint) => {
      ctx.save()
      ctx.beginPath()
      for (const part of parts)
        if (country) ctx.rect(...part)
        else clearing(ctx, scene.w, land, part)
      ctx.clip()
      paint()
      ctx.restore()
    }
    if (!country)
      only(own ? seen.flatMap((rect) => drawn(land, rect)) : seen, () =>
        ctx.clearRect(scene.ox, scene.oy, scene.W, scene.H),
      )
    if (backdrop) only(seen, () => backdrop(ctx, scene))
  }

  // The backdrop may go on past the land, so that whoever stands at its end does not see the woods of the old
  // road beside it; with `rock` it is the land's own rock that goes on. Neighbours are painted afterwards and stay
  // whole.
  function outskirts(ctx, land, scene) {
    if (!land.look.beyond) return
    if (land.look.beyond.rock) return cells.show(ctx, land, around(scene.w, land, scene))
    const { left, top, right, bottom } = beyond(land)
    const rects = [
      [left, top, right - left, land.top - top],
      [left, land.bottom, right - left, bottom - land.bottom],
      [left, land.top, land.left - left, land.bottom - land.top],
      [land.right, land.top, right - land.right, land.bottom - land.top],
    ]
    farCountry(ctx, land, scene, rects, false)
  }

  /** Lamps and glowing plants of the old road shine through nothing that is painted over them. */
  function smother(ctx, lands, { ox, oy }) {
    const covering = lands.filter(({ look }) => look.backdrop || !look.country).map(beyond)
    if (covering.length) cover(ctx, (x, y) => covering.some((b) => holds(b, x + ox, y + oy)))
  }

  function ground(ctx, land, scene) {
    const { look, left, top, right, bottom } = land
    if (outdoors(land, scene.leaves)) {
      farCountry(ctx, land, scene, [[left, top, right - left, bottom - top]])
      mingle(ctx, land, scene, (own, other) => other.look.backdrop(own, { ...scene, land: other }))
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
    /**
     * How much of what lies behind the lands is to be seen: `road` whether anything of the old road is, `sky`
     * whether the sky is.
     */
    past({ wild: w }, view) {
      const land = alone(w, view)
      return { road: !land, sky: !land || outdoors(land, leaves(w, land, view)) }
    },
    /** Everything behind her. */
    paint(ctx, g, view, t) {
      const w = g.wild
      begin()
      // Nobody comes back to the ground of the game before.
      if (w !== world) cells.clear()
      world = w
      meet(w.lands.values(), borders)
      const { ox, oy } = view
      const lands = [...w.lands.values()].filter(
        (land) => land.sheet && [beyond(land), ...fringeOf(land)].some((part) => inView(part, view)),
      )
      const scenes = lands.map((land) => ({ ...view, t, land, g, w, leaves: leaves(w, land, view) }))
      ctx.save()
      ctx.translate(-ox, -oy)
      const b = brush(ctx)
      smother(ctx, lands, view)
      // Where two of them go on past their ends, the one she is nearer to is right.
      const away = ({ land: { left, right, top, bottom } }) =>
        Math.max(left - ox - view.W / 2, ox + view.W / 2 - right, 0) +
        Math.max(top - oy - view.H / 2, oy + view.H / 2 - bottom, 0)
      for (const scene of [...scenes].sort((a, b) => away(b) - away(a)))
        outskirts(ctx, scene.land, scene)
      for (const scene of scenes) ground(ctx, scene.land, scene)
      hang(ctx, w, lands, view)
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
      // A little of the room answers her wherever she is.
      lights = [{ x: g.hero.x - ox, y: g.hero.y - 18 - oy, radius: 40, power: 0.5 }, ...shining(ctx)]
      color = w.landOf(g.hero.x, g.hero.y - 10)?.look?.dark
      if (w.dark > 0.02) night(ctx, lights, w.dark, color)
      ctx.save()
      ctx.translate(-ox, -oy)
      w.gear.shine(b, t, ctx)
      ctx.restore()
      cells.tidy(view)
    },
    /** Whoever lives far behind the old road, in front of its woods and behind its hills. */
    behind(ctx, g, view, t) {
      const w = g.wild
      const road = w.lands.get('road')
      if (!road.look?.backdrop) return
      ctx.save()
      ctx.translate(-view.ox, -view.oy)
      road.look.backdrop(ctx, { ...view, t, land: road, g, w })
      ctx.restore()
    },
    /** What stands before the old doors, posts and cliffs of the road, and still behind her. */
    atop(ctx, g, view, t) {
      const w = g.wild
      ctx.save()
      ctx.translate(-view.ox, -view.oy)
      const b = brush(ctx)
      for (const it of near(w, view)) it.kind.atop?.(it, b, w, t)
      ctx.restore()
    },
    /** Everything before her: leaves, glass, words. */
    front(ctx, g, view, t, choice) {
      const w = g.wild
      ctx.save()
      ctx.translate(-view.ox, -view.oy)
      const b = brush(ctx)
      // Leaves and posts before her go with the place when a cloud or a tunnel takes it away.
      const clear = 1 - (g.hero.ride?.cover ?? 0)
      const shade = (paint) => dim(ctx, view, { lights, dark: w.dark, color }, paint)
      for (const it of near(w, view)) {
        const { kind } = it
        if (!kind.near || !(it.trip || clear)) continue
        ctx.globalAlpha = it.trip ? 1 : clear
        const dark = typeof kind.shaded === 'function' ? kind.shaded(it) : kind.shaded
        if (dark) shade((own) => kind.near(it, own === ctx ? b : brush(own), w, t))
        else kind.near(it, b, w, t)
      }
      ctx.globalAlpha = 1
      w.gear.front(b, t, ctx)
      ctx.globalAlpha = clear
      for (const land of clear ? w.lands.values() : [])
        if (land.look?.front && inView(land, view))
          land.look.front(ctx, { ...view, t, land, g, w, shade })
      ctx.globalAlpha = 1
      heardRings(b, w, view)
      w.gear.glass(b, t, ctx)
      const free = !w.paper && !w.rewinding && !g.hero.ride && !g.hero.looking && !g.hero.climbing
      if (free && choice?.run) trailSign(b, g, t, choice)
      const target = free && !choice?.run && w.target(g.hero)
      // Whoever is speaking has the plate over them; E goes on with it.
      if (target && w.line?.it !== target.it) {
        const { it } = target
        const { x = 0, y = Math.min(0, it.h - tiny), rise } = it.sign ?? it.kind.sign ?? {}
        // She can reach a cord or pane of glass even when its top is well out of sight.
        const at = rise ? Math.min(g.hero.y, it.y) - rise : it.y - it.h - 14 + y
        // On a narrow screen the nearer end of a broad thing may be all she sees.
        const edge = clamp(it.x + x, view.ox + 12, view.ox + view.W - 12)
        marker(b, Math.abs(edge - it.x) <= it.w / 2 ? edge : it.x + x, at, t, true)
      }
      if (!w.paper && !w.rewinding && w.sky.untold(g.hero)) hoursKey(b, g.hero.x, g.hero.y - 80, t)
      ctx.restore()
      words(ctx, w, view, t)
    },
  }
}
