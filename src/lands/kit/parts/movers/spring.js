import { ink, peach, cream } from '../../../../art/brush.js'
import { defaultMovement } from '@hermretro/hermatic-engine/physics/collision'
import { size } from '../../tiles.js'
import { bar, spring as settle } from '../machinery.js'
import { renamed } from '../../renamed.js'

const R = Math.round

const drawSpring = {
  mushroom(b, x, y, flat) {
    const top = y - 26 + flat * 1.2
    b.d(ink, x - 5, top + 8, 11, y - top - 8)
    b.d('#3d8c86', x - 4, top + 8, 9, y - top - 8)
    b.d('#8fe3c8', x - 4, top + 8, 3, y - top - 9)
    b.d(ink, x - 7, y - 2, 15, 2)
    const wide = 21 + flat
    const deep = Math.max(4, 11 - flat * 0.7)
    const half = (n) => R(wide * Math.sqrt(1 - ((deep - n) / (deep + 1)) ** 2))
    for (let n = 0; n <= deep; n++) b.d(ink, x - half(n) - 1, top + n - 1, 2 * half(n) + 3, 3)
    for (let n = 0; n <= deep; n++) {
      const u = half(n)
      b.d(n < deep * 0.6 ? '#4bb39b' : '#25747b', x - u, top + n, 2 * u + 1, 1)
      if (n < deep * 0.35) b.d('#8fe3c8', x - u + 1, top + n, u * 1.5, 1)
    }
    b.d('#c9fff0', x - wide * 0.45, top, wide * 0.8, 1)
    for (const [u, v] of [
      [-13, 5],
      [-5, 3],
      [5, 4],
      [13, 6],
    ])
      b.d('#fff3bb', x + u, top + Math.min(v, deep - 1), 4, 2)
    b.d('#174d5c', x - wide + 4, top + deep, wide * 2 - 7, 2)
  },
  drum(b, x, y, flat) {
    const top = y - 20
    b.d(ink, x - 20, top, 41, 20)
    b.d('#6e3345', x - 19, top + 3, 39, 16)
    b.d('#a45658', x - 19, top + 3, 24, 16)
    b.d('#c75b55', x - 17, top + 3, 5, 16)
    for (let n = 0; n < 5; n++) {
      bar(b, '#efc49a', x - 18 + n * 8, top + 4, x - 14 + n * 8, top + 16)
      bar(b, '#efc49a', x - 14 + n * 8, top + 16, x - 10 + n * 8, top + 4)
    }
    for (const v of [1, 16]) {
      b.d(ink, x - 21, top + v - 1, 43, 5)
      b.d('#c9744c', x - 20, top + v, 41, 3)
      b.d(peach, x - 20, top + v, 41, 1)
    }
    b.d('#fff3bb', x - 18, top - 1 + (flat ? 1 : 0), 37, 2)
    if (flat) b.d('#c9a58c', x - 10 - flat, top + flat * 0.6, 21 + flat * 2, 2)
  },
  mattress(b, x, y, flat) {
    const top = y - 15 + flat * 0.8
    for (const u of [-23, 19]) b.d(ink, x + u, y - 6, 5, 6)
    b.d(ink, x - 26, y - 8, 53, 5)
    b.d('#9f514b', x - 25, y - 7, 51, 3)
    b.d(ink, x - 25, top, 51, y - top - 6)
    b.d(ink, x - 26, top + 2, 53, y - top - 9)
    b.d('#77708c', x - 24, top + 1, 49, y - top - 8)
    b.d('#c9b3b8', x - 24, top + 1, 49, Math.max(2, (y - top) * 0.32))
    b.d('#fff3bb', x - 24, top + 1, 46, 1)
    for (let u = -20; u < 22; u += 8) {
      b.d('#a45658', x + u, top + 1, 2, y - top - 8)
      b.d('#555073', x + u + 4, top + 4, 2, 1)
    }
  },
  coil(b, x, y, flat) {
    const top = y - 24 + flat
    b.d(ink, x - 15, y - 5, 31, 5)
    b.d('#656985', x - 14, y - 4, 29, 3)
    b.d('#efc49a', x - 14, y - 4, 27, 1)
    // Fewer pixels between the turns the farther it is pressed.
    const turns = 4
    const step = (y - top - 11) / turns
    for (let n = 0; n < turns; n++) {
      const v = top + 7 + n * step
      bar(b, ink, x - 10, v + step - 1, x + 9, v - 1, 4)
      bar(b, '#454a68', x - 9, v + step * 0.7, x + 8, v + step * 0.4, 1)
      bar(b, '#928a9c', x - 9, v + step, x + 9, v, 2)
      b.d('#efc49a', x + 4, v, 5, 1)
    }
    b.d(ink, x - 17, top - 1, 35, 9)
    b.d('#9b4c40', x - 16, top, 33, 7)
    b.d('#c9744c', x - 16, top, 33, 5)
    b.d('#ef9954', x - 16, top + 1, 24, 2)
    b.d(cream, x - 16, top, 33, 1)
    for (const u of [-13, 11]) b.d(ink, x + u, top + 3, 2, 2)
  },
}
// How high each of them is, how wide it catches her and how far it gives.
const springs = {
  mushroom: { tall: 26, wide: 44, give: 9, dust: ['#8fe3c8', '#fff3bb'] },
  drum: { tall: 20, wide: 40, give: 4, dust: ['#efc49a', '#77708c'] },
  mattress: { tall: 14, wide: 52, give: 6, dust: ['#c9b3b8', '#77708c'] },
  coil: { tall: 24, wide: 34, give: 9, dust: ['#efc49a'] },
}

