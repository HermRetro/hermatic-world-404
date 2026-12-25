import * as art from '../../kit/parts/rides/art.js'
import { done } from '../../kit/parts/finds/done.js'
import { emit } from '../../../lighting/lights.js'
import { ink, peach } from '../../../art/brush.js'
import { prompts } from '../../words.js'

// The miners' lamp room: seven hooks and eight lamps. The one on the floor has no place, and knows when it is time.
const floor = 644
const { iron, wood } = art
const hooks = Array.from({ length: 7 }, (_, n) => 4711 + n * 12)

const rail = {
  layer: 0,
  sign: { x: 0, y: -4 },
  start(it) {
    it.out = hooks.map(() => false)
  },
  prompt: (it, w) => (it.out[nearest(w)] ? prompts.light : prompts.putOut),
  use(it, w) {
    const n = nearest(w)
    it.out[n] = !it.out[n]
    w.noise(it.out[n] ? 'puff' : 'match', hooks[n], it.y - 30)
    return 'light'
  },
  light: (it) => ({ x: it.x, y: it.y - 26, radius: 20 + 10 * it.out.filter((one) => !one).length }),
  paint(it, b) {
    const { x, y } = it
    b.d(ink, x - 46, y - 58, 92, 6)
    b.d(wood.dark, x - 45, y - 57, 90, 4)
    b.d(wood.light, x - 45, y - 57, 90, 1)
    for (const [n, u] of hooks.entries()) {
      const down = n % 2 ? 6 : 0
      b.d(iron.light, u, y - 53, 1, 4 + down)
      art.lamp(b, u, y - 48 + down, !it.out[n])
      if (!it.out[n]) emit(b.ctx, u, y - 38 + down, 24, undefined, 0.7)
    }
    // A bench for changing boots, and one boot.
    art.boards(b, x + 8, y - 10, 34, 4)
    for (const u of [12, 36]) b.d(ink, x + u, y - 5, 4, 5)
    b.d(ink, x + 28, y - 18, 7, 8)
    b.d('#6d3945', x + 29, y - 17, 5, 7)
    b.d(ink, x + 28, y - 13, 11, 3)
    b.d(peach, x + 29, y - 17, 5, 1)
  },
}
const nearest = (w) =>
  hooks.reduce((best, x, n) => (Math.abs(x - w.hero.x) < Math.abs(hooks[best] - w.hero.x) ? n : best), 0)

const eighth = {
  layer: 1,
  start(it, w) {
    it.sinks = w.kept(it) ? 1 : 0
  },
  hear(it, w, { name }) {
    if (name !== 'tune:nightwatch' || w.kept(it)) return
    w.noise('puff', it.x, it.y - 8)
    done(w, it)
  },
  step(it, w, dt) {
    if (w.kept(it)) it.sinks = Math.min(1, it.sinks + dt / 1.5)
  },
  paint(it, b) {
    const { x, y, sinks } = it
    // It bows a little before it goes out.
    const bow = Math.round(Math.sin(Math.min(1, sinks) * Math.PI) * 2)
    art.lamp(b, x + bow, y - 15 + (bow >> 1), sinks < 0.8)
    if (sinks < 0.8) emit(b.ctx, x, y - 6, 34 * (1 - sinks * 0.8), undefined, 0.9 - sinks * 0.6)
  },
}

export const lamproom = [
  { kind: rail, id: 'lamps', x: 4752, y: floor, w: 84, h: 40 },
  { kind: eighth, id: 'lamproom', x: 4786, y: floor - 11, w: 12, h: 16, free: true },
]
