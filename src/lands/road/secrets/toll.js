import { ink, rose, peach, cream } from '../../../art/brush.js'
import { keyhole } from '../../kit/parts/instruments/index.js'
import { done } from '../../kit/parts/finds/done.js'
import { blockOf } from '../blocks/block.js'
import { at } from './watch.js'

// 20. In the side of the toll booth is a hole like a butterfly. Wound up, the customs house turns out to be an organ,
// and the gate has waited for that for a long time.
const R = Math.round
const x = 2466
const seconds = 16
const pipes = [9, 13, 18, 24, 18, 13, 9]
const song = [0, 2, 4, 2, 1, 3, 4, 3, 2, 4, 5, 4, 3, 1, 0, 0]

const organ = {
  layer: 1,
  start: (it) => Object.assign(it, { up: 0, beat: -1, note: 0 }),
  step(it, w, dt) {
    const plays = !!w.on(it.land, 'organ')
    it.up = Math.max(0, Math.min(1, it.up + (plays ? dt : -dt) * 2))
    const gate = blockOf(w, 'toll')
    if (!plays) {
      if (it.beat >= 0) w.noise('thud', 2400, at(2400), { soft: true })
      it.beat = -1
      return
    }
    if (it.beat < 0) it.from = w.time
    const beat = Math.floor((w.time - it.from) / 0.5)
    if (beat !== it.beat) {
      it.beat = beat
      it.note = song[beat % song.length]
      w.play(it, it.note, { name: 'organ', sound: 'organ', up: 60, range: 320 })
      if (beat === 4) done(w, it, { y: it.y - 50 })
    }
    // On its toes, and down again, twice in a bar. It never comes low enough to be in anybody's way.
    if (gate?.since === Infinity && !gate.shuts)
      gate.lowered = w.reduced ? 0.2 : 0.16 + 0.16 * Math.sin((w.time - it.from) * Math.PI * 2)
  },
  atop(it, b, w) {
    if (!it.up) return
    const { d } = b
    const roof = R(it.y) - 58
    for (const [n, long] of pipes.entries()) {
      const u = R(it.x) - 24 + n * 7
      const sounds = it.beat >= 0 && n === 1 + it.note
      const tall = R(long * it.up) + (sounds ? 2 : 0)
      d(ink, u, roof - tall - 1, 6, tall + 2)
      d('#d2854d', u + 1, roof - tall, 4, tall)
      d(peach, u + 1, roof - tall, 1, tall)
      d(sounds ? cream : ink, u + 1, roof - 5, 4, 2)
    }
    d(ink, R(it.x) - 27, roof, 53, 4)
    d(rose, R(it.x) - 26, roof + 1, 51, 2)
  },
}

export const tollFinds = [
  keyhole({
    id: 'organ-hole',
    sets: 'organ',
    seconds,
    when: (w) => w.found.has('road/toll'),
    x,
    y: at(x),
  }),
  { kind: organ, id: 'toadorgan', x: 2450, y: at(2450), w: 60, h: 90 },
]
