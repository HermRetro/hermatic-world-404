import { ink, peach } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { speck } from '../../paint/raster.js'
import { looks, sheet, shelf, span } from '../movers/machinery.js'

const R = Math.round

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
