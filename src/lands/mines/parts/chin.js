import { emit } from '../../../lighting/lights.js'
import { long } from './old-one.js'

// Quiet company. Whoever sits on the edge of the gallery while the Old One waits below her gets a chin laid
// beside her. It may be scratched, and then it hums the one tone that is in no crystal.
const R = Math.round
const [patience, near, hums] = [3, 70, 3.2]
const tones = { line: '#694459', deep: '#a98f9e', dim: '#d6c6d2', skin: '#efe4e0', rim: '#fff3bb' }

const kind = {
  layer: 1,
  reach: 16,
  always: true,
  start(it) {
    it.up = 0
    it.hummed = -99
  },
  step(it, w, dt) {
    const h = w.hero
    const old = (it.old ??= it.land.things.find((one) => one.name === it.of))
    const beside = h.y === it.y && Math.abs(h.x - it.x) < near && !h.old
    const below = old.mood === 'waits' && Math.abs(old.x + (old.way * long) / 2 - it.x) < 110
    if (it.up === 0 && !(beside && below && h.sit > patience)) return
    const stays = beside && below && !(Math.abs(h.vx) > 120)
    const was = it.up
    it.up = Math.max(0, Math.min(1, it.up + (stays ? dt : -dt) / 1.4))
    if (stays) old.since = Math.min(old.since, 5)
    if (!was) it.side = h.x < it.x ? -1 : 1
    if (was < 1 && it.up === 1) w.keep(it)
  },
  prompt: (it) => (it.up === 1 ? 'Scratch' : null),
  first: () => 14,
  use(it, w) {
    it.hummed = w.time
    w.call('hum', it.x, it.y - 10, it, 200)
    return 'operate'
  },
  hum: (it, w) => (w.time - it.hummed < hums ? { name: 'hum', loud: 1 } : null),
  // The neck comes up through the gap, and the head lies on the edge.
  near(it, b, w) {
    if (!it.up) return
    const ease = Math.sin((it.up * Math.PI) / 2)
    const purr = !w.reduced && w.time - it.hummed < hums ? R(Math.sin(w.time * 40) * 0.6) : 0
    const down = R((1 - ease) * 84)
    const [x, y] = [R(it.x) + purr, R(it.y) + down]
    const { ctx } = b
    ctx.save()
    ctx.beginPath()
    ctx.rect(it.x - 60, it.y - 40, 120, 40 + it.deep)
    ctx.clip()
    neck(b, x, y, R(it.y) + it.deep, it.side)
    head(b, x, y, it.side, ease, w)
    ctx.restore()
    emit(ctx, x, y - 8, 50, 0xe29a90, 0.5 * ease)
  },
}

function neck({ d }, x, y, to, side) {
  for (let v = y; v < to; v++) {
    const u = x + side * (18 + R(5 * Math.sin((v - y) / 20)))
    d(tones.line, u - 13, v, 26, 1)
    d(tones.skin, u - 12, v, 24, 1)
    d(tones.dim, u + (side > 0 ? 4 : -12), v, 8, 1)
    if ((v - y) % 32 > 28) d(tones.deep, u - 9, v, 16, 1)
  }
}

// Flat and kind, without eyes: it lies on its chin and looks at nobody.
function head(b, x, y, side, open, w) {
  const at = (u, wide = 1) => (side > 0 ? x + u : x - u - wide + 1)
  for (let n = 0; n < 48; n++) {
    const high = R(n < 12 ? 7 + n * 0.8 : n < 34 ? 17 + (n - 12) * 0.12 : 20)
    b.d(tones.line, at(n - 20), y - high - 1, 1, high + 2)
    b.d(tones.skin, at(n - 20), y - high, 1, high)
    b.d(tones.dim, at(n - 20), y - R(high * 0.4), 1, R(high * 0.4))
    b.d(tones.rim, at(n - 20), y - high, 1, 1)
  }
  for (let n = 0; n < 22; n++) b.d(tones.line, at(n - 19), y - 4 - (n > 17 ? n - 17 : 0), 1, 1)
  b.d(tones.line, at(-16), y - 9, 1, 1)
  b.d(tones.deep, at(0, 4), y - 13, 4, 1)
  const wave = w.reduced ? 0 : Math.sin(w.time * 1.6)
  for (let n = 0; n < 3; n++) {
    const [u, v] = [at(12 + n * 6), y - 17]
    const [p, q] = [u + side * (6 + n * 3), v - R((9 - n * 2) * open + wave)]
    b.line(tones.line, u, v, p, q, 5)
    b.line('#c57351', u, v, p, q, 3)
    b.line('#e29a90', u, v - 1, p, q - 1, 1)
  }
}

/** Over a gap in the gallery. `of` is the id of the one below, `deep` so many pixels its neck is seen. */
export const chin = (options) => ({ kind, w: 60, h: 20, free: true, ...options })
