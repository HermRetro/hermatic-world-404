// Small things that answer a hand. Each is told only how long ago she touched it, and paints itself by that.
//
//   touch({ verb: prompts.ring, sound: 'chime', lasts: 1.2, paint(b, x, y, u, w) { ... } })
//
// `u` runs from 0 to 1 while it answers and is null at rest. `then(it, w, h)` is what else happens at once,
// `during(it, w, age, dt)` in every step of the answer, `after(it, w)` at its end; `reach` how near she has to be. With reduced motion it goes straight to what it looks like in the middle.
/** @param {Record<string, any>} options */
export function touch({
  verb,
  sound = null,
  lasts = 1,
  paint,
  then,
  during,
  after,
  reach = 14,
  ...own
}) {
  const kind = {
    reach,
    layer: own.layer ?? -2,
    always: !!(during || after),
    start(it) {
      Object.assign(it, { at: -99, told: true, times: 0 })
    },
    prompt: () => verb,
    use(it, w, h) {
      Object.assign(it, { at: w.time, told: false, times: it.times + 1 })
      if (sound) w.noise(sound, it.x, it.y - it.h / 2)
      then?.(it, w, h)
      return 'operate'
    },
    step(it, w, dt) {
      if (it.told) return
      const age = w.time - it.at
      during?.(it, w, age, dt)
      if (age < lasts) return
      it.told = true
      after?.(it, w)
    },
    paint(it, b, w, t) {
      const u = (w.time - it.at) / lasts
      paint?.(
        b,
        Math.round(it.x),
        Math.round(it.y),
        u < 0 || u >= 1 ? null : w.reduced ? 0.5 : u,
        w,
        it,
        t,
      )
    },
  }
  return { w: 16, h: 16, free: true, ...own, kind }
}
/** Swings out and comes to rest: from -1 to 1. */
export const swing = (u, times = 3) => (u === null ? 0 : Math.sin(u * Math.PI * 2 * times) * (1 - u))
