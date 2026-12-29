import { speck } from '../../kit/paint/raster.js'
import { smooth } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { alongOf, behindOf, seen, sound } from '../../kit/behind/stage.js'
import { size } from '../../kit/tiles.js'
import { covered, homes } from '../look/peaks.js'
import { fireStars } from '../look/firemap.js'
import { leaves } from '../look/goldfish.js'
import { ferry } from './ferry.js'
import { waters } from '../waters.js'

// The stars under this land are not painted into the picture: they are lit every time, so that something can pass
// before them, and so that they can all go out.
const R = Math.round
const S = Math.sin
const period = 1280
const tones = ['#5f9fb4', '#9fd8d8', '#fff3bb']

let stars = null
function made() {
  const list = []
  for (let n = 0; n < 620; n++) {
    const x = R(speck(n, 1) * period)
    const y = -26 - R(speck(n, 2) ** 1.7 * 480)
    if (covered(x, y)) continue
    const bright = speck(n, 3)
    list.push({ x, y, tone: bright > 0.8 ? 2 : bright > 0.45 ? 1 : 0, large: bright > 0.94, n })
  }
  return list
}

/** How dark the sky is, 0 to 1, while every star goes out. */
const darkness = (it) => (it ? Math.min(smooth(it.age / 0.9), smooth((lasts - it.age) / 1.6)) : 0)
const lasts = 6.2

const cast = (w, name) =>
  w.lands.get('underside')?.state.behind?.far.find((it) => it.act.name === name && it.shown > 0)
/** The same for whoever has a lamp out there. */
export const starless = (w) => darkness(cast(w, 'all-but-one')) > 0.5

/** Goes into the layer of the stars. */
export function lights(b, s) {
  stars ??= made()
  const { w, t } = s
  const out = darkness(cast(w, 'all-but-one'))
  const swims = cast(w, 'swimmer')
  const first = Math.floor(s.left / period) * period
  for (let from = first; from < s.right; from += period) {
    for (const one of stars) {
      const [x, y] = [from + one.x, s.foot + one.y]
      if (x < s.left - 2 || x > s.right + 2 || y < s.top - 2 || y > s.bottom + 2) continue
      if (out > speck(one.n, 9) || (swims && within(swims, x, y))) continue
      // They twinkle one at a time, slowly.
      const low = t && S(t * (0.7 + speck(one.n, 6)) + one.n) > 0.93 ? 1 : 0
      if (one.large && !low) {
        b.d(tones[0], x - 1, y, 3, 1)
        b.d(tones[0], x, y - 1, 1, 3)
      }
      b.d(tones[Math.max(0, one.tone - low)], x, y, 1, 1)
      if (one.large) b.d('#4f6f98', x - 2, s.foot + R(-one.y * 0.4) + 4, 5, 1)
    }
    // The windows of the houses on the mountains.
    const shone = w.gear.tools.stick.lit
    for (const [n, [x, y]] of homes().entries()) {
      if (from + x < s.left - 4 || from + x > s.right + 4 || out > speck(n, 12)) continue
      const late = S(w.time * 0.021 + n * 1.9) < -0.7
      b.d(late || (shone && n % 3) ? '#4a4a68' : '#e8b09a', from + x, s.foot + y, 2, 3)
    }
  }
  if (out < 0.4) ferry(b,s)
  if (swims) flank(swims, b, s)
  fireStars(b, s, out > 0.5)
}

// ---- something very long under the stars

const long = 940
const rate = 0.4
/** Half its height so far from its head, 0 to 1, and how its middle rises and sinks. */
const half = (u) =>
  u < 0.93 ? 33 * Math.min(1, u / 0.05) ** 0.5 * (1 - 0.9 * u ** 1.4) : 5 + 330 * (u - 0.93)
const sway = (it, u) => 15 * u * S(u * 8 - it.age * 0.5)
const uOf = (it, x) => ((it.x - x) * it.way) / long

function within(it, x, y) {
  const u = uOf(it, x)
  if (u < 0 || u > 1) return false
  const away = y - it.y - sway(it, u)
  return Math.abs(away) < half(u)
}

