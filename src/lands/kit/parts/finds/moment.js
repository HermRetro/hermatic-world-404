import { hands } from '../../stance.js'
import { ink, peach, cream } from '../../../../art/brush.js'
import { speck } from '../../paint/raster.js'
import { called, got } from '../../text/gained.js'
import { measure, write } from '../../text/write.js'
import { described } from '../../../words.js'

const R = Math.round
const S = Math.sin

const shown = 1.7

/** Hers for good, whatever its name is. */
export function keep(it, w, sound) {
  w.keep(it)
  w.hero.shows = w.time + shown
  got(w, it.called || called(it.name) || described.one(it.look))
  found(it, w, sound)
}

/** The moment she gets something: a sound, a few sparks, and it begins to be `taken`. */
export function found(it, w, sound) {
  it.taken = w.time
  if (sound) w.noise(sound, it.x, it.y - 6)
  w.event = 'found'
  if (it.sets) w.set(it.land, it.sets, true, true)
  w.puff({ x: it.x, y: it.y - 6, count: 9, vy: -34, gravity: 36, colors: [peach, cream] })
}

// In her hand before her chest, with what it is called written over her head.
export function inHerHand(it, b, w, draw, tall) {
  const age = w.time - it.taken
  if (age > shown) return
  const { hero } = w
  const { front, back } = hands(hero)
  // One hand may be busy with her umbrella or a stick.
  const hand = (front.x - hero.x) * hero.dir > 5 ? front : back
  // From where it was it comes to her hand.
  const near = w.reduced ? 1 : Math.min(1, age * 6)
  const x = R(it.x + (hand.x + hero.dir * 2 - it.x) * near)
  const y = R(it.y + (hand.y + 1 - it.y) * near)
  draw(b, x, y, 1)
  if (!w.reduced && age < 0.9)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 2 * Math.PI + 0.5
      const far = 9 + age * 16
      b.d(i % 2 ? peach : cream, x + R(far * Math.cos(a)), y - tall / 2 + R(far * S(a)), 1, 1)
    }
  if (!it.called) return
  const wide = measure(it.called, 'small') + 6
  const over = R(hero.x)
  const top = R(hero.y) - (hero.low ? 24 : 38) - (w.carried?.h ?? 0) - 15
  b.d(ink, over - (wide >> 1) - 1, top, wide + 2, 10)
  b.d('#2b2a4d', over - (wide >> 1), top + 1, wide, 8)
  write(b, it.called, over, top + 3, { font: 'small', align: 'center', color: cream })
}

// Lands know it by the name it had while she held things over her head.
export { inHerHand as aloft }

// Every three seconds or so a light runs over it.
export function glint(b, w, x, y, wide, tall) {
  const age = w.reduced ? 0.12 : (w.time + 3 * speck(x, y)) % 3
  if (age > 0.4) return
  const u = x + R(wide * 0.2)
  const v = y - tall + 2
  const arm = age < 0.1 || age > 0.3 ? 1 : 2
  b.d(cream, u - arm, v, 2 * arm + 1, 1)
  b.d(cream, u, v - arm, 1, 2 * arm + 1)
}
