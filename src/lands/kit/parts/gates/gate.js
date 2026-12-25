import { ink, peach, cream } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import {
  looks,
  sheet,
  shelf,
  bar,
  chain,
  cog,
  pilot,
  casing,
  slide,
  reveal,
  dust,
  roofOver,
} from '../movers/machinery.js'

const R = Math.round
const lip = 5

const drawGate = {
  wood(b, h, c) {
    for (let n = 0; n < 3; n++) {
      const x = 2 + n * 5
      const end = h - (n === 1 ? 0 : 2) - 1
      b.d(ink, x - 1, 0, 7, end + 1)
      b.d(c.base, x, 0, 5, end)
      b.d(c.mid, x, 0, 3 - (n === 2 ? 1 : 0), end)
      b.d(c.light, x, 0, 1, end)
      for (let y = 7 + n * 5; y < h - 6; y += 17 + n * 3) b.d(c.base, x + 1, y, 1, 5)
      b.d(ink, x + 4, 0, 1, end)
      b.d(c.dark, x, end - 2, 5, 2)
    }
    for (let y = 6; y < h - 6; y += Math.max(18, R((h - 18) / Math.max(1, R((h - 18) / 24))))) {
      b.d(ink, 0, y, 18, 6)
      b.d('#656985', 1, y + 1, 16, 3)
      b.d('#efc49a', 1, y + 1, 16, 1)
      for (const x of [3, 13]) b.d(ink, x, y + 2, 2, 2)
    }
  },
  iron(b, h, c) {
    for (const x of [1, 7, 13]) {
      b.d(ink, x - 1, 0, 6, h - 5)
      b.d(c.mid, x, 0, 3, h - 5)
      b.d(c.light, x, 0, 1, h - 5)
      for (let n = 0; n < 5; n++) {
        const w = 5 - n
        b.d(ink, x - 1 + n / 2, h - 5 + n, w + 1, 1)
        if (w > 2) b.d(c.light, x + n / 2, h - 5 + n, w - 2, 1)
      }
    }
    for (let y = 3; y < h - 8; y += 16) {
      b.d(ink, 0, y, 18, 6)
      b.d(c.base, 1, y + 1, 16, 4)
      b.d(c.light, 1, y + 1, 16, 2)
      b.d(c.rim, 1, y + 1, 16, 1)
      for (const x of [2, 8, 14]) b.d(ink, x, y + 3, 1, 1)
    }
  },
  stone(b, h, c) {
    for (let y = 0; y < h; y++) {
      const worn = y > h - 5 ? (y - h + 5) / 2 : Math.sin(y * 0.33) > 0.86 ? 1 : 0
      b.d(ink, worn, y, 18 - 2 * worn)
      b.d(c.dark, 1 + worn, y, 16 - 2 * worn)
      b.d(c.base, 1 + worn, y, 14 - worn)
      b.d(c.mid, 1 + worn, y, 9 + 2 * Math.sin(y * 0.21))
      b.d(c.light, 1 + worn, y, 2)
    }
    b.d(ink, 1, h - 1, 16)
    // An old mark: a square inside a square, one corner missing.
    const y = R(h * 0.42)
    for (const r of [5, 2]) {
      b.d(ink, 9 - r, y - r, 2 * r + 1, 1)
      b.d(ink, 9 - r, y - r, 1, 2 * r + 1)
      b.d(ink, 9 + r, y - r, 1, 2 * r - (r > 3 ? 3 : 0))
      b.d(ink, 9 - r, y + r, 2 * r - (r > 3 ? 3 : 0), 1)
      b.d(c.light, 10 - r, y - r + 1, 2 * r - 1, 1)
    }
    bar(b, ink, 14, h - 20, 11, h - 14)
    bar(b, ink, 11, h - 14, 13, h - 8)
  },
  brass(b, h, c) {
    b.d(ink, 0, 0, 18, h)
    b.d(c.base, 1, 0, 16, h - 2)
    b.d(c.mid, 1, 0, 12, h - 2)
    b.d(c.light, 2, 0, 4, h - 2)
    b.d(cream, 3, 0, 1, h - 6)
    for (let y = 1; y < h - 4; y += 16) {
      b.d(ink, 0, y + 13, 18, 2)
      b.d(peach, 1, y + 12, 15, 1)
      for (const x of [2, 14]) b.d(ink, x, y + 2, 2, 2)
    }
    b.disk(ink, 9, 20, 6)
    b.disk(c.light, 9, 20, 5)
    b.disk(ink, 9, 20, 4)
    b.disk('#27506e', 9, 20, 3)
    b.d('#86ffdc', 7, 18, 2, 2)
    b.d(c.dark, 1, h - 4, 16, 3)
  },
}
const panel = shelf((tall, style) => {
  const h = tall * size
  return sheet(18, h, (b) => drawGate[style](b, h, looks[style]), 90 + tall)
})

