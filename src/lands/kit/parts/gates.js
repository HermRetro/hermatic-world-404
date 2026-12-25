import { ink, peach, cream } from '../../../brush.js'
import { size } from '../tiles.js'
import { speck } from '../paint/raster.js'
import {
  looks,
  sheet,
  shelf,
  bar,
  chain,
  cog,
  pilot,
  casing,
  span,
  slide,
  reveal,
  dust,
  roofOver,
  spring,
} from './machinery.js'

const R = Math.round

// ---- Gates -----------------------------------------------------------------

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
    const upper = R(it.y) - it.h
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
  // A little of it stays in sight, so an open gate can still be seen.
  const full = from === 'roof' ? h - 5 : h
  return { kind: gateKind, when, tall, style, way: from === 'roof' ? 1 : -1, full, w: 18, h, ...more }
}

// ---- Doors -----------------------------------------------------------------

const drawDoor = {
  wood(b, w, h, c) {
    b.d(c.base, 1, 1, w - 2, h - 1)
    for (let x = 1; x < w - 2; x += 7) {
      b.d(c.mid, x, 1, 5, h - 1)
      b.d(c.light, x, 1, 1, h - 1)
      b.d(ink, x + 6, 1, 1, h - 1)
      b.d(c.base, x + 2, 9 + ((x * 5) % 13), 1, 7)
    }
    for (const y of [7, h - 13]) {
      b.d(ink, 1, y - 1, w - 5, 6)
      b.d('#656985', 1, y, w - 6, 3)
      b.d('#efc49a', 1, y, w - 6, 1)
    }
  },
  iron(b, w, h, c) {
    b.d(c.base, 1, 1, w - 2, h - 1)
    b.d(c.mid, 1, 1, w - 6, h - 1)
    b.d(c.light, 1, 1, 2, h - 1)
    for (let y = 4; y < h; y += 14) {
      b.d(ink, 1, y + 9, w - 2, 1)
      for (let x = 4; x < w - 3; x += 6) b.d(c.rim, x, y, 1, 1)
    }
    b.d(ink, w / 2 - 5, 9, 10, 9)
    for (let x = -4; x < 4; x += 3) b.d(c.light, w / 2 + x, 10, 1, 7)
  },
  stone(b, w, h, c) {
    b.d(c.dark, 1, 1, w - 2, h - 1)
    b.d(c.base, 1, 1, w - 4, h - 3)
    b.d(c.mid, 1, 1, w - 11, h - 6)
    b.d(c.light, 1, 1, 2, h - 9)
    b.d(c.light, 1, 1, w - 5, 2)
    b.disk(ink, w / 2, 19, 6)
    b.disk(c.light, w / 2, 19, 5)
    b.disk(ink, w / 2 + 2, 18, 4)
    bar(b, ink, w - 6, h - 17, w - 11, h - 9)
  },
  brass(b, w, h, c) {
    b.d(c.base, 1, 1, w - 2, h - 1)
    b.d(c.mid, 1, 1, w - 7, h - 1)
    b.d(c.light, 2, 1, 4, h - 1)
    b.disk(ink, w / 2, 16, 8)
    b.disk(c.light, w / 2, 16, 7)
    b.disk('#27506e', w / 2, 16, 5)
    b.d('#86ffdc', w / 2 - 3, 13, 2, 3)
    b.d(ink, 3, h - 16, w - 7, 12)
    b.d(c.base, 4, h - 15, w - 9, 10)
  },
}
const leaf = shelf((tall, style) => {
  const h = tall * size - 3
  return sheet(28, h, (b) => {
    b.d(ink, 0, 0, 28, h)
    drawDoor[style](b, 28, h, looks[style])
    b.d(looks[style].rim, 1, 1, 26, 1)
    b.disk(ink, 23, h * 0.56, 2)
    b.d(cream, 22, h * 0.56 - 1, 2, 2)
  })
})

const inTheWay = (w, it) => {
  for (const other of w.boxes) {
    if (other.thing === it || other.ledge) continue
    if (
      other.left < it.x + 6 &&
      other.right > it.x - 6 &&
      other.top < it.y &&
      other.bottom > it.y - it.h
    )
      return true
  }
  const h = w.hero
  return Math.abs(h.x - it.x) < 15 && h.y > it.y - it.h && h.y - 34 < it.y
}

