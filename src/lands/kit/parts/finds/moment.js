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

// Over her head, with what it is called written above it.
export function aloft(it, b, w, draw, tall) {
  const age = w.time - it.taken
  if (age > shown) return
  const { hero } = w
  const x = R(hero.x)
  const rise = w.reduced ? 1 : Math.min(1, age * 5)
  const y = R(hero.y) - (hero.low ? 24 : 38) - R(8 * rise * (2 - rise))
  draw(b, x, y, 1)
  if (!w.reduced && age < 0.9)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 2 * Math.PI + 0.5
      const far = 9 + age * 16
      b.d(i % 2 ? peach : cream, x + R(far * Math.cos(a)), y - tall / 2 + R(far * S(a)), 1, 1)
    }
  if (!it.called) return
  const wide = measure(it.called, 'small') + 6
  const top = y - tall - 13
  b.d(ink, x - (wide >> 1) - 1, top, wide + 2, 10)
  b.d('#2b2a4d', x - (wide >> 1), top + 1, wide, 8)
  write(b, it.called, x, top + 3, { font: 'small', align: 'center', color: cream })
}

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
