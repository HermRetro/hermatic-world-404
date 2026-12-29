import * as art from '../../kit/parts/rides/art.js'
import { done } from '../../kit/parts/finds/done.js'
import { emit } from '../../../lighting/lights.js'
import { ink, peach } from '../../../art/brush.js'
import { prompts } from '../../words.js'

// The miners' lamp room: seven hooks and eight lamps. The one on the floor has no place, and knows when it is time.
const floor = 644
const { iron, wood } = art
const hooks = [4713, 4723, 4741, 4754, 4764, 4774, 4784]
// The gap between the first pair and the single lamp is the cage call.
const chains = [
  { x: 4716, lamps: [0,1] },
  { x: 4741, lamps: [2] },
  { x: 4770, lamps: [3,4,5,6] },
]

const rail = {
  touchedBy:{umbrella:true,lens:true},
  layer: 0,
  first: (it,w) => Math.abs(w.hero.x - nearest(w).x) <= 7 ? 10 : -12,
  step(it,w) {
    it.sign.x = nearest(w).x - it.x
  },
  start(it) {
    it.out = hooks.map(() => false)
    it.sign = { x: 0, y: -15 }
  },
  prompt: (it, w) => {
    const {x,lamps} = nearest(w)
    return Math.abs(x-w.hero.x) <= 16 ? (it.out[lamps[0]] ? prompts.light : prompts.putOut) : null
  },
  use(it, w, h, tool) {
    const { x, lamps } = nearest(w)
    const out = tool ? tool === 'umbrella' : !it.out[lamps[0]]
    for (const n of lamps) it.out[n] = out
    // The spare goes out either at the night watch or in complete darkness.
    if(it.out.every(Boolean)) {
      const loose=it.land.things.find((one)=>one.kind===eighth)
      done(w,loose)
    }
    w.noise(out ? 'puff' : 'match', x, it.y - 30)
    return 'light'
  },
  light: (it) => ({ x: it.x, y: it.y - 26, radius: 20 + 10 * it.out.filter((one) => !one).length }),
  paint(it, b) {
    const { x, y } = it
    b.d(ink, x - 46, y - 58, 92, 6)
    b.d(wood.dark, x - 45, y - 57, 90, 4)
    b.d(wood.light, x - 45, y - 57, 90, 1)
    for(const chain of chains) {
      const u=hooks[chain.lamps[0]], v=hooks[chain.lamps.at(-1)]
      b.d(peach,u-2,y-55,v-u+5)
      const length=it.out[chain.lamps[0]] ? 25 : 21
      b.d(iron.light,chain.x,y-54,1,length)
      b.d(ink,chain.x-2,y-54+length,5,5)
      b.d(peach,chain.x-1,y-53+length,3,3)
    }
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
  chains.reduce((best, chain) => (Math.abs(chain.x - w.hero.x) < Math.abs(best.x - w.hero.x) ? chain : best))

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