const springKind = {
  grip: 1,
  start(it) {
    it.flat = it.flatV = it.held = 0
  },
  box: (it) => ({
    left: it.x - it.w / 2,
    top: it.y - it.h,
    right: it.x + it.w / 2,
    bottom: it.y,
    ledge: true,
  }),
  push(it, w, h, input) {
    // Holding Down she can sit on it.
    if (h.ground !== it || input.down || h.low) {
      it.held = 0
      return
    }
    if (++it.held < 7) return
    it.held = 0
    fling(it, w, h, 1)
    h.ground = null
    h.coyote = h.buffer = 0
    h.flung = true
  },
  step(it, w, dt) {
    for (const other of w.awake)
      if (other.under === it && 'vy' in other && other.weight < 3) {
        other.under = null
        fling(it, w, other, 0.8 / Math.sqrt(Math.max(1, other.weight)))
      }
    const goal = it.held || w.load(it) ? it.give : 0
    settle(it, 'flat', goal, dt, goal ? 900 : 420, goal ? 40 : 9)
  },
  paint(it, b, w) {
    const flat = R(Math.max(w.reduced ? 0 : -4, Math.min(it.give, it.flat)))
    drawSpring[it.look](b, it.x, it.y, flat)
  },
}

function fling(it, w, body, part) {
  body.vy = -Math.sqrt(2 * defaultMovement.gravity * it.power * size) * part
  it.flat = it.give
  it.flatV = 0
  w.call('pop', it.x, it.y - it.h, it, 180)
  if (it.note !== undefined) w.play(it, it.note, { name: it.voice })
  w.puff({ x: it.x, y: it.y - it.h, wide: it.w / 3, vy: -30, count: 7, colors: springs[it.look].dust })
  it.then?.(w, it, body)
}

/**
 * Something that bounces her, and crates and stones a little lower. Holding Down she can
 * sit on it. She can walk past in front of it and has to jump on.
 *
 * - `power` squares it throws her above itself
 * - `look` 'mushroom', 'drum', 'mattress', 'coil'
 * - `note` it sounds this step of the scale as well, 0 and up; `voice` says with what: 'bell' or another
 *   name `w.play` knows, and whoever listens for that name hears it
 * - `then(w, it, body)` what happens when it has thrown somebody
 *
 * @param {any} [options]
 */
export function spring({ power = 6, look = 'mushroom', voice = 'bell', ...more } = {}) {
  renamed('spring', more, { style: 'look' })
  const { tall, wide, give } = springs[look]
  return { kind: springKind, power, look, voice, give, w: wide, h: tall, ...more }
}
