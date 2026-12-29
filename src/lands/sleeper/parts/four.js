import { equipped } from '../../../game/inventory.js'
import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { ring } from '../../kit/ring.js'
import { mention } from '../../kit/parts/notes/shared.js'
import { write } from '../../kit/text/write.js'
import { signs } from '../texts.js'
import { journey, last, minute } from './journey.js'

// Compartment 4. Everybody on board has a reason for not opening it. It is not locked, it is shy: whoever plays
// the tune that leads home below it is let in, and finds a bed of just the right length, made up in black and
// white, and a tea that is still warm.
const [wide, high] = [80, 96]
const pane = { x: 15, y: -80, w: 48, h: 47 }
const bed = 21

// The panel that slides aside, with a frosted pane, and light below it where two small feet stand.
function front({ d, ctx }, x, y, gone, t, still, shy) {
  const left = Math.round(wide * gone)
  if (left >= wide - 5) return
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y - high, wide, high)
  ctx.clip()
  const u = x - left
  d(ink, u, y - high, wide, high)
  d('#3d3862', u + 1, y - high, wide - 2, high - 4)
  for (let v = 0; v < 5; v++) d('#4f4a7c', u + 4 + v * 15, y - high, 1, high - 5)
  d('#efb0b0', u + wide - 2, y - high, 1, high - 4)
  d(ink, u + 19, y - 80, 42, 50)
  d('#c9a0a8', u + 20, y - 79, 40, 48)
  d(shy ? '#6b5f86' : '#e0a878', u + 23, y - 76, 34, 42)
  if (!shy)
    for (let n = 0; n < 9; n++) d('#f4cf9a', u + 25 + ((n * 13) % 29), y - 72 + ((n * 17) % 34), 3, 2)
  // Somebody has drawn the blind on the inside.
  for (let v = 0; v < 18; v += 4) d('#c98a68', u + 23, y - 76 + v, 34, 1)
  d(ink, u + 62, y - 44, 9, 5)
  d('#ffcc87', u + 63, y - 43, 7, 3)
  const text = signs.compartmentFour
  d(ink, u + 16, y - 26, 48, 11)
  d('#e8dcc0', u + 17, y - 25, 46, 9)
  write({ d, ctx }, text, u + 40, y - 23, { font: 'small', color: '#41234b', align: 'center' })
  d(shy ? '#3a3352' : '#ffdf9a', u + 2, y - 4, wide - 4, 3)
  // They shift from one foot to the other.
  const step = still || Math.sin(t * 0.9) < 0.86 ? 0 : 2
  if (!shy) for (const [n, v] of [36, 45].entries()) d(ink, u + v + (n ? step : 0), y - 4, 5, 3)
  ctx.restore()
}

function room(b, it, w, t) {
  const { d, disk, ctx } = b
  const { land } = it
  const [x, y] = [Math.round(it.x) - wide / 2, Math.round(it.y)]
  const racked = !!w.on(land, 'racked')
  // The window, and what it shows.
  ctx.save()
  ctx.beginPath()
  ctx.rect(x + pane.x, y + pane.y, pane.w, pane.h)
  ctx.clip()
  ctx.translate(x + pane.x, y + pane.y)
  journey(b, pane.w, pane.h, w.on(land, 'whistle') ? (it.lies ? it.u : 0.03) : null, t, true, w.on(land,'answered'), w.reduced)
  const down = Math.round(pane.h * 0.62 * (1 - it.blind))
  if (down > 1) {
    d('#5d566f', 0, 0, pane.w, down)
    for (let v = 3; v < down; v += 5) d('#8a839c', 0, v, pane.w, 1)
    d(cream, 0, down - 2, pane.w, 2)
    d(cream, pane.w / 2, down, 1, 4)
  }
  ctx.restore()
  // The bed. Its cover is turned back.
  d(ink, x + 5, y - 10, 70, 6)
  d('#8b8fa8', x + 6, y - 9, 68, 3)
  for (const u of [8, 68]) d(ink, x + u, y - 4, 4, 4)
  d(ink, x + 5, y - 22, 70, 12)
  d('#f0ede2', x + 6, y - 21, 68, 10)
  for (let u = 26; u < 74; u += 8) d(ink, x + u, y - 21, 4, 10)
  for (let v = 0; v < 8; v++) d(cream, x + 24 + v, y - 21 + v, 8 - v, 1)
  disk(ink, x + 15, y - 23, 9, 5)
  disk(cream, x + 15, y - 23, 8, 4)
  // Tea on a flap by the wall, still warm.
  d(ink, x + 66, y - 31, 14, 4)
  d('#c9a0a8', x + 67, y - 30, 13, 1)
  d(ink, x + 68, y - 38, 9, 7)
  d(cream, x + 69, y - 37, 7, 5)
  d('#a5643c', x + 69, y - 37, 7, 1)
  const before = ctx.globalAlpha
  for (let n = 0; n < 3; n++) {
    const u = w.reduced ? n / 3 : (t * 0.3 + n / 3) % 1
    ctx.globalAlpha = before * 0.6 * (1 - u)
    d(cream, x + 71 + Math.round(2 * Math.sin(u * 7 + n)), y - 40 - Math.round(14 * u), 2, 2)
  }
  ctx.globalAlpha = before
  // The night light goes on when somebody has moved in.
  d(ink, x + 3, y - 47, 7, 9)
  d(racked ? '#bfe3d8' : '#4a5a68', x + 4, y - 46, 5, 7)
  if (racked) emit(ctx, x + 6, y - 42, 58, 0xa8f4cb, 0.8)
}

