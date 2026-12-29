import * as art from '../../kit/parts/rides/art.js'
import { up } from '../../kit/parts/creatures/mole.js'
import { done } from '../../kit/parts/finds/done.js'
import { emit } from '../../../lighting/lights.js'
import { ink, cream, peach } from '../../../art/brush.js'
import { prompts } from '../../words.js'

// The mole who shovels has met the shaft of the hedgehog's seat. His sandwich is still his.
const R = Math.round
const floor = 372
const { iron, wood } = art

/** Before that there is only rock here. */
const there = (it, w) => w.on(it.land, 'dug')

const shovel = {
  touchedBy:{bobbin:true,fork:true,key:true},
  layer: 0,
  sign: { x: 0, y: -8 },
  prompt: (it, w) => (there(it, w) ? prompts.touch : null),
  use(it, w) {
    it.rung = w.time
    it.land.things.find((one)=>one.kind===sandwich).called=true
    w.noise('clank', it.x, it.y - 20)
    return 'operate'
  },
  paint(it, b, w) {
    if (!there(it, w)) return
    const since = w.time - (it.rung ?? -9)
    const lean = w.reduced || since > 0.8 ? 0 : R(Math.sin(since * 24) * 2 * (1 - since / 0.8))
    const { x, y } = it
    b.line(ink, x + 6 + lean, y - 34, x - 2, y - 10, 4)
    b.line(wood.light, x + 7 + lean, y - 34, x - 1, y - 10, 2)
    b.d(ink, x + 3 + lean, y - 37, 10, 4)
    b.d(wood.face, x + 4 + lean, y - 36, 8, 2)
    b.d(ink, x - 7, y - 12, 11, 13)
    b.d(iron.face, x - 6, y - 11, 9, 11)
    b.d(iron.light, x - 6, y - 11, 3, 9)
    // What he has dug out today.
    b.disk('#603449', x + 14, y, 12, 6)
    b.d('#bf7161', x + 8, y - 6, 11, 1)
  },
}

/** He is quicker than she is, every time. */
const guarded = 2.6
const sandwich = {
  layer: 1,
  // The shovel leans right beside it.
  reach: 2,
  sign: { x: 0, y: -10 },
  prompt: (it, w) => (there(it, w) && w.time - (it.tried ?? -9) > guarded ? prompts.take : null),
  use(it, w) {
    it.tried = w.time
    w.noise('rustle', it.x, it.y)
    if(it.called || w.kept(it)) done(w,it)
    else w.noise('clank',it.x-17,it.y)
    return 'operate'
  },
  paint(it, b, w) {
    if (!there(it, w)) return
    const { x, y } = it
    const since = w.time - (it.tried ?? -9)
    if(!it.called && since<guarded) b.d(cream,x-14,y-38,6,2)
    const out = since > guarded ? 0 : Math.min(1, since * 6, (guarded - since) * 4)
    art.lamp(b, x - 22, y - 44)
    emit(b.ctx, x - 22, y - 36, 54, undefined, 0.9)
    if (out > 0) up(b, x + 8, y - 1, -1, undefined, R(12 * out))
    b.disk('#603449', x + 14, y + 1, 10, 4)
    b.d('#bf7161', x + 7, y - 3, 13)
    // On a cloth, on a flat stone. He draws it towards himself.
    b.d(ink, x - 11, y - 6, 20, 7)
    b.d('#555073', x - 10, y - 5, 18, 5)
    b.d('#8993ae', x - 10, y - 5, 18, 1)
    b.d('#a45658', x - 8, y - 6, 14, 2)
    const u = x - 6 + R(out * 9)
    b.d(ink, u - 1, y - 12, 13, 7)
    b.d(peach, u, y - 11, 11, 2)
    b.d('#84ad75', u, y - 9, 11, 1)
    b.d('#a45658', u, y - 8, 11, 1)
    b.d(cream, u, y - 7, 11, 1)
  },
}

export const halfway = [
  { kind: shovel, id: 'shovel', x: -767, y: floor, w: 10, h: 36 },
  { kind: sandwich, id: 'halfway', x: -750, y: floor, w: 8, h: 16 },
]