const doorKind = {
  reach: 12,
  start(it, w) {
    it.shut = !w.kept(it)
    it.swing = it.shut ? 0 : 1
    it.swingV = it.rattle = 0
    it.fold = -it.away
  },
  box: (it) => (it.shut ? { left: it.x - 5, top: it.y - it.h, right: it.x + 5, bottom: it.y } : null),
  prompt(it) {
    if (it.shut) return 'Open'
    return it.keep ? null : 'Close'
  },
  use(it, w, h) {
    const side = h.x < it.x ? 'left' : 'right'
    if (!it.shut) {
      if (inTheWay(w, it)) return 'locked'
      it.shut = true
      it.closing = true
      return 'operate'
    }
    if ((it.side && it.side !== side) || !w.meets(it)) {
      // It gives a little and holds. Whoever is behind it has heard that.
      it.rattle = 0.3
      w.call('knock', it.x, it.y - 20, it, 180)
      return 'locked'
    }
    it.shut = false
    it.closing = false
    it.fold = side === 'left' ? 1 : -1
    if (it.keep) w.keep(it)
    w.call('creak', it.x, it.y - 20, it, 180)
    dust(w, it.x, it.y, 8, 5)
    return 'operate'
  },
  step(it, w, dt) {
    it.rattle = Math.max(0, it.rattle - dt)
    const before = it.swing
    spring(it, 'swing', it.shut ? 0 : 1, dt, 90, 13)
    if (it.closing && before > 0.04 && it.swing <= 0.04) {
      it.closing = false
      w.call('thud', it.x, it.y, it, 120)
    }
  },
  paint(it, b, w) {
    const { x, y, h, style, fold } = it
    const c = looks[style]
    const frame = looks[style === 'wood' ? 'wood' : 'stone']
    const shake = it.rattle > 0 && !w.reduced ? Math.sign(Math.sin(it.rattle * 55)) : 0
    b.d('#0c1129', x - 6, y - h, 12, h)
    const wide = R(28 * Math.min(1, Math.max(0, it.swing)))
    if (wide > 6) {
      // Turned towards us the leaf is as wide as it is open.
      const from = fold > 0 ? x + 3 : x - 3 - wide
      b.d(ink, from - 1, y - h + 2, wide + 2, h - 2)
      for (let u = 0; u < wide; u++) {
        const at = R((u * 28) / wide)
        leaf(it.tall, style)(
          b.ctx,
          from + u - (fold > 0 ? at : 27 - at),
          y - h + 3,
          0,
          h - 3,
          fold > 0 ? at : 27 - at,
          (fold > 0 ? at : 27 - at) + 1,
        )
      }
    } else {
      b.d(ink, x - 5 + shake, y - h, 10, h)
      b.d(c.base, x - 4 + shake, y - h, 8, h)
      b.d(c.mid, x - 4 + shake, y - h, 5, h)
      b.d(c.light, x - 4 + shake, y - h, 2, h)
      for (const v of [9, h - 13]) {
        b.d(ink, x - 5 + shake, y - h + v, 10, 5)
        b.d('#efc49a', x - 4 + shake, y - h + v + 1, 8, 1)
        b.d('#656985', x - 4 + shake, y - h + v + 2, 8, 2)
      }
      for (const side of [-1, 1]) {
        b.d(ink, x + side * 6 - 1 + shake, y - 25, 3, 5)
        b.d(cream, x + side * 6 - 1 + shake, y - 24, 2, 2)
      }
    }
    for (const u of [-9, 6]) {
      b.d(ink, x + u - 1, y - h - 1, 5, h + 1)
      b.d(frame.base, x + u, y - h, 3, h)
      b.d(frame.light, x + u, y - h, 1, h)
    }
    b.d(ink, x - 12, y - h - 7, 24, 9)
    b.d(frame.mid, x - 11, y - h - 6, 22, 6)
    b.d(frame.rim, x - 11, y - h - 6, 22, 1)
    if (it.side) bolt(it, b, x + shake)
  },
}

// A bar on brackets, on the side it can be lifted from. Open, it leans there.
function bolt(it, b, x) {
  const way = it.side === 'left' ? -1 : 1
  const y = it.y
  if (!it.shut) {
    bar(b, ink, x + way * 13, y - 26, x + way * 17, y - 1, 5)
    bar(b, '#9f514b', x + way * 13 + 1, y - 25, x + way * 17 + 1, y - 2, 3)
    bar(b, peach, x + way * 13 + 1, y - 25, x + way * 17 + 1, y - 2)
    return
  }
  const from = way < 0 ? x - 17 : x + 5
  for (const v of [-31, -17]) {
    b.d(ink, from, y + v, 13, 7)
    b.d('#6d3945', from + 1, y + v + 1, 11, 5)
    b.d('#c57351', from + 1, y + v + 1, 11, 2)
    b.d(peach, from + 1, y + v + 1, 11, 1)
  }
  b.d(ink, from + 4, y - 35, 5, 27)
  b.d('#656985', from + 5, y - 34, 3, 25)
  b.d('#efc49a', from + 5, y - 34, 1, 25)
}

