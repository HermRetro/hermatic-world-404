import { ink } from '../../../art/brush.js'
import { crate } from '../../kit/parts/loads/crate.js'
import { load } from '../../kit/parts/loads/load.js'
import { hand, lay } from '../../kit/parts/loads/holders.js'
import { stone } from '../../kit/parts/loads/stone.js'
import { size } from '../../kit/tiles.js'
import { left, top, xOf, yOf } from '../squares.js'

// What the Pair have piled up at the end of a bough. It stays wherever she has put it, since that is the whole
// puzzle: `land.kept.pile` has for every piece where in the land it lies, '' while it is on the bough.
const street = 36
// Where they lie in the end if somebody has cleared the bough without them.
const strewn = { stone: 28, crate: 26, anvil: 24 }

/** Below the bough they do not lie long: the Pair carry them up again. */
const underneath = (x, y) => y > yOf(68) && x > xOf(30) && x < xOf(37)

const shoeing = (b) => {
  const { d } = b
  // A horn, a face, a waist and a foot. One side has been polished by somebody's sleeve.
  d(ink, 0, 1, 16, 6)
  d(ink, 4, 6, 8, 5)
  d(ink, 1, 10, 14, 4)
  d('#454a68', 1, 2, 14, 4)
  d('#454a68', 5, 6, 6, 5)
  d('#454a68', 2, 11, 12, 2)
  d('#928a9c', 1, 2, 14, 1)
  d('#fff3bb', 9, 2, 5, 1)
  d('#d8f4ff', 11, 3, 3, 2)
  d('#656985', 5, 6, 1, 5)
  d('#928a9c', 2, 11, 5, 1)
}
/** A small anvil, as heavy as a stone, and nobody knows how it got into a tree. */
const anvil = (more) =>
  load({ name: 'anvil', w: 16, h: 14, weight: 2, paint: shoeing, solid: true, ...more })

const makers = { stone, crate, anvil }

/** One piece of the pile, by its name; `on` is the bough it lies on. */
export function piece(what, { on, ...options }) {
  const number = Object.keys(makers).indexOf(what)
  return makers[what]({
    returns: false,
    start(it, w) {
      const kept = it.land.kept.pile[number]
      const lies = kept
        ? kept.split(',').map(Number)
        : w.on(it.land, 'curtain') && [strewn[what] * size + 8, street * size]
      if (lies) hand(w, it, left + lies[0], top + lies[1])
      else {
        // It has been here for a long time, so the bough hangs already.
        const bough = it.land.things.find((one) => one.name === on)
        bough.sunk = bough.most
        lay(w, it, bough, it.homeX)
      }
      it.slipX = it.slipY = 0
    },
    step(it, w) {
      if (w.ticks % 30 !== number || it === w.carried || !it.under) return
      const away = it.under.kind === 'ground' && !underneath(it.x, it.y)
      it.land.kept.pile[number] = away ? [it.x - left, it.y - top].map(Math.round).join() : ''
    },
    onLand(it, w, speed) {
      if (what === 'anvil' && speed > 120) w.call('gong', it.x, it.y, it, 220)
    },
    ...options,
  })
}

/** The folded cloth that lies under it, so that one sees that nobody has dropped all this. */
const doily = {
  layer: 1,
  step(it) {
    it.bough ??= it.land.things.find((one) => one.name === it.on)
  },
  paint(it, b, w) {
    if (!it.bough || w.on(it.land, 'curtain')) return
    for (let u = -26; u < 26; u += 4) {
      const x = it.x + u
      const y = Math.round(it.bough.kind.floor(it.bough, x + 2) ?? it.y)
      b.d(ink, x, y - 1, 4, 5)
      b.d((u >> 2) % 2 ? '#e0483f' : '#fff3bb', x, y - 1, 4, 2)
      b.d((u >> 2) % 2 ? '#fff3bb' : '#a4343c', x, y + 1, 4, 2)
    }
    // Three stitches in the hem. Turn the pale side out only when
    // the Pair will leave that piece where it fell.
    for (const [i, u] of [-16, 0, 16].entries()) {
      const x = it.x + u
      const y = Math.round(it.bough.kind.floor(it.bough, x)) + 6
      b.d(ink, x-3,y-3,7,7)
      b.d(it.land.kept.pile[2-i] ? '#fff3bb' : '#a4343c',x-2,y-2,5,5)
    }
    for (const u of [-34, -30, 28, 33]) {
      const y = it.bough.kind.floor(it.bough, it.x + u)
      if (y !== null) b.d('#e9e2cf', it.x + u, Math.round(y) + 1, 4, 2)
    }
  },
}
export const cloth = ({ on, ...more }) => ({ kind: doily, on, free: true, w: 64, h: 8, ...more })
