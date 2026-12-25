import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { brush, ink, rose, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { speck } from '../../paint/raster.js'
import { ride, board } from '../../ride.js'
import { fill, seam } from './hole.js'

const R = Math.round

const large = 80

// A piece of a landmark nobody has painted yet: a wall with a lit window.
function wall(b) {
  const { d } = b
  d('#463148', 0, 0, large, large)
  for (let j = 0; j < 10; j++) {
    const y = j * 8
    d('#191934', 0, y + 7, large, 1)
    for (let i = 0; i < 6; i++) {
      const x = i * 16 - (j % 2 ? 8 : 0)
      const chance = speck(i, j, 95)
      if (chance < 0.2) d('#30243c', x, y, 15, 7)
      d(chance > 0.45 ? '#ad6059' : '#714052', x, y, 15, 1)
      d('#191934', x + 15, y, 1, 8)
    }
  }
  d(ink, 24, 20, 32, 42)
  d(rose, 25, 21, 30, 40)
  d(ink, 28, 24, 24, 34)
  d('#ffb45c', 29, 25, 22, 32)
  d('#ffe2a0', 29, 25, 9, 14)
  d('#ffcc87', 42, 25, 8, 12)
  d(rose, 39, 25, 2, 32)
  d(rose, 29, 40, 22, 2)
  d(peach, 22, 61, 36, 2)
  d(ink, 22, 63, 36, 1)
}

const bigArt = {
  w: large,
  h: large,
  seat: { y: large },
  stance: 'stand',
  oneway: true,
  clings: true,
  bore: null,
  word: 'Ride',
  layer: -1,
  run: 'tile-slide',
  stride: 48,
  arrive: (it) => (it.closing = 0),
  // Its way home, a stitch at a time.
  live(it, b, w) {
    if (it.done) return
    const { line } = it
    const from = Math.max(0, it.s - 260)
    for (let s = Math.ceil(from / 24) * 24; s < Math.min(line.length, it.s + 420); s += 24) {
      const { x, y } = line.at(s)
      if (Math.abs(x - it.x) < 40 && Math.abs(y - 40 - (it.y - 40)) < 40) continue
      const lit = !w.reduced && Math.floor(w.time * 2 - s / 24) % 6 === 0
      b.d(lit ? cream : '#d9a24e', x - 2, y - large / 2, 5, 1)
    }
  },
}
const rides = ride(bigArt)({}).kind

const heavy = {
  ...rides,
  always: true,
  start(it, w) {
    rides.start(it, w)
    it.closing = null
    it.done = w.kept(it)
    if (it.done) settleIn(it, w)
  },
  step(it, w, dt) {
    if (it.done) {
      ;[it.x, it.y] = [it.home.x, it.home.y]
      return
    }
    if (it.closing === null || it.trip?.phase === 'go') return rides.step(it, w, dt)
    // The last bit it does alone, once she has stepped off.
    const { x, y } = it.line.at(it.line.length)
    it.closing = Math.min(1, it.closing + dt / 0.8)
    const u = it.closing * it.closing
    it.x = x + (it.home.x - x) * u
    it.y = y + (it.home.y - y) * u
    if (it.closing < 1) return
    it.done = true
    w.keep(it)
    if (it.sets) w.set(it.land, it.sets, true, true)
    settleIn(it, w)
    w.shake = w.reduced ? 0 : 0.25
    w.call('thud', it.x, it.y, it, 320)
    fill(it, w, null)
    w.event ??= 'square'
  },
  box(it) {
    if (it.trip || it.done || it.closing !== null) return null
    return { left: R(it.x) - 40, right: R(it.x) + 40, top: R(it.y) - large, bottom: R(it.y) }
  },
  mark: (it) => (it.trip || it.done ? null : 'left'),
  prompt: (it, w) => (!it.trip && !it.done && w.hero.ground === it ? 'Ride' : null),
  use: (it, w, h) => board(it, w, h, 0),
  paint(it, b, w) {
    const x = R(it.x) - 40
    const y = R(it.y) - large
    if (!it.image) {
      it.image = canvas(large, large)
      ;(it.face ?? wall)(brush(it.image.getContext('2d')), large, large)
    }
    if (!it.done) b.d(ink, x - 2, y - 2, large + 4, large + 4)
    b.ctx.drawImage(it.image, x, y)
    if (it.done) return seam(it, b, w, x, y, large)
    b.d(peach, x, y, large, 1)
    b.d(cream, x + 6, y, 14, 1)
    // Cut clean on every side: the page itself shows along the edge.
    b.d('#e9e4d4', x - 1, y + 3, 1, large - 4)
    b.d('#b9b4b0', x + large, y + 3, 1, large - 4)
    emit(b.ctx, it.x, it.y - 40, 64, gold, 0.45)
  },
}

function settleIn(it, w) {
  for (const part of it.parts) w.remove(part)
  it.at ??= -99
  it.x = it.home.x
  it.y = it.home.y
}

/**
 * One of the big squares, five by five, cut out of a landmark. It stands heavily where it fell and
 * can be climbed or stood on. With E she rides on it, and it slides back to where it was cut from,
 * straight through everything between, for good.
 *
 *   b: big({ id: 'lighthouse', to: { trail: '', x: 9310 }, home: { x: 9344, y: 180 } })
 *
 * - `to` how it travels, written as for every ride (see ride.js): the last place is where she steps off
 * - `home` `{ x, y }`, the middle of the lower edge of the hole in the landmark, in world pixels
 * - `face(b, w, h)` paints its 80 by 80 pixels; `(0, 0)` is the upper left corner
 * - `sets` a signal kept once it is home
 */
export const big = (own) => ({ kind: heavy, w: large, h: large, size: large, ...own })
