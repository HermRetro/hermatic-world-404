import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { chain, iron, sprite } from '../../kit/parts/rides/art.js'
import { size } from '../../kit/tiles.js'
import { tones } from '../look/stones.js'

// The Miner's Sun: a ring of iron with twelve lamps round a drum of glass, as wide as five squares. It has
// not burned for a long time. In its foot one square is missing. It hangs in the middle of the widest hall, and
// it has not forgotten how to glow: every voice that reaches it runs once round its lamps in its own colour.
// Once its square is back, the twelve burn by themselves.
const R = Math.round
const [wide, tall] = [84, 66]

const body = sprite(wide, tall, ({ d, line, disk }) => {
  const mid = wide / 2
  for (const side of [-1, 1]) {
    line(ink, mid, 2, mid + side * 36, 26, 4)
    line(iron.dark, mid, 2, mid + side * 36, 26, 2)
  }
  // The drum, black with old smoke.
  d(ink, mid - 13, 14, 26, 36)
  d('#17193a', mid - 12, 15, 24, 34)
  d('#262a4c', mid - 12, 15, 7, 34)
  d('#3a3656', mid - 10, 17, 2, 28)
  d('#605878', mid + 7, 20, 1, 12)
  d(ink, 2, 25, wide - 4, 9)
  d(iron.dark, 3, 26, wide - 6, 7)
  d(iron.face, 3, 26, wide - 6, 3)
  d(iron.light, 3, 26, wide - 6, 1)
  for (let n = 0; n < 6; n++) {
    const x = 9 + n * 13
    d(ink, x - 4, 33, 9, 12)
    d('#241f45', x - 3, 34, 7, 9)
    d('#3a3656', x - 3, 34, 2, 9)
    d(iron.face, x - 4, 33, 9, 2)
    disk(ink, x, 45, 3, 2)
  }
  // The foot: a square frame with nothing in it.
  d(ink, mid - 10, 48, 20, 18)
  d(iron.face, mid - 9, 48, 18, 17)
  d('#0a0b1a', mid - 7, 49, 14, 14)
  d(iron.light, mid - 9, 48, 18, 1)
})

// Seconds from one lamp to the next, and until the last light has gone out of one.
const [apart, fades] = [0.09, 2.2]
const kind = {
  layer: -4,
  start(it) {
    it.rung = -99
    it.voice = null
    it.from = 1
  },
  hear(it, w, call) {
    if (!(call.voice in tones)) return
    if (w.time - it.rung > 0.6) w.noise('glass-note', it.x, it.y - 30, { note: call.note, volume: 0.35 })
    Object.assign(it, { rung: w.time, voice: call.voice, from: call.x < it.x ? 1 : -1 })
  },
  light: (it, w) => (w.meets(it, it.burns) ? { x: it.x, y: it.y - 34, radius: 300 } : null),
  paint(it, b, w) {
    chain(b, it.x, it.y - tall - it.long * size + 4, it.y - tall + 4)
    body(b.ctx, it.x, it.y)
    if (w.meets(it, it.burns)) burn(it, b, w)
    const past = w.time - it.rung
    if (past > fades + 6 * apart) return
    const { lit, glow } = tones[it.voice]
    const [left, top] = [it.x - wide / 2, it.y - tall]
    let whole = 0
    for (let n = 0; n < 6; n++) {
      const late = w.reduced ? 0 : (it.from > 0 ? n : 5 - n) * apart
      const share = past < late ? 0 : Math.max(0, 1 - (past - late) / fades)
      whole += share / 6
      const high = Math.ceil(9 * share)
      if (!high) continue
      const x = left + 9 + n * 13
      b.d(lit[1], x - 3, top + 43 - high, 7, high)
      b.d(lit[3], x - 3, top + 43 - high, 2, high)
      emit(b.ctx, x, top + 40, 26, glow, 0.8 * share)
    }
    // The drum takes it up from below, behind the ring of iron.
    const full = R(33 * whole)
    for (const [from, to] of [
      [15, 24],
      [35, 48],
    ]) {
      const first = Math.max(from, 48 - full)
      if (first >= to) continue
      b.d(tones[it.voice].dull[2], it.x - 12, top + first, 24, to - first)
      b.d(lit[0], it.x - 9, top + first, 15, to - first)
      b.d(lit[1], it.x - 10, top + first, 2, to - first)
      b.d(lit[2], it.x - 2, top + first, 4, to - first)
    }
    emit(b.ctx, it.x, top + 34, 110, glow, 0.7 * whole)
  },
}

// Six flames in front, and the drum gives back what all of them give it.
function burn(it, b, w) {
  const [left, top] = [it.x - wide / 2, it.y - tall]
  for (const [y, h] of [
    [15, 10],
    [35, 13],
  ]) {
    b.d('#ed965b', it.x - 12, top + y, 24, h)
    b.d('#ffcc87', it.x - 10, top + y, 17, h)
    b.d('#fff3bb', it.x - 7, top + y, 5, h)
  }
  for (let n = 0; n < 6; n++) {
    const x = left + 9 + n * 13
    const high = 7 + (w.reduced ? 0 : R(Math.sin(w.time * 5 + n * 2)))
    b.d('#ffcc87', x - 3, top + 43 - high, 7, high)
    b.d('#fff3bb', x - 1, top + 44 - high, 3, high - 2)
    emit(b.ctx, x, top + 40, 34, 0xffcc87, 0.8)
  }
  emit(b.ctx, it.x, top + 32, 300, 0xffb45e, 1.1)
}

/** Its square is the one its foot is in, `long` squares of chain hold it, and with `burns` it is whole. */
export const sun = (options) => ({ kind, w: wide, h: tall, free: true, ...options })
