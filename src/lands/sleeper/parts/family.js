import { ink } from '../../../art/brush.js'
import { looks } from '../../kit/parts/folk/index.js'
import { about } from './leaves.js'
import { outOf } from './scouts.js'

// Five small mice in one hat box. They take turns looking over the brim, and when the Wood comes by they all
// stand at the window at once, the smallest on the lid.
const R = Math.round
const brim = 17
const places = [30, 43, 55, 68]
const voice = 13

const kind = {
  layer: 1,
  reach: 24,
  start(it) {
    it.out = Array(5).fill(0)
    it.shouted = false
    it.hop = 0
    it.said = 0
  },
  step(it, w, dt) {
    it.wood = !outOf(it.land) && about(it.land, 'w', 1, 0.6, 0.6)
    it.hop = Math.max(0, it.hop - dt)
    for (let n = 0; n < 5; n++) {
      // One after another, both ways.
      const goal = it.wood ? 1 : 0
      const late = it.wood ? n * 0.12 : (4 - n) * 0.1
      it.out[n] = Math.max(-late * 3, Math.min(1 + late * 3, it.out[n] + (goal ? 3 : -3) * dt))
    }
    if (it.wood === it.shouted) return
    it.shouted = it.wood
    const h = w.hero
    if (!it.wood || Math.abs(h.x - it.x) > 330 || Math.abs(h.y - it.y) > 200) return
    w.noise('mouse', it.x + 40, it.y - 20, { note: 3 })
    if (!w.line) w.say(it.says.wood, it, { murmur: true })
  },
  prompt: (it) => (outOf(it.land) ? null : 'Look'),
  use(it, w) {
    it.hop = 0.5
    const { arrival, hats } = it.says
    const told = [w.on(it.land, 'arrival') && arrival, w.on(it.land, 'hats') && hats].filter(Boolean)
    w.noise('giggle', it.x, it.y - 16, { pitch: 1.5 })
    if (told.length) w.say(told[it.said++ % told.length], it)
    return 'talk'
  },
  paint(it, b, w, t) {
    const { ctx, d } = b
    const [x, y] = [R(it.x), R(it.y)]
    const mouse = (n, u, v, dir, gaze) => {
      const jump = it.hop && !w.reduced ? R(4 * Math.abs(Math.sin(it.hop * 12 + n))) : 0
      const blink = (t + n * 0.8) % 3.4 < 0.13
      looks.pupil.show(ctx, u, v - jump, { act: 'idle', n: 0, gaze, blink }, dir)
    }
    const side = w.hero.x < x ? -1 : 1
    // Those who are at home, down to the brim.
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - 30, y - 60, 60, 60 - brim)
    ctx.clip()
    for (let n = 0; n < 5; n++) {
      if (it.out[n] > 0.5 || outOf(it.land)) continue
      const turn = Math.sin(t * 0.5 + n * 2.1)
      const up = it.hop ? 1 : Math.max(0, Math.min(1, (w.reduced ? n % 2 : turn) * 3 - 0.6))
      if (up) mouse(n, x - 10 + n * 5, y - brim + 19 - R(9 * up), side, 0)
    }
    ctx.restore()
    d(ink, x - 17, y - brim, 34, brim)
    d('#8a4650', x - 16, y - brim + 1, 32, brim - 2)
    for (let u = -14; u < 16; u += 6) d('#ed965b', x + u, y - brim + 1, 2, brim - 2)
    d(ink, x - 18, y - brim - 1, 36, 5)
    d('#ffcc87', x - 17, y - brim, 34, 3)
    // The lid leans beside it.
    b.line(ink, x + 19, y - 1, x + 26, y - 21, 5)
    b.line('#ed965b', x + 20, y - 2, x + 26, y - 20, 3)
    for (let n = 0; n < 5; n++) {
      if (it.out[n] <= 0.5) continue
      const last = n === 4
      const [u, v] = last ? [x - 2, y - brim - 1] : [x + places[n], y]
      const bob = w.reduced ? 0 : R(2.4 * Math.max(0, Math.sin(t * 7 + n * 1.3)))
      mouse(n, u, v - bob, last ? 1 : n % 2 ? 1 : -1, 1)
    }
  },
}

/** Its square is where the box stands. `says` are their lines: `wood`, `hats`, `arrival`. */
export const family = ({ says, ...more }) => ({ kind, says, voice, w: 34, h: 30, ...more })
