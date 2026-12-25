import { ink } from '../../../../art/brush.js'
import { rope } from '../../../kit/parts/movers/machinery.js'
import { toward } from '../../../kit/numbers.js'
import { fits } from '../../../kit/body.js'
import { size } from '../../../kit/tiles.js'

// A rope round her waist, and up she goes, five squares, with her legs dangling.
const high = 5 * size
const pace = 60

/** `it` is where the rope comes down from. It holds her until the sentence is over or she lets herself down. */
export function sling(it, w) {
  const h = w.hero
  if (h.hold || h.ride || !h.ground) return false
  const foot = h.y
  let up = true
  const hold = {
    kind: 'sling',
    stance: 'hang',
    weight: 0,
    prompt: () => 'Let go',
    step(her, input, dt) {
      her.vx = her.vy = 0
      const goal = up ? foot - high : foot
      const y = toward(her.y, goal, pace * dt)
      if (fits(w, her, Math.round(her.x), Math.round(y))) her.y = y
      it.rope = { x: her.x, y: her.y - 26 }
      if (input.jump || input.use || (!up && her.y >= foot - 0.5)) drop(her)
    },
  }
  function drop(her) {
    her.hold = null
    her.ground = null
    it.rope = it.sling = null
  }
  h.ground = null
  h.hold = hold
  it.sling = () => (up = false)
  w.noise('ropes', h.x, h.y)
  return true
}

/** The rope itself, from the roof or the yard. */
export function paintSling(it, b, w) {
  if (!it.rope || w.hero.hold?.kind !== 'sling') return
  const [x, y] = [Math.round(it.rope.x), Math.round(it.rope.y)]
  rope(b, x, it.high, y - 8)
  b.line(ink, x, y - 8, x - 7, y + 6, 2)
  b.line(ink, x, y - 8, x + 7, y + 6, 2)
  b.d(ink, x - 8, y + 5, 17, 4)
  b.d('#ffcc87', x - 7, y + 6, 15, 2)
}
