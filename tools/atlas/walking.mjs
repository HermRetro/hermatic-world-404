import { routes, walking, renderer, traversal } from './walk-scene.mjs'
import { walkSession } from './walk-session.mjs'
import { playtestSound } from './sound.mjs'

// Older checkouts only have the road game. Keep that Studio usable.
const audio = import.meta.glob('../../src/explore/sound.js', { eager: true, import: 'audio' })
const connectSound = playtestSound(audio['../../src/explore/sound.js'])

export function startWalk(camera, frame, settings) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const session = walkSession(routes, walking, camera, frame, { ...settings, reduced }, traversal)
  const view = renderer()
  const sound = connectSound(settings.sound)
  let event,
    generation = 0
  return {
    rate: session.rate,
    climbs: session.climbs,
    pause: sound?.pause,
    dispose: sound?.dispose,
    step(input) {
      event = session.step(input) ?? event
    },
    save: session.save,
    load(value) {
      session.load(value)
      event = undefined
      generation++
    },
    draw(dt) {
      // Snap the camera on seek without changing the simulation's warp.
      const game = session.game
      view.paint(generation ? { ...game, warp: game.warp + 1000000 * generation } : game, dt)
      sound?.update(game, dt, event)
      event = undefined
      return view.image
    },
    location: session.location,
    prompt: session.prompt,
  }
}
