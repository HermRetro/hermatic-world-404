import { weather } from '../nature/weather.js'
import { Batch } from '@hermretro/hermatic-engine/rendering/batch'
import { surface } from '@hermretro/hermatic-engine/rendering/surface'
import { beginLights, illuminate, shadows } from './lights.js'
import { motes, atmosphere } from './air.js'
import { water } from './water.js'
import { particles } from './particles.js'
import { foreground } from './foreground.js'
import { floorAt } from '../trails/atlas.js'
import { open } from '../interiors/places.js'

export function lighting(ctx, avatar, redraw) {
  const batch = new Batch()
  const lights = []
  const draw = surface(ctx.canvas, redraw)
  const reflect = water(),
    shadow = shadows(),
    events = particles()
  let overlay
  return {
    get overlay() {
      return overlay
    },
    clear(layout) {
      batch.reset(layout.W, layout.H)
      overlay = draw(batch, null, null, layout.map)
      overlay.restore()
    },
    begin() {
      beginLights(ctx, lights)
    },
    finish(g, layout, ox, oy, t, reduced, hero, image, clip = null) {
      batch.reset(layout.W, layout.H)
      const room = g.room?.place.id
      // Interior artists paint all floors before the masonry seals the locked ones.
      const barrier = g.room?.place.links.find((link) => !open(g, link))
      const bottom = barrier ? barrier.top.y + 16 : Infinity
      const visible = barrier ? lights.filter((l) => l.y + oy < bottom) : lights
      const scene = {
        bottom,
        ...layout,
        g,
        ox,
        oy,
        t,
        // Where she was moved to a place that looks the same, the air has not moved.
        slid: g.wild?.shifted ?? 0,
        reduced,
        hero,
        turned: g.hero.turned,
        room,
        underground: room || g.hero.y > floorAt(g.hero.x) + 100,
        // In a cloud or a tunnel on her way she sees no weather.
        clear: 1 - (g.hero.ride?.cover ?? 0),
      }
      let source
      if (!g.room || g.room.scope === null) {
        atmosphere(batch, scene)
        weather(batch, scene)
        source = reflect(batch, scene, ctx.canvas, avatar)
        const { key, peak } = illuminate(batch, visible, scene)
        shadow(ctx, scene, avatar, image, key, peak)
        motes(batch, scene, visible)
        if (hero) events(batch, scene)
      }
      const near = draw(batch, source, clip, layout.map)
      overlay = near
      foreground(near, scene)
      near.restore()
    },
  }
}