// Its back catches a little of the evening, in single pixels, and more of it while she sits: then it is close.
function flank(it, b, s) {
  const [from, to] = [Math.max(s.left, it.x - long), Math.min(s.right, it.x + long)]
  for (let x = R(from); x < to; x += 2) {
    const u = uOf(it, x)
    if (u <= 0.004 || u > 1) continue
    const [middle, h] = [it.y + sway(it, u), half(u)]
    // What is there is darker than nothing.
    b.ctx.globalAlpha = 0.3 * it.shown
    b.d('#0d1836', x, middle - h, 2, 2 * h)
    b.ctx.globalAlpha = it.shown
    if (speck(x, 3) > 0.45 - 0.3 * it.near) b.d('#4a7694', x, middle - h, speck(x, 4) > 0.5 ? 2 : 1, 1)
    if (speck(x, 5) > 0.72 - 0.4 * it.near) b.d('#7b4460', x, middle + h, 1, 1)
  }
  // The goldfish has found company of its own size.
  if (s.w.visits('underside') < leaves) return
  const [x, y] = [it.x - it.way * long * 0.16, it.y - 46 + 5 * S(it.age * 0.8)]
  b.d('#ffb07a', x - 2, y - 1, 5, 3)
  b.d('#fff3bb', x - 1, y, 3, 1)
  b.d('#dd8160', x - it.way * 4, y - 1 + R(S(it.age * 3)), 2, 3)
  s.shine(x, y, 26, 0xffb07a, 0.7 * it.shown)
}

const swimming = {
  name: 'swimmer',
  large: true,
  passes: true,
  fade: 3,
  lasts: 16,
  begin(it, w) {
    it.way = it.way0 ?? -1
    const beside = w.reduced ? -180 : 400
    it.x = alongOf(it, w) * rate - it.way * beside
    it.near = 0
    sound(it, w, 'behind:whale', { volume: 0.8, range: 2000 })
  },
  hold(it, w) {
    it.near = w.quiet > 0.5 ? 1 : 0
  },
  step(it, w, dt) {
    // It takes its time, and more of it for whoever sits down to look.
    const quiet = w.quiet >= 1
    it.pace = toward(it.pace ?? 46, quiet ? 26 : 46, dt * 12)
    it.x += it.way * it.pace * dt
    it.near = toward(it.near, quiet ? 1 : 0, dt * 0.7)
    if ((seen(it, w).x - it.way * long) * it.way > 420) it.over = true
    if (it.age > 90) it.over = true
  },
  paint() {},
}
export const swimmer = (more) => ({ act: swimming, ...more })

// ---- a star that rises

const middles = Object.values(waters).map(([[c0, r0, c1, r1]]) => ({
  c: (c0 + c1 + 1) / 2,
  r: (r0 + r1 + 1) / 2,
}))
const [rises, rests] = [1.5, 1]
const star = {
  name: 'rising',
  passes: true,
  fade: 0.3,
  lasts: 4,
  begin(it, w) {
    const { land } = it
    const to = middles
      .map(({ c, r }) => {
        const [x, y] = [land.left + c * size, land.top + r * size]
        const known = w.seen.has(land.id + ':' + Math.floor(c / 40) + ',' + Math.floor(r / 20))
        return { x, y, far: Math.hypot(x - w.hero.x, y - w.hero.y) + (known ? 2000 : 0) }
      })
      .sort((a, b) => a.far - b.far)
    // Towards the nearest pond she has not been to; the one right beside her is no news.
    const goal = to.find((one) => one.far % 2000 > 120) ?? to[0]
    const at = behindOf(it, w, goal)
    const side = Math.sign(at.x - alongOf(it, w) * rate) || 1
    Object.assign(it, { x1: at.x, y1: at.y, x0: at.x - side * 150, y0: at.y + 230 })
  },
  hold(it) {
    if (it.age > 3) it.over = true
  },
  step(it) {
    if (it.age > rises + rests) it.over = true
  },
  paint(it, { d }, s) {
    const u = s.w.reduced ? 1 : Math.min(1, it.age / rises)
    const fade = Math.max(0, it.age - rises) / rests
    for (let n = 0; n < 46; n++) {
      const v = u * u - n * 0.012 - fade * 0.4
      if (v < 0 || (n > 8 && n % 3 === 0)) continue
      const [x, y] = [it.x0 + (it.x1 - it.x0) * v, it.y0 + (it.y1 - it.y0) * v]
      d(n < 3 ? '#fff3bb' : n < 20 ? '#9fd8d8' : '#5f9fb4', x, y, n < 6 ? 2 : 1, n < 6 ? 2 : 1)
    }
  },
}
export const rising = (more) => ({ act: star, ...more })

// ---- all of them but one

const night = {
  name: 'all-but-one',
  passes: true,
  fade: 0.1,
  lasts,
  begin(it, w) {
    sound(it, w, 'behind:hush', { volume: 0.6 })
  },
  hold() {},
  step(it) {
    if (it.age > lasts) it.over = true
  },
  paint() {},
}
export const allButOne = (more) => ({ act: night, ...more })
