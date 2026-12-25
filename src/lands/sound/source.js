/**
 * A place that sounds, and nothing to look at: put it where the thing that makes the noise is drawn.
 *
 * source({ sound: 'drip', every: 2.4 })
 * source({ sound: 'snore', every: 5, hidden: true })   // only for who sits still; shows a ring as well
 *
 * - `sound`   a name from voices.js, or any other word
 * - `every`   seconds from one to the next
 * - `range`   how far it carries in pixels
 * - `volume`  1 as it is
 * - `note`    a step of the scale for what rings
 * - `hidden`  heard once she sits still, through walls too, with a small ring that says where
 */
export function source({
  sound,
  every = 2.5,
  range = 420,
  volume = 1,
  note = 0,
  hidden = false,
  ...rest
}) {
  return { kind: sounding, sound, every, range, volume, note, hidden, ...rest }
}

// Two of them beside each other do not speak at once.
const turn = (it, time) => (time * (Math.abs(it.homeX + it.homeY) % 29)) / 29

const sounding = {
  start(it) {
    it.wait = turn(it, it.every)
  },
  // The console can record it.
  hum: (it) => it.sound,
  step(it, w, dt) {
    // What is hidden waits for her to listen, and then speaks up soon.
    if (it.hidden && w.quiet < 0.5) return void (it.wait = turn(it, Math.min(1, it.every)))
    if (!w.meets(it) || (it.wait -= dt) > 0) return
    it.wait += it.every
    const { sound, x, y, range, volume, note } = it
    w.noise(sound, x, y, { range, volume, note })
    if (it.hidden) w.rings.push({ name: sound, x, y: y - it.h / 2, range: 46, at: w.time })
  },
}
