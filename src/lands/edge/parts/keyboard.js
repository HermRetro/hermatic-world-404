import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { called } from './slab.js'

// The ammonite on the wall behind the keys counts for her: every key that lies lights one of its chambers.
const bone = '#ead9d3'
const [wide, turns] = [124, 8]
const mod = (a, b) => ((a % b) + b) % b

/** The part of its shell that belongs to key `n`, clockwise from above. It is the drawing in look/walls.js. */
const chamber = (n) =>
  still(wide, wide, ({ d }) => {
    for (let j = 0; j < wide; j++)
      for (let i = 0; i < wide; i++) {
        const [u, v] = [i - wide / 2, j - wide / 2]
        const r = Math.hypot(u, v)
        const turn = Math.atan2(v, u) / (2 * Math.PI)
        const ring = r / 15 - turn
        const part = ring - Math.floor(ring)
        if (r > 60 || ring < 0 || ring >= 4 || part < 0.12 || part >= 0.8) continue
        if (Math.floor(mod(turn + 0.25, 1) * turns) !== n) continue
        if (!mod(Math.floor(turn * (22 + 6 * Math.floor(ring))), 2)) d(bone, i, j)
      }
  })
const chambers = Array.from({ length: turns }, (_, n) => chamber(n))
// What it plays by itself once all of them lie.
const closing = [5, 8, 10]
// Keys that somebody has given up on swing back by themselves after so long, or a few of them would leave a gap
// too wide to leap, with the bell on its far side.
const patience = 5

/** Whether she has left them alone: she stands on neither the keys nor what they have become. */
const given = ({ keys }, h) =>
  h.ground && (h.x < keys[0].x - keys[0].w / 2 - 4 || h.x > keys.at(-1).x + keys[0].w / 2 + 4)

const kind = {
  always: true,
  layer: -6,
  start(it) {
    it.keys = it.land.things.filter((one) => one.name?.startsWith('key-'))
    it.rung = it.keys.map(() => false)
    it.ended = null
    it.alone = 0
  },
  step(it, w, dt) {
    for (const [n, key] of it.keys.entries()) {
      const touched = key.mode === 'home' ? key.shaking > 0 : key.mode === 'flies'
      if (touched && !it.rung[n]) w.play(key, n, { name: 'key', sound: 'glass-note', color: bone })
      it.rung[n] = touched || (it.rung[n] && key.mode !== 'home')
    }
    if (it.ended === null && it.keys.every((key) => key.mode === 'lies') && done(w, it)) {
      it.ended = 0
      it.solvedAt = w.time
    }
    it.alone = !w.kept(it) && given(it, w.hero) ? it.alone + dt : 0
    if (it.alone > patience) {
      it.alone = 0
      for (const key of it.keys) if (key.mode === 'lies') called(key)
    }
    if (it.ended === null || it.ended >= closing.length) return
    if (w.time - it.solvedAt < 0.5 + 0.22 * it.ended) return
    w.play(it, closing[it.ended++], { name: 'key', sound: 'glass-note', color: bone })
  },
  paint(it, b, w) {
    for (const [n, key] of it.keys.entries())
      if (w.kept(it) || key.mode === 'lies') chambers[n](b.ctx, it.x, it.y)
  },
}

/** Its square is the one its middle lies in, see `ammonite` in look/walls.js. `sets` once all keys have lain. */
export const keyboard = (more) => ({ kind, free: true, w: wide, h: wide, ...more })