/**
 * A door she opens by hand. With a `side` it opens only from there and then stays
 * open for good: the way home.
 *
 * - `side` 'left', 'right'; where she has to stand; a bar lies on that side
 * - `style` 'wood', 'iron', 'stone', 'brass'
 * - `when` a signal without which it stays locked
 * - `keep` stays open for good; without it she can close it again
 * - `tall` squares
 *
 * @param {any} [options]
 */
export function door({ side, style = 'wood', when, keep = true, tall = 3, ...more } = {}) {
  const away = side === 'right' ? 1 : -1
  return { kind: doorKind, side, style, when, keep, tall, away, w: 20, h: tall * size, ...more }
}

// ---- Hatches ---------------------------------------------------------------

// One leaf from its hinge outwards at five angles, flat to hanging.
const flap = shelf((long, style, side) => {
  const c = looks[style]
  const wide = long + 8
  return Array.from({ length: 6 }, (_, pose) =>
    sheet(wide, wide, (b) => {
      const a = (pose * Math.PI) / 10
      const [u, v] = [Math.cos(a), Math.sin(a)]
      for (const [tone, from, to] of /** @type {[string, number, number][]} */ ([
        [ink, -1, 7],
        [c.base, 0, 6],
        [c.mid, 0, 4],
        [c.light, 0, 2],
        [c.rim, 0, 1],
      ]))
        for (let i = tone === ink ? -1 : 0; i < long + (tone === ink ? 1 : 0); i += 0.5)
          for (let j = from; j < to; j += 0.5) {
            if (tone !== ink && Math.floor(i) % 8 === 7) continue
            const x = 4 + i * u - (j - (pose ? 3 : 0)) * v
            b.d(tone, side < 0 ? x : wide - 1 - x, 1 + i * v + j * u, 1, 1)
          }
    }),
  )
})

const hatchKind = {
  returns: true,
  start(it, w) {
    it.open = w.meets(it)
    it.drop = it.open ? 1 : 0
    it.dropV = 0
    it.solid = !it.open
  },
  box: (it) =>
    it.solid
      ? { left: it.x - it.w / 2, top: it.y - it.h, right: it.x + it.w / 2, bottom: it.y - it.h + 8 }
      : null,
  step(it, w, dt) {
    const open = w.meets(it)
    if (open !== it.open) {
      // Shut only once nobody is halfway through.
      if (!open && !hollow(it, w)) return
      it.open = open
      it.solid = !open
      w.call('creak', it.x, it.y, it, 160)
      reveal(w, it)
      if (open) dust(w, it.x, it.y - 8, it.w / 2, 8)
    }
    const before = it.drop
    spring(it, 'drop', open ? 1 : 0, dt, open ? 110 : 60, open ? 7 : 14)
    if (it.drop < 0) it.drop = it.dropV = 0
    if (!open && before > 0.02 && it.drop <= 0.02) w.call('thud', it.x, it.y, it, 160)
  },
  paint(it, b, w) {
    const { x, w: wide, style } = it
    const top = it.y - it.h
    const pose = Math.max(0, Math.min(5, R((w.reduced ? Number(it.open) : it.drop) * 5)))
    const long = wide / 2
    flap(long, style, -1)[pose](b.ctx, x - long - 4, top - 1)
    flap(long, style, 1)[pose](b.ctx, x - 4, top - 1)
    for (const side of [-1, 1]) {
      const u = x + side * long
      b.d(ink, u - 4, top, 8, 9)
      b.d('#656985', u - 3, top + 1, 6, 6)
      b.d('#efc49a', u - 3, top + 1, 6, 1)
      b.d(ink, u - 1, top + 3, 2, 2)
    }
  },
}

function hollow(it, w) {
  const [left, right] = [it.x - it.w / 2, it.x + it.w / 2]
  const [top, bottom] = [it.y - it.h, it.y - it.h + 8]
  for (const o of w.boxes)
    if (o.thing !== it && o.left < right && o.right > left && o.top < bottom && o.bottom > top)
      return false
  const h = w.hero
  return h.x + 9 < left || h.x - 9 > right || h.y <= top || h.y - 34 >= bottom
}

