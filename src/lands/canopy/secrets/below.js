import { cream, ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { odd } from '../../kit/parts/finds/odd.js'
import { hand } from '../../kit/parts/loads/holders.js'
import { label } from '../../kit/parts/notes/label.js'
import { note } from '../../kit/parts/notes/note.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { square } from '../../kit/parts/squares/square.js'
import { at } from '../../kit/place.js'
import { odds } from '../../odds.js'
import { xOf, yOf } from '../squares.js'
import { labels, signs } from '../texts.js'

// Down on the needles: what the pigeons keep, what they keep from others, and what an anvil brings to light.
const R = Math.round

// ---- KEPT FOR LATER ----

const theirs = new Set(['family-jar', 'shining-jar', 'crow-jar'])
/** What she has left lying somewhere in the land stands here once nobody looks, the last one in the middle. */
const shelf = {
  always: true,
  start: (it) => void (it.next = 0),
  step(it, w) {
    if (w.ticks % 90) return
    const { hero } = w
    for (const load of it.land.things) {
      if (!theirs.has(load.name) || load === w.carried || load.gone || !load.under) continue
      const far = Math.hypot(load.x - hero.x, load.y - hero.y)
      const here = Math.abs(load.x - it.x) < 40 && Math.abs(load.y - it.y) < 20
      if (far < 700 || here || Math.hypot(it.x - hero.x, it.y - hero.y) < 500) continue
      hand(w, load, it.x - 16 + 16 * [...theirs].indexOf(load.name), it.y)
      load.slipX = load.slipY = 0
      load.placed = { state: load.land.state, x: load.x, y: load.y }
      return
    }
  },
}

// ---- the anvil ----

const cone = still(40, 44, (b, w, h) => {
  // Scales like shingles, each row sitting on the one before it, and a hollow on top as from a very patient visitor.
  for (let row = 0; row < 6; row++) {
    const y = h - 7 - row * 6
    const half = [12, 17, 18, 17, 14, 10][row]
    b.d(ink, w / 2 - half - 1, y - 5, half * 2 + 2, 12)
    for (let u = -half + (row % 2) * 3; u < half - 1; u += 7) {
      b.d('#8d4c47', w / 2 + u, y - 3, 6, 8)
      b.d('#c57351', w / 2 + u, y - 3, 5, 5)
      b.d('#ffcc87', w / 2 + u, y + 1, 4, 1)
    }
  }
  b.d(ink, w / 2 - 11, 2, 22, 5)
  b.d('#d48a59', w / 2 - 10, 3, 20, 2)
  b.d('#ffcc87', w / 2 - 10, 3, 11, 1)
})
const rolls = 1.5
const seat = {
  always: true,
  layer: 0,
  start: (it, w) => void ((it.out = w.kept(it) ? 1 : 0), (it.rang = false)),
  step(it, w, dt) {
    const out = w.kept(it)
    it.anvil ??= it.land.things.find((one) => one.name === 'pile-anvil')
    const { anvil } = it
    // Down in the needles west of where the pile was: whoever has got it there has thrown it off the boards.
    const down = anvil?.under && !anvil.under.give && w.carried !== anvil && anvil.y > yOf(69) && anvil.x < xOf(30)
    if (!out && down) {
      w.keep(it)
      w.event ??= 'secret'
      w.call('great-bell', anvil.x, anvil.y - 8, it, 420, { volume: 0.7 })
      w.puff({ x: it.x + 60, y: it.y - 10, vx: -40, vy: -50, spread: 70, wide: 20, count: 24, life: 1.2, gravity: 220, size: 2, colors: ['#e17c50', '#c57351', '#ffbe74'] }) // prettier-ignore
      w.noise('roll', it.x, it.y)
    }
    if (out) it.out = w.reduced ? 1 : Math.min(1, it.out + dt / rolls)
  },
  box: (it) =>
    it.out >= 1 ? { left: it.x - 13, right: it.x + 13, top: it.y - 38, bottom: it.y - 32, ledge: true } : null,
  paint(it, b) {
    if (it.out <= 0) return
    const left = 1 - it.out
    b.ctx.save()
    b.ctx.translate(R(it.x + 64 * left * left), R(it.y) - 21)
    b.ctx.rotate(left * left * 7)
    cone(b.ctx, 0, 22)
    b.ctx.restore()
  },
} // prettier-ignore

// A folded door leans on the shelf. Something behind it has a red roof.
const door = still(30, 42, (b, w, h) => {
  b.d(ink, 2, 0, 12, h)
  b.d('#2f7f97', 3, 1, 10, h - 2)
  b.d('#5fb7c6', 3, 1, 2, h - 2)
  b.d(ink, 13, 3, 13, h - 3)
  b.d('#28506e', 14, 4, 11, h - 5)
  for (const v of [8, 25]) (b.d('#1d3f5c', 5, v, 6, 11), b.d('#1d3f5c', 16, v + 2, 7, 11))
  b.d('#ffcc87', 22, 22, 2, 3)
  b.d(cream, 13, 12, 2, 4)
})
const doorKind = { layer: 2, paint: (it, b) => door(b.ctx, R(it.x), R(it.y)) }

const pillow = still(26, 18, (b) => {
  b.d(ink, 2, 3, 22, 14)
  b.d(ink, 0, 5, 26, 10)
  b.d('#c5b6b1', 3, 4, 20, 12)
  b.d(cream, 3, 4, 14, 8)
  for (const u of [6, 12, 18]) b.d('#8e79b8', u, 5, 1, 10)
})
const pillowKind = { layer: -1, paint: (it, b) => pillow(b.ctx, R(it.x), R(it.y)) }

export const below = [
  // Lost Property.
  at(114, 67, { kind: shelf, id: 'for-later', free: true, w: 60, h: 20, dx: 8, dy: 0 }),
  at(114, 67, sign({ id: 'shelf-sign', text: signs.shelf, look: 'panel', up: 24, dx: 8 })),
  at(112, 73, sign({ id: 'counter-sign', text: signs.counter, look: 'panel', up: 30, dx: 26 })),
  at(110, 64, { kind: pillowKind, w: 26, h: 18 }),
  at(110, 64, odd(odds.canopy)),
  at(109, 64, label({ id: 'pillow-tag', text: labels.pillow, look: 'tag', up: 8, dx: -10 })),
  at(112, 64, square({ art: 'canopy-4', roam: 0, trust: 'pair-out' })),
  at(112, 64, { kind: doorKind, w: 30, h: 42, dx: 6 }),
  // The finches' cellar.
  at(98, 42, note({ id: 'page:kit-4', lies: 'flat' })),
  // The Cone Cellar.
  at(19, 77, square({ art: 'canopy-2', roam: 14 })),
  at(23, 70, { kind: seat, id: 'cone', free: true, w: 40, h: 44 }),
].flat()
