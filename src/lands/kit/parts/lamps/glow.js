import { lamp } from './lamp.js'

const S = Math.sin

/**
 * A small living light with a mind of its own: 'moss', 'mushroom', 'crystal' or 'firefly'.
 *
 * - `mood` as for `lamp`; 'shy' by itself
 * - `follow` a firefly that comes along with her, never further than this many pixels from home
 *
 * @param {Record<string, any>} [options]
 */
export function glow({ look = 'moss', mood = 'shy', follow = 0, ...more } = {}) {
  if (look !== 'firefly') return lamp({ look, mood, ...more })
  const spec = lamp({ look, mood: follow ? undefined : mood, ...more })
  const { kind } = spec
  return {
    ...spec,
    free: true,
    kind: {
      ...kind,
      always: !!follow,
      layer: 4,
      step(it, w, dt) {
        kind.step(it, w, dt)
        wander(it, w, dt, follow)
      },
    },
  }
}

// It never flies straight, and hangs back a little above her shoulder.
function wander(it, w, dt, leash) {
  const h = w.hero
  const n = it.homeX * 0.7
  const beside = leash && Math.hypot(h.x - it.homeX, h.y - it.homeY) < leash
  const slow = w.reduced ? 0.3 : 1
  const x = (beside ? h.x - h.dir * 20 : it.homeX) + 13 * S(w.time * 0.9 * slow + n)
  const y = (beside ? h.y - 40 : it.homeY) + 9 * S(w.time * 1.3 * slow + n * 2)
  const ease = Math.min(1, dt * 2.4)
  it.x += (x - it.x) * ease
  it.y += (y - it.y) * ease
}
