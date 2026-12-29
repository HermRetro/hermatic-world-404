import { ink } from '../../../art/brush.js'
import { shiftY } from '../../kit/body.js'
import { size } from '../../kit/tiles.js'
import { done } from '../../kit/parts/finds/done.js'

const R = Math.round
const lead = ['#8d8aa6', '#5d5a78', '#3b3a55']

// Watches the bottom of the Eye. Whoever gets down there has found out how.
const bottom = {
  layer: 7,
  always: true,
  paint(it,{d},w) {
    if(w.kept(it)) return
    // The fourth stone is already down here, still wearing the same lime
    // rim as the empty bed by the Eye. Bubbles stream past on both sides.
    const x=R(it.x)+18,y=R(it.y)
    d(ink,x-8,y-8,16,8)
    d(lead[1],x-7,y-8,14,7)
    d(lead[0],x-5,y-10,10,3)
    d('#cfeadb',x-6,y-8,2,1)
    for (const dir of [-1,1]) for(let i=0;i<3;i++) {
      const f=w.reduced ? 0.15 : w.time*0.28
      const v=y-8-R(((f+i/3+dir*0.07)%1)*76)
      d('#7fcac9',x+dir*(11+i*2),v,2,2)
    }
  },
  step(it, w) {
    const h = w.hero
    if (
      w.kept(it) ||
      h.y < it.y - 1.5 * size ||
      h.y > it.y + 2 * size ||
      Math.abs(h.x - it.x) > it.w / 2
    )
      return
    done(w, it, { x: h.x, y: h.y - 16 })
    w.noise('great-bell', h.x, h.y)
    w.puff({ x: h.x, y: h.y - 10, vy: -40, spread: 46, wide: 30, count: 18, life: 2, gravity: -20, drag: 1, size: 2, colors: ['#eafff6', '#a5f3ee', '#fff3bb'] }) // prettier-ignore
  },
}
/** The lowest row of the Eye. Sets its signal for good when she comes down here. */
export const depth = ({ wide, ...more }) => ({ kind: bottom, w: wide * size, h: 8, free: true, ...more })

const far = 9 * size
const boots = {
  layer: 1,
  prompt: (it, w) => (w.meets(it) ? (w.hero.wears === 'boots' ? 'Take off' : 'Put on') : null),
  use(it, w) {
    const h = w.hero
    if (h.wears && h.wears !== 'boots') return 'locked'
    h.wears = h.wears ? null : 'boots'
    w.noise('thud', it.x, it.y, { soft: true })
    return 'operate'
  },
  // They belong to the Eye. Too far from it she has stepped out of them.
  step(it, w, dt) {
    const h = w.hero
    if (h.wears !== 'boots') return
    // Lead goes down by itself in any water. Whoever swims hard gets up in it as well.
    if (h.swimming && h.vy > -90) shiftY(w, h, 112 * dt)
    if (Math.abs(h.x - it.eye) < far && h.y > it.y - 8 * size && !h.ride) return
    h.wears = null
    w.noise('drop', h.x, h.y, { soft: true })
  },
  paint(it, { d }, w) {
    if (!w.meets(it) || w.hero.wears === 'boots') return
    const [x, y] = [R(it.x), R(it.y)]
    for (const u of [-10, 1]) {
      d(ink, x + u, y - 13, 7, 11)
      d(ink, x + u, y - 6, 11, 6)
      d(lead[1], x + u + 1, y - 12, 5, 10)
      d(lead[0], x + u + 1, y - 12, 2, 9)
      d(lead[1], x + u + 1, y - 5, 9, 3)
      d(lead[0], x + u + 6, y - 5, 3, 1)
      d('#c57351', x + u + 1, y - 9, 5, 1)
      d(lead[2], x + u + 1, y - 2, 9, 1)
    }
  },
}
/** Ren's second best boots. With them on the Eye lets her down, and nothing pushes. `eye` squares away. */
export const leadBoots = ({ eye = 5, ...more }) => ({
  kind: { ...boots, start: (it) => (it.eye = it.homeX + eye * size) },
  w: 24,
  h: 14,
  ...more,
})

// Where his stones have their places: hollows with a white rim of lime, so that one sees which is empty.
const hollows = {
  layer: -1,
  paint(it, { d }) {
    for (const col of it.places) {
      const [x, y] = [R(it.x) + col * size, R(it.y)]
      d('#8d8aa6', x - 9, y - 2, 2, 2)
      d('#8d8aa6', x + 7, y - 2, 2, 2)
      d('#cfeadb', x - 10, y - 1, 3, 1)
      d('#cfeadb', x + 7, y - 1, 3, 1)
      d('#5d5a78', x - 7, y - 1, 14, 1)
    }
  },
}
/** `places` in squares from this one. */
export const places = (list) => ({ kind: hollows, places: list, w: list.at(-1) * size * 2, h: 4 })
