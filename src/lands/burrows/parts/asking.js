import { ink } from '../../../art/brush.js'
import { spring } from '../../kit/parts/movers/machinery.js'
import { done } from '../../kit/parts/finds/done.js'
import { sizeOfText } from '../../kit/parts/notes/shared.js'
import { write } from '../../kit/text/write.js'
import { signs } from '../texts.js'

const R = Math.round
// It thinks about it first, so that nobody can rattle through all of them.
const thinks = 0.9
const shows = 5
const says = signs.archiveWrong
const size = sizeOfText(says, 'small', 60)

const kind = {
  layer: -1,
  touchedBy:{bobbin:true,key:true},
  reach: 9,
  start(it) {
    it.pull = it.pullV = 0
    it.asked = it.told = null
  },
  prompt: (it, w) => (w.kept(it) ? null : 'Pull'),
  use(it, w) {
    // Whoever is impatient must not turn the drum beside it instead.
    if (it.asked !== null) return 'locked'
    it.pullV = 14
    it.asked = w.time
    it.told = null
    w.call('clank', it.x, it.y - 20, it, 160)
    return 'operate'
  },
  step(it, w, dt) {
    spring(it, 'pull', it.asked !== null || w.kept(it) ? 1 : 0, dt, 160, 12)
    if (it.told && w.time > it.told.at + shows) it.told = null
    if (it.asked === null) return
    if (w.time < it.asked + thinks) {
      if (R((w.time - dt) * 6) !== R(w.time * 6)) w.noise('tick', it.x, it.y - 30, { soft: true })
      return
    }
    it.asked = null
    const { dials } = it.land.kept
    const matches=it.wants.map((name,n)=>it.names[dials[n]]===name)
    // A brass key travelling down the row stops where a pin has fallen.
    it.land.state.pins=matches.map((right,n)=>right ? dials[n] : null)
    const right = matches.filter(Boolean).length
    if (right === it.wants.length) return void done(w, it)
    it.told = { right, at: w.time }
    it.land.state.misfiled = true
    w.noise('knock', it.x, it.y - 34)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    b.d(ink, x - 7, y - 30, 14, 30)
    b.d('#7b4442', x - 6, y - 29, 12, 29)
    b.d('#ffcc87', x - 6, y - 29, 12, 1)
    b.d(ink, x - 2, y - 25, 4, 17)
    // The handle, and four drops of brass: as many shine as there were right ones in the last answer.
    const v = y - 23 + R(12 * Math.max(0, Math.min(1.1, it.pull)))
    b.d(ink, x - 6, v - 2, 12, 5)
    b.d('#d9655a', x - 5, v - 1, 10, 3)
    b.d('#ffb0a0', x - 5, v - 1, 10, 1)
    const count = w.kept(it) ? 4 : (it.told?.right ?? 0)
    for (let n = 0; n < 4; n++) {
      b.d(ink, x - 6 + 3 * n, y - 6, 3, 4)
      b.d(n < count ? '#ffcf6d' : '#54303f', x - 6 + 3 * n, y - 5, 2, 2)
    }
  },
  near(it, b, w) {
    if (!it.told) return
    const age = w.time - it.told.at
    const u = w.reduced ? 1 : Math.min(1, age * 7, (shows - age) * 7)
    // A small flag on a stick jumps out of the top of the box.
    const [x, foot] = [R(it.x), R(it.y) - 28]
    const top = foot - R((size.h + 32) * Math.max(0, u))
    b.d(ink, x - 1, top, 3, foot - top)
    b.d('#d08a5c', x, top, 1, foot - top)
    if (u < 0.5) return
    const [wide, tall] = [size.w + 9, size.h + 15]
    b.d(ink, x, top - 1, wide + 2, tall + 2)
    b.d('#f3e0bb', x + 1, top, wide, tall)
    b.d('#d9655a', x + 1, top, wide, 2)
    write(b, says, x + 1 + (wide >> 1), top + 5, { font: 'small', align: 'center', width: 60, color: '#4a2c3a' }) // prettier-ignore
    for (let n = 0; n < 4; n++) {
      const u = x + 1 + (wide >> 1) - 14 + 8 * n
      b.d('#694459', u, top + tall - 7, 5, 5)
      b.d(n < it.told.right ? '#ffcf6d' : '#cfa982', u + 1, top + tall - 6, 3, 3)
    }
  },
}

/**
 * The handle of the archive. It asks whether the dials show what it `wants`, a list of `names`, and if not it
 * puts up a flag with how many of them do.
 */
export const asking = ({ wants, names, sets, ...more }) => ({
  kind,
  wants,
  names,
  sets,
  w: 14,
  h: 30,
  ...more,
})
