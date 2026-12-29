import { boards, chain } from '../../kit/parts/rides/art.js'
import { done } from '../../kit/parts/finds/done.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { emit } from '../../../lighting/lights.js'
import { ink, cream, peach } from '../../../art/brush.js'
import { prompts } from '../../words.js'

// The Plughole Parlour. Over the armchair is the bottom of the pool under the falls, and in the bottom of the pool is a
// plug on a chain.
const R = Math.round
const floor = 484
/** Seconds: it runs out, stays empty and fills again, ten in all. */
const [out, empty, all] = [1.6, 7.8, 10]

const fish = pose(
  ['..KKKKK....K', '.KooooGKK.KK', 'KoKoooooGKoK', 'KoCoooooGooK', '.KooooGGKKoK', '..KKKKKK..KK'],
  { foot: 6 },
)
const gasping = pose(
  ['..KKKKK....K', '.KCKoooKK.KK', 'KoCCoooGGKoK', 'KKoooooGGooK', '.KooooGGKKoK', '..KKKKKK..KK'],
  { foot: 6 },
)

const pool = {
  touchedBy:{bobbin:true,key:true},
  layer: 0,
  sign: { x: 0, y: -6 },
  start(it,w) {
    it.slack=w.kept(it)
    it.pulled = -99
  },
  prompt: (it, w) => (w.time - it.pulled > all ? prompts.pull : null),
  use(it, w, h, tool) {
    if(!it.slack && !tool){
      it.tugged=w.time
      w.noise('clank',it.x,it.y)
      return 'locked'
    }
    it.slack=true
    it.pulled = w.time
    w.noise('drain', it.x, it.y)
    done(w, it, { x: it.x, y: it.y - 24 })
    return 'operate'
  },
  paint(it, b, w, t) {
    const { x } = it
    const y = floor - 40
    const since = w.time - it.pulled
    if(!it.slack) {
      b.line(ink,x-22,floor-12,x,y+18,3)
      b.line(w.time-it.tugged<2?cream:peach,x-22,floor-11,x,y+19)
    }
    const full =
      since > all ? 1 : since > empty ? (since - empty) / (all - empty) : Math.max(0, 1 - since / out)
    // A tank with a window in it, let into the rock.
    b.d(ink, x - 27, y - 22, 54, 26)
    b.d('#4f9aa0', x - 26, y - 21, 52, 24)
    b.d('#a5f3ee', x - 26, y - 21, 52, 1)
    b.d('#12283a', x - 23, y - 18, 46, 19)
    const deep = R(18 * full)
    if (deep) {
      b.d('#2f7f97', x - 23, y + 1 - deep, 46, deep)
      b.d('#a5f3ee', x - 23, y + 1 - deep, 46, 1)
    }
    const swims = full > 0.55
    const u = swims && !w.reduced ? R(Math.sin(t * 0.7) * 13) : 4
    const hop = swims || w.reduced ? 0 : R(Math.abs(Math.sin(t * 5)) * 3)
    ;(swims ? fish : gasping)(
      b,
      x + u,
      swims ? y - 5 : y + 1 - hop,
      swims && Math.cos(t * 0.7) > 0 ? -1 : 1,
    )
    b.d('#dffcf4', x - 21, y - 16, 2, 10)
    const taut = since < 0.6 ? 4 : 0
    chain(b, x, y + 4, y + 18 + taut)
    b.d(ink, x - 3, y + 17 + taut, 7, 4)
    b.d(peach, x - 2, y + 18 + taut, 5, 2)
    if (since < out && !w.reduced) b.d('#a5f3ee', x + 5, y + 4, 2, floor - y - 5)
  },
}

/** An armchair that has been under water oftener than not. */
const armchair = {
  layer: 1,
  sign: { x: 0, y: -10 },
  prompt: () => prompts.poke,
  use(it, w) {
    it.poked = w.time
    it.land.things.find((one)=>one.kind===pool).slack=true
    w.noise('splash', it.x, it.y - 10, { volume: 0.4 })
    w.puff({
      x: it.x,
      y: it.y - 12,
      wide: 14,
      count: 8,
      spread: 24,
      gravity: 260,
      colors: ['#a5f3ee', '#5fb7c6'],
    })
    return 'operate'
  },
  paint(it, b, w) {
    const { x, y } = it
    const down = w.time - (it.poked ?? -9) < 0.25 ? 2 : 0
    b.d(ink, x - 13, y - 27, 25, 28)
    b.d('#7d3d52', x - 12, y - 26, 23, 25)
    b.d('#a45658', x - 12, y - 26, 6, 25)
    b.d('#d97a63', x - 11, y - 26, 20, 1)
    b.d(ink, x - 8, y - 14 + down, 22, 3)
    b.d('#d97a63', x - 8, y - 12 + down, 21, 4)
    b.d(ink, x + 6, y - 15, 8, 14)
    b.d('#a45658', x + 7, y - 14, 6, 12)
    b.d(cream, x - 3, y - 21, 2, 2)
    b.d(cream, x - 3, y - 17, 2, 2)
    for (const u of [-10, 7]) b.d('#4f9aa0', x + u, y - 1, 4, 2)
  },
}

const lampstand = {
  layer: -1,
  paint({ x, y }, b) {
    emit(b.ctx, x, y - 30, 58, undefined, 0.9)
    b.d(ink, x - 1, y - 24, 3, 24)
    b.d('#ed965b', x, y - 24, 1, 23)
    for (let i = 0; i < 9; i++) {
      b.d(ink, x - 4 - (i >> 1), y - 34 + i, 9 + 2 * (i >> 1))
      b.d(i > 6 ? '#ed965b' : '#ffcc87', x - 3 - (i >> 1), y - 34 + i, 7 + 2 * (i >> 1))
    }
    boards(b, x - 7, y - 2, 15, 2)
  },
}

export const parlour = [
  { kind: lampstand, x: 1702, y: floor, w: 16, h: 36 },
  { kind: pool, id: 'parlour', x: 1674, y: floor - 16, w: 22, h: 20, free: true },
  { kind: armchair, id: 'armchair', x: 1638, y: floor, w: 26, h: 28 },
]
