import { ink } from '../../../art/brush.js'
import { odds } from '../../odds.js'
import { still } from '../../kit/paint/decor.js'
import { curio } from '../../kit/parts/finds/curios.js'
import { mention } from '../../kit/parts/notes/shared.js'
import { labels } from '../texts.js'
import { card, unfold } from './case.js'

const R = Math.round
const high = 20
const turn = 0.36

const foot = still(18, high, (b, w, h) => {
  b.d(ink, 0, 2, w, 4)
  b.d('#ffcf6d', 1, 3, w - 2, 1)
  b.d('#a8554c', 1, 4, w - 2, 1)
  b.d(ink, 4, 6, 10, h - 6)
  b.d('#6d3945', 5, 6, 8, h - 8)
  b.d('#9f514b', 5, 6, 2, h - 8)
  b.d(ink, 1, h - 4, w - 2, 4)
  b.d('#9f514b', 2, h - 3, w - 4, 2)
  // A small crank, since none of them has ever been seen from the back.
  b.d('#ffcf6d', 13, 9, 3, 1)
  b.d('#ffcf6d', 15, 9, 1, 4)
})

const nameOf = (land) => labels['odd' + land[0].toUpperCase() + land.slice(1)]
const has = (w, land) => w.found.has('odd:' + land)

const kind = {
  reach: 9,
  layer: -1,
  start(it, w) {
    it.open = 0
    it.at = -99
    // It begins with the first of its three that is there.
    it.face = Math.max(
      0,
      it.shows.findIndex((land) => has(w, land)),
    )
  },
  prompt: () => 'Turn',
  use(it, w) {
    it.at = w.time
    it.face = (it.face + 1) % it.shows.length
    w.noise('ratchet', it.x, it.y - high, { soft: true })
    return 'operate'
  },
  step(it, w, dt) {
    const land = it.shows[it.face]
    unfold(it, w, has(w, land) ? dt : 0, 8)
    if (!has(w, land)) it.open = 0
    else mention(it, w, nameOf(land).join(' '))
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    foot(b.ctx, x, y)
    const land = it.shows[it.face]
    const u = w.reduced ? 1 : Math.min(1, (w.time - it.at) / turn)
    const top = y - high + 1
    if (!has(w, land)) {
      // Where it is going to stand somebody has already dusted.
      b.d('#f3e0bb', x - 5, top, 10, 1)
      b.d('#c9b3a8', x - 3, top - 1, 6, 1)
      return
    }
    const { draw, w: wide, h } = curio(odds[land].art)
    // It comes round the edge first.
    const seen = Math.max(1, R(wide * Math.sin((u * Math.PI) / 2)))
    b.ctx.save()
    b.ctx.beginPath()
    b.ctx.rect(x - (seen >> 1) - 1, top - h - 4, seen + 2, h + 5)
    b.ctx.clip()
    draw(b, x, top, 1)
    b.ctx.restore()
  },
  near(it, b, w) {
    const land = it.shows[it.face]
    if (has(w, land)) card(b, nameOf(land), it.x, it.y - high - curio(odds[land].art).h - 8, it.open)
  },
}

/** A stand that turns and shows one odd thing after another out of these lands, each with its card. */
export const turnStand = ({ shows, ...more }) => ({ kind, shows, w: 18, h: high, ...more })
