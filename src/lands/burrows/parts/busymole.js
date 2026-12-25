import { ink } from '../../../art/brush.js'
import { littleMole } from './littlemole.js'

const R = Math.round
// How long one stroke of each takes, and what it sounds like when it lands.
const works = {
  hammers: { every: 1.15, noise: 'wood', dust: ['#ffcc87', '#c57351'] },
  sweeps: { every: 1.5, noise: 'rustle', dust: ['#c9b3a8', '#d6b28c'] },
  paints: { every: 2.2, noise: null, dust: null },
  waters: { every: 1.9, noise: 'plip', dust: ['#7fb6bd', '#dfeee0'] },
}
const breaks = 1.8

const tools = {
  hammers(b, x, y, dir, u) {
    const a = u < 0.7 ? -1.9 * (u / 0.7) : -1.9 + 1.9 * ((u - 0.7) / 0.3)
    const [c, s] = [Math.cos(a), Math.sin(a)]
    const [p, q] = [x + dir * 6, y - 6]
    const [hx, hy] = [p + dir * 9 * c, q + 9 * s]
    b.line('#c57351', p, q, hx, hy, 1)
    b.d(ink, hx - 3, hy - 3, 6, 5)
    b.d('#8993ae', hx - 2, hy - 2, 4, 3)
    b.d(ink, x + dir * 15 - 1, y - 4, 2, 4)
  },
  sweeps(b, x, y, dir, u) {
    const a = 5 * Math.sin(u * 2 * Math.PI)
    b.line('#c57351', x + dir * 3, y - 13, x + dir * (11 + a), y - 4, 1)
    b.d(ink, x + dir * (11 + a) - 4, y - 5, 8, 5)
    b.d('#ffcc87', x + dir * (11 + a) - 3, y - 4, 6, 4)
  },
  paints(b, x, y, dir, u) {
    const v = 9 * Math.abs(Math.sin(u * Math.PI))
    b.d(ink, x - dir * 13 - 4, y - 8, 9, 8)
    b.d('#7fb6bd', x - dir * 13 - 3, y - 7, 7, 2)
    b.d('#59647a', x - dir * 13 - 3, y - 5, 7, 4)
    b.line('#c57351', x + dir * 6, y - 7, x + dir * 12, y - 12 - v, 1)
    b.d(ink, x + dir * 12 - 2, y - 16 - v, 5, 4)
    b.d('#7fb6bd', x + dir * 12 - 1, y - 15 - v, 3, 2)
    // One post, painted for the ninth time.
    b.d(ink, x + dir * 17 - 2, y - 26, 5, 26)
    b.d('#7fb6bd', x + dir * 17 - 1, y - 25, 3, 25)
    b.d('#dfeee0', x + dir * 17 - 1, y - 25, 1, 25)
  },
  waters(b, x, y, dir, u) {
    const tip = u > 0.4 ? 2 : 0
    b.d(ink, x + dir * 10 - 4, y - 12, 9, 8)
    b.d('#59647a', x + dir * 10 - 3, y - 11, 7, 6)
    b.line(ink, x + dir * 14, y - 9, x + dir * 20, y - 12 + tip * 2, 2)
    if (tip)
      for (const n of [0, 1, 2])
        b.d('#a5f3ee', x + dir * (20 + n), y - 7 + ((n * 3 + R(u * 9)) % 7), 1, 2)
  },
}

const kind = {
  reach: 14,
  start(it) {
    it.t = 0
    it.at = -99
    it.dir = it.face
  },
  prompt: () => 'Wave',
  use(it, w) {
    it.at = w.time
    it.dir = Math.sign(w.hero.x - it.x) || it.dir
    w.noise('mole', it.x, it.y - 8, { soft: true })
    return 'operate'
  },
  step(it, w, dt) {
    if (w.time - it.at < breaks) return
    const { every, noise, dust } = works[it.does]
    const before = it.t
    it.t = (it.t + dt) % every
    if (it.range) {
      const u = (w.time * 9) % (4 * it.range)
      const off = u < 2 * it.range ? u - it.range : 3 * it.range - u
      it.dir = u < 2 * it.range ? 1 : -1
      it.x = it.homeX + off
    } else it.dir = it.face
    if (it.t >= before) return
    const near = Math.abs(w.hero.x - it.x) < 230 && Math.abs(w.hero.y - it.y) < 150
    if (near && noise) w.noise(noise, it.x + it.dir * 14, it.y, { soft: true, quiet: true })
    if (near && dust && !w.reduced) w.puff({ x: it.x + it.dir * 14, y: it.y - 2, count: 3, vy: -14, spread: 16, life: 0.6, gravity: 80, colors: dust }) // prettier-ignore
  },
  paint(it, b, w) {
    const greets = w.time - it.at < breaks
    const u = w.reduced ? 0.5 : it.t / works[it.does].every
    const [x, y] = [R(it.x), R(it.y)]
    if (!greets) tools[it.does](b, x, y, it.dir, u)
    littleMole(b, x, y, {
      n: it.n,
      dir: it.dir,
      paws: greets,
      gaze: greets ? 0.8 : 0,
      step: it.range && !greets && !w.reduced ? w.time * 5 : null,
    })
  },
}

/**
 * Somebody small at work: `does` 'hammers', 'sweeps', 'paints' or 'waters'. With `range` it goes to and fro so many
 * pixels. E waves, and it stops and waves back with everything it has got.
 */
export const busyMole = ({ does, n = 0, face = 1, range = 0, ...more }) => ({
  kind,
  does,
  n,
  face,
  range,
  w: 16,
  h: 16,
  ...more,
})
