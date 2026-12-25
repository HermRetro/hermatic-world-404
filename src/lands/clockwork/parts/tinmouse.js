import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { butterfly } from '../../kit/parts/instruments/hand.js'

// A mouse of tin with a hole for a key. Wound up she runs for ten seconds and comes back with the wrong button.
// The right one lies under a hill where no hill should be; with that on she needs nobody to wind her.
const R = Math.round
const ink = '#17101c'
const [dark, face, light, cream] = ['#605878', '#8f8ba4', '#d5e4f0', '#fff3bb']
const lasts = 10
const far = 46
// What she has brought so far. None of it is hers.
const wrong = ['#9f514b', '#4fa088', '#efa855', '#8fb0d8', '#c57351', '#605878']

const body = still(30, 16, ({ d, disk }) => {
  disk(ink, 13, 9, 11, 7)
  disk(face, 13, 9, 10, 6)
  disk(light, 11, 7, 7, 3)
  d(dark, 4, 12, 18, 2)
  d(ink, 22, 7, 7, 7)
  d(face, 22, 8, 5, 5)
  d(light, 22, 8, 4, 1)
  d('#bf7161', 27, 10, 2, 2)
  disk(ink, 20, 3, 4)
  disk('#bf7161', 20, 3, 2)
  d(ink, 24, 8, 2, 2)
})

const kind = {
  layer: 0,
  reach: 12,
  both: true,
  start(it, w) {
    it.until = w.kept(it) ? Infinity : 0
    it.turn = 0
    it.way = 1
    it.dull = -9
    it.brought = it.land.kept.buttons ?? 0
  },
  prompt(it, w) {
    if (w.time < it.until) return null
    if (w.found.has('clockwork/mouse-button')) return 'Give'
    if (w.on(it.land, 'item:key')) return 'Wind'
    return 'Try'
  },
  use(it, w) {
    if (w.found.has('clockwork/mouse-button')) {
      done(w, it, { y: it.y - 8 })
      it.until = Infinity
      it.began = w.time
      return
    }
    if (!w.on(it.land, 'item:key')) {
      it.dull = w.time
      w.noise('key-knock', it.x, it.y - 8)
      return 'locked'
    }
    w.noise('key-ratchet', it.x, it.y - 8)
    it.began = w.time
    it.until = w.time + lasts
    return 'operate'
  },
  step(it, w) {
    const runs = w.time < it.until
    if (!runs) {
      if (it.ran) comes(it, w)
      it.ran = false
      return
    }
    it.ran = true
    const before = it.x
    // Four times there and back, and at every turn she thinks it over.
    const part = ((w.time - (it.began ?? 0)) / lasts) * 4 * Math.PI
    it.x = it.homeX + far * Math.sin(w.reduced ? 0 : part)
    it.way = Math.sign(it.x - before) || it.way
    if (w.ticks % 20 === 0) w.noise('scuttle', it.x, it.y, { volume: 0.35, range: 220 })
    if (w.ticks % 60 === 0) w.noise('key-tick', it.x, it.y, { soft: true })
  },
  paint(it, b, w) {
    // Her collection.
    for (let n = 0; n < it.brought; n++)
      button(b, it.homeX - 22 - n * 6, it.homeY, wrong[n % wrong.length])
    const x = R(it.x)
    const runs = w.time < it.until
    const hop = runs && !w.reduced ? Math.floor(w.time * 12) % 2 : 0
    const { ctx } = b
    ctx.save()
    ctx.translate(x, R(it.y) - hop)
    ctx.scale(it.way, 1)
    b.line(ink, -11, -8, -18, -11 + hop * 2, 2)
    body(ctx, 0, 0)
    // The hole in her side, or the button that belongs over it.
    if (w.kept(it)) button(b, -2, -5, cream)
    else {
      b.disk(cream, -2, -7, 4)
      const shake = w.time - it.dull < 0.36 ? 0.125 * (Math.floor(w.time * 9) % 2) : 0
      butterfly(b, -2, -7, runs ? (it.until - w.time) / 2 : shake)
    }
    ctx.restore()
  },
}

function button(b, x, y, tone) {
  b.d(ink, x - 3, y - 6, 6, 6)
  b.d(tone, x - 2, y - 5, 4, 4)
  b.d(ink, x - 1, y - 4, 1, 1)
  b.d(ink, x, y - 3, 1, 1)
}

// Back from her run.
function comes(it, w) {
  it.x = it.homeX
  it.brought = Math.min(wrong.length, it.brought + 1)
  it.land.kept.buttons = it.brought
  w.noise('chalk', it.x - 20, it.y)
}

export const tinMouse = (options) => ({ kind, w: 26, h: 16, ...options })
