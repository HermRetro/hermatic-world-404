import { about } from './leaves.js'

// When the Moon goes by they play, she on the harmonium, he on the bass, and do not talk.
// Steps of the scale, one bar to a line: hers, two together or a rest, and his below.
const beat = 0.62
const hers = [4, null, 6, 5, 4, null, 2, null, 3, null, 5, 4, 2, null, null, null]
const his = [0, null, null, 2, null, null, 1, null, 3, null, null, 1, 0, null, null, null]

/** Whether they are playing. */
export const plays = (land, w) => !!w.on(land, 'lane') && about(land, 'm', 4, 0, 0)

const kind = {
  always: true,
  start: (it) => (it.t = -1),
  step(it, w, dt) {
    const { land } = it
    if (!plays(land, w)) return void (it.t = -1)
    const before = it.t
    it.t += dt
    // Both of them have to sit down first.
    const n = Math.floor(it.t / beat)
    if (it.t < 0 || n === Math.floor(before / beat)) return
    const near = Math.abs(w.hero.x - it.x) < 700 && Math.abs(w.hero.y - it.y) < 300
    if (!near) return
    const [high, low] = [hers[n % hers.length], his[n % his.length]]
    it.bass ??= land.things.find((one) => one.name === 'garden-bass')
    if (high !== null) w.play(it, high, { name: 'harmonium', sound: 'organ', up: 48, range: 300 })
    if (low === null || !it.bass || it.bass.away) return
    w.play(it.bass, low, { name: 'string', sound: 'pluck', up: 62, range: 300 })
    it.bass.hum = 1
  },
}

/** Stands at the harmonium. */
export const duet = () => ({ kind, id: 'duet', era: 'now', free: true, w: 42, h: 44 })