/**
 * Two flaps in a floor or roof that fall open while the signal is on. The letter
 * is a square of the floor itself: the flaps lie level with its upper edge.
 *
 * - `when` the signals it waits for
 * - `wide` squares, the opening it fills
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} [options]
 */
export function hatch({ when, wide = 2, style = 'wood', ...more } = {}) {
  return { kind: hatchKind, when, style, h: size, free: true, ...more, ...span(wide, more) }
}

// ---- Cracked walls and floors ------------------------------------------------

const drawBlock = {
  wood(b, w, h, c) {
    for (let y = 0; y < h; y += 8) {
      b.d(c.base, 1, y + 1, w - 2, 7)
      b.d(c.mid, 1, y + 1, w - 2, 4)
      b.d(c.light, 1, y + 1, 5 + b.rnd() * (w - 8), 2)
      b.d(ink, 1, y + 7, w - 2, 1)
      b.d(peach, 4, y + 3, 1, 1)
      b.d(peach, w - 5, y + 3, 1, 1)
    }
  },
  iron(b, w, h, c) {
    b.d(c.base, 1, 1, w - 2, h - 2)
    b.d(c.mid, 1, 1, w - 4, h * 0.6)
    for (let y = 0; y < h; y += 16)
      for (let x = 0; x < w; x += 16) {
        b.d(ink, x, y, 1, 16)
        b.d(ink, x, y, 16, 1)
        b.d(c.light, x + 1, y + 1, 13, 1)
        b.d(c.light, x + 3, y + 4, 1, 1)
        b.d(c.light, x + 12, y + 4, 1, 1)
      }
    for (let n = 0; n < w * h * 0.004; n++) b.d('#9b4c40', b.rnd() * w, b.rnd() * h, 3, 2)
  },
  stone(b, w, h, c) {
    for (let y = 0; y < h; y += 8) {
      const shift = (y / 8) % 2 ? 8 : 0
      for (let x = -shift; x < w; x += 16) {
        const [from, to] = [Math.max(1, x + 1), Math.min(w - 1, x + 15)]
        if (to <= from) continue
        b.d(speck(x, y, 3) < 0.4 ? c.base : c.mid, from, y + 1, to - from, 6)
        b.d(c.light, from, y + 1, (to - from) * 0.7, 1)
        b.d(c.dark, from, y + 6, to - from, 1)
      }
    }
  },
  brass(b, w, h, c) {
    b.d(c.base, 1, 1, w - 2, h - 2)
    b.d(c.mid, 1, 1, w - 2, h * 0.5)
    for (let x = 0; x < w; x += 8) {
      b.d(ink, x, 1, 1, h - 2)
      b.d(c.light, x + 2, 2, 2, h - 4)
    }
  },
}

const block = shelf((w, h, style) =>
  sheet(w, h, (b) => {
    b.d(ink, 0, 0, w, h)
    drawBlock[style](b, w, h, looks[style])
    b.d(looks[style].rim, 1, 0, w - 2, 1)
    // Cracks run from the middle to every side, and something dark is behind them.
    const [x, y] = [w * 0.5, h * 0.45]
    const arms = 5 + Math.floor((w + h) / 40)
    for (let n = 0; n < arms; n++) {
      let a = (n * 2 * Math.PI) / arms + b.rnd()
      let [u, v] = [x, y]
      for (let i = 0; i < 12 && u > 1 && v > 1 && u < w - 1 && v < h - 1; i++) {
        const [p, q] = [u + 5 * Math.cos(a), v + 5 * Math.sin(a)]
        b.line('#0c1129', u, v, p, q, i < 2 ? 2 : 1)
        if (i % 2) b.d(looks[style].rim, u + 1, v + 1, 1, 1)
        ;[u, v] = [p, q]
        a += (b.rnd() - 0.5) * 1.5
      }
    }
    b.disk('#0c1129', x, y, 3, 2)
  }),
)

// Whatever comes at it fast enough and heavy enough: thrown, rolling or falling.
function struck(it, w) {
  const [left, right] = [it.x - it.w / 2, it.x + it.w / 2]
  const top = it.y - it.h
  for (const other of w.awake) {
    if (!(other.weight > 0) || other === w.carried || other === it) continue
    const speed = Math.abs(other.vx ?? 0) + Math.abs(other.vy ?? 0)
    if (speed < 90) continue
    const near = 3 + speed / 60
    if (other.x + other.w / 2 < left - near || other.x - other.w / 2 > right + near) continue
    if (other.y < top - near || other.y - other.h > it.y + near) continue
    return other
  }
  return null
}

