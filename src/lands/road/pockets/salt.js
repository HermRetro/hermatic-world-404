import { done } from '../../kit/parts/finds/done.js'
import { load } from '../../kit/parts/loads/load.js'
import { floorAt } from '../../../trails/atlas.js'
import { emit } from '../../../lighting/lights.js'
import { ink, cream } from '../../../art/brush.js'
import { prompts } from '../../words.js'
import { goatling } from './goats.js'

// The salt balcony over the grotto. Whoever carries a lump of it up to the pass does not go alone.
const floor = 500
const S = Math.sin
const R = Math.round

const crust = {
  touchedBy:{bobbin:true,fork:true},
  layer: -1,
  sign: { x: 0, y: -12 },
  prompt: () => prompts.tap,
  use(it, w) {
    it.shook = w.time
    w.noise('glass', it.x, it.y - 20, { volume: 0.5 })
    w.puff({
      x: it.x,
      y: it.y - 26,
      wide: 14,
      count: 7,
      spread: 16,
      gravity: 160,
      colors: [cream, '#c5b6b1'],
    })
    return 'operate'
  },
  paint(it, b, w) {
    if(w.time-it.shook<3) for(let i=0;i<6;i++) b.d(cream,4376+i*7,floor-15-(i%2)*3,3,2)
    emit(b.ctx, 4392, floor - 34, 64, '#dfe9ff', 0.6)
    // It has grown down from the roof and up from the floor in small steps.
    for (let u = 4353; u < 4431; u++) {
      const down = 5 + 5 * Math.abs(S(u * 0.31)) + 9 * Math.max(0, S(u * 0.09 + 2)) ** 3
      const up = 3 + 3 * Math.abs(S(u * 0.23 + 1)) + (u < 4370 || u > 4414 ? 7 : 0)
      b.d('#8f9cc0', u, floor - 64, 1, R(down) + 1)
      b.d('#e9eefc', u, floor - 64, 1, R(down) - 1)
      b.d('#e9eefc', u, floor - R(up), 1, R(up))
      b.d(cream, u, floor - R(up), 1, 1)
      if (u % 7 === 0) b.d('#c3cde6', u, floor - 60, 1, R(down * 0.6))
    }
  },
}

const lump = (b) => {
  b.d(ink, 1, 3, 14, 9)
  b.d(ink, 3, 1, 9, 12)
  b.d('#8f9cc0', 2, 4, 12, 7)
  b.d('#c3cde6', 3, 3, 9, 7)
  b.d(cream, 4, 2, 6, 4)
  b.d('#ffffff', 5, 2, 2, 2)
  b.d('#8f9cc0', 9, 7, 3, 2)
}

/** Two of the goats of the pass. They wait at its foot until somebody brings salt, then they go ahead. */
const pass = { from: 5900, to: 6480 }
const goats = {
  layer: 2,
  start(it) {
    it.each = [
      { x: pass.from + 34, way: -1, walked: 0 },
      { x: pass.from + 66, way: -1, walked: 0 },
    ]
    it.leads = false
  },
  step(it, w, dt) {
    const h = w.hero
    const salted = w.carried?.what === 'salt'
    const near = Math.abs(h.x - it.each[0].x) < 150 && Math.abs(h.y - floorAt(it.each[0].x)) < 80
    it.leads = salted && near && !h.ride
    for (const [n, one] of it.each.entries()) {
      const goal = it.leads ? Math.min(pass.to + n * 34, Math.max(pass.from, h.x + 46 + n * 36)) : one.x
      const gap = goal - one.x
      if (Math.abs(gap) < 3) {
        one.way = Math.sign(h.x - one.x) || one.way
        continue
      }
      one.way = Math.sign(gap)
      const pace = Math.min(280, 40 + Math.abs(gap) * 9) * dt
      one.x += one.way * Math.min(pace, Math.abs(gap))
      one.walked += pace
    }
    it.x = it.each[0].x
    it.y = floorAt(it.x)
    if (it.leads && it.x >= pass.to - 4) done(w, it)
  },
  paint(it, b, w, t) {
    for (const [n, one] of it.each.entries())
      goatling(b, one.x, floorAt(one.x), one.way, w.reduced ? 0 : one.walked, w.reduced ? 0 : t + n * 2)
  },
}

export const salt = [
  { kind: crust, id: 'crust', x: 4422, y: floor, w: 18, h: 40 },
  load({
    name: 'salt',
    id: 'lump',
    x: 4376,
    y: floor,
    w: 16,
    h: 13,
    weight: 1,
    paint: lump,
  }),
  { kind: goats, id: 'salt', x: pass.from, y: floorAt(pass.from), w: 120, h: 30, free: true },
]