// Whoever lies there long enough sees nothing but the window.
function outlook(b, it, w, t) {
  const k = it.near * it.near * (3 - 2 * it.near)
  if (k <= 0.01) return
  const { d, ctx } = b
  const [W, H] = [48 + 152 * k, 47 + 57 * k].map((n) => Math.round(n / 2) * 2)
  const x = Math.round(it.x) - wide / 2 + pane.x + pane.w / 2 - W / 2
  const y = Math.round(it.y + pane.y + pane.h / 2 - H / 2 - 22 * k)
  d(ink, x - 6, y - 6, W + 12, H + 12)
  d('#8a839c', x - 5, y - 5, W + 10, H + 10)
  d('#c9c2d6', x - 5, y - 5, W + 10, 1)
  d(ink, x - 1, y - 1, W + 2, H + 2)
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, W, H)
  ctx.clip()
  ctx.translate(x, y)
  journey(b, W, H, it.u, t, it.met, w.on(it.land,'answered'), w.reduced)
  ctx.restore()
}

function lying(it, w, h, input, dt) {
  const { hold } = h
  hold.age += dt
  h.x = it.x - 4
  h.y = it.y - bed
  h.dir = 1
  h.vx = h.vy = 0
  h.sit = (h.sit ?? 0) + dt
  // The figure waves at the window just once. Answering with the flag
  // leaves a signal at the house, even on a later journey.
  if (input.tool && equipped(w)==='flag' && it.u>=last && !w.on(it.land,'answered')) {
    w.set(it.land,'answered',true,true)
    w.noise('whistle',it.x,it.y-40,{soft:true})
    w.save()
  }
  const moves = input.left || input.right || input.jump || input.upTap || input.drop || input.use
  if (hold.age < 0.3 || !moves) return
  h.hold = null
  h.sit = 0
  h.ground = null
  if (input.jump) h.buffer = 0.1
}

const kind = {
  layer: 0,
  both:true,
  reach: 10,
  sign: { x: 0, y: -4 },
  start(it, w) {
    it.aside = w.on(it.land, 'four') ? 1 : 0
    it.blind = w.on(it.land, 'racked') ? 1 : 0
    Object.assign(it, { lies: false, u: 0, near: 0, shy: 0, met: !!w.on(it.land, 'waved') })
  },
  step(it, w, dt) {
    const { land } = it
    const open = w.on(land, 'four')
    if (open && !it.aside) {
      w.call('creak', it.x, it.y - 30, it, 160)
      ring(w, land, it.x, it.y - 40, { to: 46, lasts: 1 })
    }
    it.aside = Math.min(1, it.aside + (open ? dt / 1.4 : 0))
    it.blind += Math.sign(Number(!!w.on(land, 'racked')) - it.blind) * Math.min(dt, 1)
    it.blind = Math.max(0, Math.min(1, it.blind))
    it.shy = Math.max(0, it.shy - dt)
    if (!open) mention(it, w, signs.compartmentFour)
    const { hold } = w.hero
    it.lies = hold?.kind === 'bed' && hold.thing === it
    const sees = it.lies && hold.age > 1.5 && !!w.on(land, 'whistle')
    const toward = sees ? 1 : 0
    it.near = w.reduced ? toward : Math.max(0, Math.min(1, it.near + (toward ? dt : -dt) / 1.2))
    if (!sees) {
      if (!it.lies) it.u = 0
      return
    }
    it.u += dt / minute
    w.hold('motor', { x: it.x, y: it.y, gain: 0.3, range: 300, pitch: 0 })
    if (it.u < 1) return
    it.u = 0
    it.met = true
    w.set(land, 'waved', true, true)
  },
  hear(it, w, { name }) {
    // Any other tune is one too many.
    if (name.startsWith('tune:') && name !== 'tune:homeward') it.shy = 3
  },
  prompt: (it) => (it.aside < 1 ? null : 'Lie down'),
  // Whatever lies on it or hangs over it comes before the bed.
  first: () => -20,
  use(it, w, h) {
    h.vx = h.vy = 0
    h.low = false
    const step = (her, input, dt) => lying(it, w, her, input, dt)
    h.hold = { kind: 'bed', stance: 'lie', age: 0, thing: it, step, prompt: () => 'Get up' }
    h.x = it.x - 4
    h.y = it.y - bed
    w.rest = { land: it.land.id, x: it.x, y: it.y }
    w.noise('sigh', it.x, it.y - 20, { soft: true })
    w.save()
    return 'sit'
  },
  light(it) {
    return { x: it.x, y: it.y - 46, radius: it.aside ? 70 : 34, hot: false }
  },
  paint(it, b, w, t) {
    if (it.aside) room(b, it, w, t)
    front(b, Math.round(it.x) - wide / 2, Math.round(it.y), it.aside, t, w.reduced, it.shy > 0)
    if (!it.aside && !it.shy) emit(b.ctx, it.x, it.y - 2, 40, 0xffc27a, 0.6)
  },
  over: (it, b, w, t) => outlook(b, it, w, t),
}

/** Its square is the middle of the floor of the compartment. */
export const four = (options) => ({
  kind,
  id: 'compartment',
  w: 60,
  h: 40,
  free: true,
  era: 'now',
  ...options,
})

/** An empty net under the ceiling, for one small case. */
export function rack({ d, line }, x, y) {
  for (const u of [-12, 11]) line(ink, x + u, y, x + u, y - 14, 2)
  d(ink, x - 14, y - 1, 29, 4)
  d('#c9c2d6', x - 13, y, 27, 1)
  for (let u = -11; u < 12; u += 4) d(peach, x + u, y + 1, 1, 1)
}