function shatter(it, w, x = it.x, y = it.y - it.h / 2) {
  if (it.broken) return
  it.broken = true
  it.age = 0
  it.from = [x, y]
  w.keep(it)
  w.call('crack', it.x, it.y - it.h / 2, it, 320)
  w.puff({
    x: it.x,
    y: it.y - it.h / 2,
    vy: -40,
    spread: 80,
    wide: it.w / 2,
    tall: it.h / 2,
    count: 26,
    life: 0.8,
    gravity: 260,
    size: 2,
    colors: [looks[it.style].light, looks[it.style].mid, looks[it.style].base],
  })
}

const crackedKind = {
  start(it, w) {
    it.broken = w.kept(it)
    it.age = 9
    it.shiver = 0
    it.last = 0
  },
  box: (it) =>
    it.broken ? null : { left: it.x - it.w / 2, top: it.y - it.h, right: it.x + it.w / 2, bottom: it.y },
  hear(it, w, { name, x, y, by }) {
    if (it.broken || name !== 'thud' || !((by?.weight ?? 0) >= it.by)) return
    const reach = (by.w ?? size) / 2 + 6
    if (Math.abs(x - it.x) < it.w / 2 + reach && y > it.y - it.h - 8 && y < it.y + (by.h ?? size) + 8)
      shatter(it, w, x, y)
  },
  step(it, w, dt) {
    it.age += dt
    it.shiver = Math.max(0, it.shiver - dt)
    if (it.broken) return
    const h = w.hero
    const load = w.load(it)
    const stamped = h.ground === it && h.landing > 0.07 && h.impact > 300 ? 1 : 0
    const hit = struck(it, w)
    if (load > 1 && load >= it.by) return shatter(it, w, h.x, it.y - it.h)
    if (stamped && it.by <= 1) return shatter(it, w, h.x, it.y - it.h)
    if (hit?.weight >= it.by) return shatter(it, w, hit.x, hit.y)
    // Too light: it only trickles, which is an answer as well.
    if ((hit || load > it.last || stamped) && !it.shiver) {
      it.shiver = 0.25
      w.noise('rubble', it.x, it.y - it.h / 2)
      w.puff({
        x: it.x,
        y: it.y - it.h * 0.5,
        vy: 6,
        spread: 8,
        wide: it.w / 3,
        count: 7,
        gravity: 160,
        colors: [looks[it.style].light, looks[it.style].mid],
      })
    }
    it.last = load
  },
  paint(it, b, w) {
    const { x, y, w: wide, h, style } = it
    const draw = block(wide, h, style)
    if (!it.broken) {
      const shake = it.shiver > 0 && !w.reduced ? Math.sign(Math.sin(it.shiver * 60)) : 0
      draw(b.ctx, x - wide / 2 + shake, y - h)
      return
    }
    if (it.age > 1.1) return
    // Square by square, beginning where it was hit.
    for (let v = 0; v < h; v += size)
      for (let u = 0; u < wide; u += size) {
        const [cx, cy] = [x - wide / 2 + u + 8, y - h + v + 8]
        const late = Math.hypot(cx - it.from[0], cy - it.from[1]) / 420
        const age = it.age - late
        const fall = age > 0 ? 480 * age * age : 0
        if (fall > 130) continue
        const aside = age > 0 ? (cx - it.from[0]) * age * 0.8 : 0
        const inset = Math.min(6, Math.max(0, R(age * 12)))
        draw(
          b.ctx,
          x - wide / 2 + aside,
          y - h + fall,
          v + inset,
          Math.min(h, v + size) - inset,
          u + inset,
          Math.min(wide, u + size) - inset,
        )
      }
  },
}

/**
 * A weak spot in a wall or floor. Something heavy standing on it, landing on it or
 * thrown at it breaks it for good; anything lighter only makes it trickle. Its
 * letter is the middle square of its lowest row, and the squares it covers are open.
 *
 * - `w` squares wide
 * - `h` squares tall
 * - `by` the weight it takes: a stone is 2, with 1 a hard landing of hers is enough
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} [options]
 */
export function cracked({ w = 1, h = 3, by = 2, style = 'stone', ...more } = {}) {
  return { kind: crackedKind, by, style, h: h * size, free: true, layer: -1, ...more, ...span(w, more) }
}

/** Breaks a cracked wall from outside: a charging animal, a cart, a falling square. */
export const smash = (w, it) => shatter(it, w)
