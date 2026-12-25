import { ink, rose, peach, cream } from '../../../art/brush.js'
import { keyhole } from '../../kit/parts/instruments/index.js'
import { done } from '../../kit/parts/finds/done.js'
import { load } from '../../kit/parts/loads/load.js'
import { note } from '../../kit/parts/notes/note.js'
import { blockOf } from '../blocks/block.js'
import { papers } from '../texts.js'
import { at } from './watch.js'

// 20. In the side of the toll booth is a hole like a butterfly. Wound up, the customs house turns out to be an organ,
// and the gate has waited for that for a long time. And the drawer that opens once the toad sits on his turf again.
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

const drawer = {
  layer: 1,
  atop(it, b, w) {
    if (!w.meets(it)) return
    const [u, v] = [R(it.x), R(it.y) - 20]
    b.d(ink, u - 9, v, 18, 7)
    b.d('#8a5262', u - 8, v + 1, 16, 5)
    b.d(peach, u - 1, v + 3, 3, 1)
  },
}
const seed = ({ d }) => {
  d(ink, 2, 1, 6, 8)
  d(ink, 1, 3, 8, 5)
  d('#c08a5a', 3, 2, 4, 6)
  d(peach, 3, 2, 2, 3)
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
  { kind: drawer, id: 'drawer', when: 'home:overflow-6', x: 2490, y: at(2490), w: 18, h: 20 },
  note({ id: 'road/change', leaves: papers.change, when: 'home:overflow-6', x: 2490, y: at(2490) }),
  load({
    name: 'seed',
    id: 'change-seed',
    x: 2506,
    y: at(2506),
    w: 10,
    h: 9,
    weight: 0.5,
    paint: seed,
    when: 'home:overflow-6',
  }),
]
