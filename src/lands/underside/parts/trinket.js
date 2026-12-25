import { still } from '../../kit/paint/decor.js'
import { ring } from '../../kit/parts/finds/rings.js'
import { penOf } from '../look/pair.js'

// Small things that answer E and are good for nothing else. Every one of them is drawn from its foot upwards and
// stands on a floor, or on a ceiling with its head down, like everything here.
const R = Math.round

/**
 * Where a thing stands: on the floor whose first solid row is `floor`, or on the lower face of row `face`. The
 * middle of column 12 is 12, the edge between it and the next one 12.5.
 * @param {any} thing
 */
export function stood({ col, floor, face, ...thing }) {
  const whole = Math.floor(col)
  const turned = face !== undefined
  return {
    square: [whole, turned ? face + 1 : floor - 1],
    dx: R((col - whole) * 16),
    turned,
    hang: turned,
    // Its mark stands on the side of its head.
    ...(turned && { sign: { x: 0, y: thing.h + 20 } }),
    ...thing,
  }
}

/** A pen like that of `penOf`, for what moves on a thing in the world. */
export function penAt(b, it) {
  const left = R(it.x) - (it.w >> 1)
  const [top, foot] = [R(it.y) - it.h, R(it.y)]
  return (tone, x, y, w = 1, h = 1) => b.d(tone, left + x, it.turned ? top + y : foot - y - h, w, h)
}

/** Draws what never moves about a thing: `it.stands(p)`, once. */
export function standing(it, b) {
  if (!it.stands) return
  it.draw ??= still(it.w, it.h, ({ d }) => it.stands(penOf(d, it.h, it.turned)))
  it.draw(b.ctx, it.x, it.y)
}

const middle = (it) => it.y - it.h / 2

const kind = {
  start(it) {
    // Its letter is where its foot is, also on a ceiling.
    if (it.turned) it.y = it.homeY + it.h
    it.touched = -99
    it.times = 0
  },
  step(it, w, dt) {
    it.each?.(it, w, dt)
  },
  prompt: (it, w) => (it.touch || it.sound) && w.meets(it) && (it.asks?.(it, w) ?? it.prompt),
  // People, animals and puzzles come first, and with a load in her hands she sets that down.
  both: true,
  first: (it) => it.before ?? -12,
  use(it, w) {
    const sounds = [it.sound ?? []].flat()
    const sound = sounds[it.times % sounds.length]
    it.touched = w.time
    it.times++
    if (sound) w.call(sound, it.x, middle(it), it, 160)
    if (it.rings) ring(w, it.land, it.x, middle(it), { from: 4, to: 24, lasts: 0.8 })
    return it.touch?.(it, w) ?? 'use'
  },
  paint(it, b, w, t) {
    if (!w.meets(it)) return
    standing(it, b)
    if (!it.moves) return
    const age = w.time - it.touched
    // Without motion it shows what it does in one picture, and that for just as long.
    const u = age >= it.lasts ? null : w.reduced ? 0.5 : age / it.lasts
    it.moves(penAt(b, it), { u, it, t, w, b })
  },
}

/**
 * - `col`, `floor` or `face` where it stands, see `stood`; `wide`, `tall` its size
 * - `stands(p)` draws once what never moves, `moves(p, { u, it, t, w, b })` the rest on every picture; `u` goes
 *   from 0 to 1 over `lasts` seconds after somebody touched it and is null otherwise
 * - `sound` what one hears, a list for one after the other; `rings` shows it as well
 * - `touch(it, w)` whatever else happens, `each(it, w, dt)` what it does by itself
 * - `before` so many pixels it is preferred to what stands around it, for small things beside wide ones;
 *   otherwise it gives way to whatever else answers there
 * - `prompt` the word beside the key, or `asks(it, w)` for one that depends
 * @param {any} options
 */
export const trinket = ({ wide, tall, prompt = 'Touch', lasts = 1, layer = -1, reach = 12, ...more }) =>
  stood({ kind: { ...kind, layer, reach }, w: wide, h: tall, prompt, lasts, ...more })