function rails(b, x, from, to, style) {
  const { base, light } = looks[style === 'stone' ? 'iron' : style]
  for (const u of [-11, 8]) {
    b.d(ink, x + u - 1, from, 5, to - from)
    b.d(base, x + u, from, 3, to - from)
    b.d(light, x + u, from, 1, to - from)
    b.d(ink, x + u - 2, to - 4, 7, 4)
    b.d(light, x + u - 1, to - 3, 5, 1)
  }
}

const gateKind = {
  returns: true,
  layer: -1,
  mark: (it) => (it.open < it.full / 2 ? 'left' : null),
  start(it, w) {
    it.goal = w.meets(it)
    it.open = it.goal ? it.full : 0
    it.y = it.homeY - it.way * it.open
    it.speed = it.wait = it.jolt = 0
    // The opening reaches up to the roof, or as far as the gate has to go.
    const most = it.homeY - (it.way > 0 ? 2 : 1) * it.h - 4
    it.top = Math.max(most, roofOver(w, it.homeX, it.homeY - it.h + 6, 30) ?? most)
  },
  box: (it) => ({ left: R(it.x) - 7, top: R(it.y) - it.h, right: R(it.x) + 7, bottom: R(it.y) }),
  step(it, w, dt) {
    const goal = w.meets(it)
    it.jolt = Math.max(0, it.jolt - dt)
    if (goal !== it.goal) {
      it.goal = goal
      it.speed = 0
      // The chain takes the weight before anything moves.
      it.wait = 0.22
      it.jolt = 0.22
      w.noise('chain', it.x, it.top)
      dust(w, it.x, it.homeY, 10, 4)
      reveal(w, it, it.homeX, it.homeY - it.h / 2)
    }
    if (it.wait > 0) {
      it.wait -= dt
      return
    }
    const end = it.goal ? it.full : 0
    if (it.open === end) return
    const way = Math.sign(end - it.open)
    const falling = way !== it.way
    it.speed = Math.min(falling ? 200 : 84, it.speed + (falling ? 520 : 210) * dt)
    const next =
      way > 0 ? Math.min(end, it.open + it.speed * dt) : Math.max(end, it.open - it.speed * dt)
    if (!slide(w, it, it.x, it.homeY - it.way * next)) {
      if (it.speed > 40) w.call('knock', it.x, it.y, it, 140)
      it.speed = 0
      it.wait = 0.45
      return
    }
    if (R(next / 12) !== R(it.open / 12)) w.noise('ratchet', it.x, it.top)
    it.open = next
    if (next !== end) return
    it.jolt = 0.16
    if (!falling) w.noise('clank', it.x, it.top)
    else {
      w.call('thud', it.x, it.homeY, it, 220)
      dust(w, it.x, it.homeY, 13, 12)
    }
  },
  paint(it, b, w) {
    const { homeY: foot, top, style, tall } = it
    const on = w.meets(it)
    const x = R(it.x) + (it.jolt > 0 && !w.reduced ? Math.sign(Math.sin(it.jolt * 70)) : 0)
    // A little of it stays in sight, so an open gate can still be seen. Nobody runs her head into that.
    const upper = R(it.y) - it.h + (it.way > 0 ? R((lip * it.open) / it.full) : 0)
    b.d('#0c1129', it.homeX - 7, top, 15, foot - top)
    rails(b, it.homeX, top, foot, style)
    if (it.way > 0 && upper > top) chain(b, it.homeX, top, upper + 2, -it.open)
    panel(tall, style)(b.ctx, x - 9, upper, Math.max(0, top - upper), Math.min(it.h, foot - upper))
    // The sill and the winch it hangs from stay in front.
    const c = looks[style === 'stone' ? 'iron' : style]
    b.d(ink, it.homeX - 14, foot - 1, 29, 3)
    b.d(c.light, it.homeX - 13, foot - 1, 27, 1)
    casing(b, it.homeX - 15, top - 13, 31, 17, style)
    if (it.way > 0) cog(6, style === 'brass' ? 'iron' : 'brass')(b, it.homeX - 5, top - 5, it.open / 6)
    else for (const u of [-10, -6, -2]) b.d(ink, it.homeX + u, top - 8, 2, 7)
    pilot(b, it.homeX + 8, top - 4, on)
  },
}

/**
 * A gate that blocks a passage and slides away while its signal is on. It never
 * squeezes anybody: a crate or she herself holds it open. Set its letter on the
 * floor of the opening.
 *
 * - `when` the signal that opens it; `'!name'` closes it instead
 * - `tall` squares, usually the height of the opening
 * - `style` 'wood', 'iron', 'stone', 'brass'; planks, bars, slab or riveted plate
 * - `from` 'roof', 'floor'; where it goes when it opens
 *
 * @param {any} [options]
 */
export function gate({ when, tall = 3, style = 'iron', from = 'roof', ...more } = {}) {
  const h = tall * size
  return { kind: gateKind, when, tall, style, way: from === 'roof' ? 1 : -1, full: h, w: 18, h, ...more }
}
