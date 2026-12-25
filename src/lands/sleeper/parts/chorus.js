import { talks } from '../texts.js'

// The first time anybody has pulled the cord. All of Third Class says the same thing, one after another.
const each = 0.6
const begins = 1.3
const words = talks.firstPull

const kind = {
  always: true,
  start: (it) => (it.t = null),
  step(it, w, dt) {
    const { land } = it
    if (it.t === null) {
      if (!land.state.stop || w.on(land, 'oh')) return
      w.set(land, 'oh', true, true)
      const col = (w.hero.x - land.left) / 16
      it.t = col < 84 ? 0 : 99
      return
    }
    if (it.t > 98) return
    const before = Math.floor((it.t - begins) / each)
    it.t += dt
    const n = Math.floor((it.t - begins) / each)
    if (n === before || n < 0) return
    if (n >= words.length) return void (it.t = 99)
    const [who, text] = words[n]
    const one = land.things.find((other) => other.name === who && !other.away)
    if (one) w.say(text, one, { murmur: true })
  },
}

export const chorus = () => ({ kind, id: 'chorus', era: 'now', free: true, w: 16, h: 16 })
