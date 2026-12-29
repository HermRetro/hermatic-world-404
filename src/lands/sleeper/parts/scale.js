import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/ring.js'

// The seven leathers between the carriages, from the engine to the tail, each once and all within a minute: that is
// a scale, and the whole train has been waiting for somebody to play it to the end.
const order = [5, 4, 6, 3, 2, 1, 0]
const patience = 60

const kind = {
  always: true,
  start(it) {
    it.land.state.scale=it
    it.got = 0
    it.since = -99
    it.claps = -1
  },
  step(it, w, dt) {
    const { land } = it
    const last = land.state.wheeze
    if (last && last !== it.last) {
      it.last = last
      hears(it, w, last)
    }
    if (it.got && w.time - it.since > patience) it.got = 0
    if (it.claps < 0) return
    it.claps += dt
    // Everybody at once, and one of them has to put down his pen first.
    const { x, y } = w.hero
    if (it.claps > 0.7 && it.stage === 0) {
      it.stage = 1
      w.noise('applause', x, y + 60, { range: 900 })
    }
    if (it.stage > 0 && it.stage < 4 && it.claps > 5 + it.stage * 0.45) {
      it.stage++
      w.noise('clap', x - 260, y + 60, { range: 900 })
    }
    if (it.claps > 7) it.claps = -1
  },
  paint() {},
}

function hears(it, w, { note, x, y }) {
  const { land } = it
  if (note === order[it.got]) {
    if (!it.got) it.since = w.time
    it.got++
    // Each right one is a little louder than the one before.
    ring(w, land, x, y - 30, { to: 26 + it.got * 7, lasts: 0.7 })
  } else if (note !== order[it.got - 1]) it.got = Number(note === order[0])
  if (it.got === 1 && note === order[0]) it.since = w.time
  if (it.got < order.length) return
  it.got = 0
  it.claps = it.stage = 0
  done(w, it, { sets: it.sets, x, y: y - 30 })
}

export const scale = (more = {}) => ({
  kind,
  id: 'scale',
  sets: 'scale',
  era: 'now',
  w: 16,
  h: 16,
  free: true,
  ...more,
})
