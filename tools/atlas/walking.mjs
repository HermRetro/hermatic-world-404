import { routes, walking, renderer } from './walk-scene.mjs'
import { walkSession } from './walk-session.mjs'

export function startWalk(camera, frame, settings) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const session = walkSession(routes, walking, camera, frame, { ...settings, reduced })
  const view = renderer()
  let generation = 0
  return {
    rate: session.rate,
    climbs: session.climbs,
    step: session.step,
    save: session.save,
    load(value) {
      session.load(value)
      generation++
    },
    draw(dt) {
      // Snap the camera on seek without changing the simulation's warp.
      const game = session.game
      view.paint(generation ? { ...game, warp: game.warp + 1000000 * generation } : game, dt)
      return view.image
    },
    location: session.location,
    prompt: session.prompt,
  }
}
