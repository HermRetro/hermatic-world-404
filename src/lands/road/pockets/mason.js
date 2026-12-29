import { done } from '../../kit/parts/finds/done.js'
import * as art from '../../kit/parts/rides/art.js'
import { emit } from '../../../lighting/lights.js'
import { ink, peach } from '../../../art/brush.js'
import { prompts } from '../../words.js'
import { carve, heron } from '../vehicles/lantern.js'

// The mason's niche beside the lantern cage. He has cut the first of the herons here to see how it is done. Light that
// has fallen on the wall stays in it for a while.
const floor = 436
const { iron, wood } = art

const wall = {
  touchedBy:{lens:true},
  layer: 0,
  sign: { x: 0, y: -8 },
  start(it) {
    it.glow = 0
  },
  prompt: () => prompts.touch,
  use(it, w, h, tool) {
    // A raking light shows the chisel marks. The hammer at the bench
    // strikes sparks too, so the carving still works on foot.
    if(!it.glow && !tool && !w.kept(it)){
      w.noise('tick-stone',it.x+28,it.y)
      it.wantsLight = w.time
      return 'locked'
    }
    it.glow = 1
    w.noise('stone', it.x, it.y - 20)
    done(w, it, { sets: 'mason' })
    return 'operate'
  },
  step(it, w, dt) {
    const near = w.hero.ride?.ride?.name === 'lantern' && Math.abs(w.hero.y - it.y) < 70
    it.glow = near ? 1 : Math.max(0, it.glow - dt / 9)
  },
  paint(it, b, w) {
    if(w.time-it.wantsLight < 2) b.d(peach,it.x+25,it.y-22,6,3)
    const lit = it.glow > 0.5 ? 2 : it.glow > 0.15 ? 1 : 0
    if (it.glow > 0.05) emit(b.ctx, it.x, it.y - 24, 46, undefined, it.glow)
    b.d('#13203b', it.x - 19, it.y - 48, 38, 44)
    b.d('#3d6f83', it.x - 19, it.y - 48, 38, 1)
    b.d('#285069', it.x - 19, it.y - 48, 1, 44)
    const [light, shade] = [
      ['#4f7f92', '#101a33'],
      ['#b98a70', '#2b2a44'],
      [peach, '#8d4f4c'],
    ][lit]
    carve(b, heron, it.x + 1, it.y - 43, light, shade, w.kept(it))
  },
}

const bench = {
  touchedBy:{bobbin:true,fork:true},
  layer: 1,
  sign: { x: 0, y: -8 },
  prompt: () => prompts.tap,
  use(it, w) {
    it.hit = w.time
    it.land.things.find((one)=>one.kind===wall).glow=1
    w.noise('tick-stone', it.x, it.y)
    w.puff({ x: it.x, y: it.y - 14, count: 4, spread: 24, gravity: 260, colors: ['#8993ae', '#dffcf4'] })
    return 'operate'
  },
  paint(it, b) {
    const { x, y } = it
    // A block he has not begun yet, with his tools on it and dust all round.
    b.d(ink, x - 11, y - 14, 22, 15)
    b.d('#555073', x - 10, y - 13, 20, 13)
    b.d('#8993ae', x - 10, y - 13, 20, 2)
    b.d('#3a3656', x + 4, y - 11, 6, 11)
    b.d(ink, x - 9, y - 18, 11, 5)
    b.d(wood.light, x - 5, y - 16, 9, 2)
    b.d(iron.light, x - 8, y - 17, 5, 3)
    b.line(iron.light, x + 5, y - 14, x + 9, y - 17)
    for (const u of [-16, -13, 13, 17]) b.d('#8993ae', x + u, y - 1, 2, 1)
  },
}

export const mason = [
  { kind: wall, id: 'mason', x: 3642, y: floor, w: 38, h: 46 },
  { kind: bench, id: 'bench', x: 3670, y: floor, w: 22, h: 18 },
]
