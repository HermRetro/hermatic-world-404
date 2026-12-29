import { ink } from '../../../art/brush.js'
import { hatch } from '../../kit/parts/gates/hatch.js'
import { size } from '../../kit/tiles.js'

const reach = 46

// Somebody right under it, on a rope or a ladder, pushes it open with her head.
const pushed = (w, it) => {
  const h = w.hero
  return h && Math.abs(h.x - it.x) < it.w / 2 && h.y > it.y && h.y - reach < it.y
}

/**
 * The ring one takes hold of. It is a thing of its own, on the lid and gone with it. What it `opens` is not called
 * `sets`: whoever goes by below must not take it for something she only has to think about.
 */
const ring = {
  layer: 1,
  touchedBy:{bobbin:true},
  toolPoint:it=>({x:it.x,y:it.y-4}),
  start(it) { it.hit=-99 },
  step(it,w) {
    if(it.opens!=='front-door'||w.on(it.land,it.opens))return
    const h=w.hero
    if(h.landing<=0.06||h.impact<140||!h.ground||Math.abs(h.x-it.x)>it.w/2||Math.abs(h.y-it.y)>3)return
    const age=w.time-it.hit
    if(age<0.18)return
    if(age < 2.2) ring.use(it,w)
    else w.noise('creak',it.x,it.y)
    it.hit=w.time
  },
  reach: 12,
  // Only for whoever stands on the lid: her head is within reach of it when she jumps up from below.
  prompt: (it, w) => (w.on(it.land, it.opens) || w.hero.y > it.y + 4 ? null : it.word),
  use(it, w) {
    w.set(it.land, it.opens, true, true)
    w.save()
    return 'operate'
  },
  paint(it, b, w) {
    if (w.on(it.land, it.opens)) return
    const { x, y } = it
    if(it.opens==='front-door') {
      for(const side of [-1,1]){
        const a=x+side*13
        b.d(ink,a-3,y,6,5)
        b.d(side<0 && w.time-it.hit<2.2?'#ffe29c':'#b9743f',a-2,y+1,4,3)
      }
    }
    b.d(ink, x - 5, y - 5, 10, 6)
    b.d('#a9a0bd', x - 4, y - 4, 8, 1)
    b.d('#6f6680', x - 4, y - 4, 1, 4)
    b.d('#6f6680', x + 3, y - 4, 1, 4)
    b.d('#cfc5d2', x - 2, y - 4, 4, 1)
  },
}

/**
 * A door in a floor: E lifts it, and it stays open for good. Its square is one of the floor, the middle one or
 * the one left of the middle, and all squares it covers are open in the map. `below` lets somebody coming up
 * from below push it open too.
 *
 * @param {{ sets: string, wide?: number, word?: string, below?: boolean, style?: string, dx?: number }} options
 */
export function lid({ sets, wide = 2, word = 'Open', below = false, ...more }) {
  const opens = (w, it) => {
    if (w.on(it.land, sets)) return true
    if (!below || !pushed(w, it)) return false
    w.set(it.land, sets, true, true)
    return true
  }
  return [
    hatch({ id: sets, wide, when: opens, ...more }),
    // Over the hinge line, on what one walks on.
    {
      kind: ring,
      opens: sets,
      word,
      free: true,
      w: wide * size,
      h: 10,
      dx: wide % 2 ? 0 : size / 2,
      dy: -size,
    },
  ]
}
