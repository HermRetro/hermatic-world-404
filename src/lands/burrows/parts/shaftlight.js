import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { speck } from '../../kit/paint/raster.js'
import { smooth } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'

// The light that falls down the hare's shaft: a beam that widens and thins out on its way, and a pool of it on the
// floor. By day it is cold and pale, at night there is only what the moon can spare.
const R = Math.round
const S = Math.sin
const [high, wide] = [248, 232]
// Every tone lies over the wall in a chequer of dots, so that no edge of the light is ever a line.
const order = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const dots = (x, y) => (order[(x & 3) + 4 * (y & 3)] + 0.5) / 16

// So far down it is still between the walls of the shaft. On this stretch around its end the light opens into rays.
const neck = 60
const [narrow, open] = [16, 96]

/** How much light there is at a place of the beam, from 0 to 1; (0, 0) is the middle of its upper end. */
function beamAt(u, v) {
  const s = Math.max(0, v - neck) / (high - neck)
  const half = 40 + 52 * s + 3 * S(v * 0.05)
  const side = Math.max(0, 1 - Math.abs(u + 6 * s) / half)
  // Grass over the hole combs it into rays.
  const rays = 0.82 + 0.18 * S((u / half) * 9 + 1) + 0.1 * S((u / half) * 23)
  const beam = 0.8 * Math.min(1, side * 3.4) * rays * (1 - s) ** 1.2
  // In the shaft itself there is nothing but light, a little less of it along the walls.
  const walls = Math.max(0, Math.min(1, (38 - Math.abs(u + 8)) / 16))
  const full = (1.02 - (0.22 * v) / neck) * (0.55 + 0.45 * walls) * (0.75 + 0.25 * rays)
  const much = smooth((v - narrow) / (open - narrow))
  return full * (1 - much) * Math.min(1, side * 8) + beam * much
}

/** Where there is air behind the beam, two pixels from any rock, so that the lit edge of the earth stays in front. */
function airOf(w, left, top) {
  const solid = new Uint8Array(wide * high)
  for (let y = 0; y < high; y++)
    for (let x = 0; x < wide; x++)
      if (w.plane.filled(left + x, top + y, top + y + 1)) solid[y * wide + x] = 1
  return (x, y) => {
    for (const [u, v] of around)
      if (solid[Math.max(0, Math.min(high - 1, y + v)) * wide + x + u]) return false
    return true
  }
}
const around = [[0, 0], [-2, 0], [2, 0], [0, -2], [0, 2]] // prettier-ignore

function beam(tones, air) {
  const image = canvas(wide, high)
  const { d } = brush(image.getContext('2d'))
  for (let y = 0; y < high; y++)
    for (let x = 3; x < wide - 3; x++) {
      const much = beamAt(x - wide / 2, y) * tones.length
      const n = Math.floor(much + dots(x, y))
      if (n > 0 && air(x, y)) d(tones[Math.min(tones.length, n) - 1], x, y, 1, 1)
    }
  return image
}
const day = ['#5f97a566', '#7fb6bdaa', '#a3cfcddd', '#c3dfd9', '#dfeee0']
const night = ['#3a5f8a44', '#4f7aa066', '#5f8bae88', '#40648f', '#5a84ab']

/** The floor in the light, in columns from the left end of the pool. */
function pool(floor, tones) {
  const from = Math.min(...floor)
  const image = canvas(floor.length, Math.max(...floor) - from + 12)
  const { d } = brush(image.getContext('2d'))
  for (const [x, y] of floor.entries()) {
    const much = Math.min(1, (1 - Math.abs((2 * x) / floor.length - 1)) * 2.4)
    for (let v = 0; v < 10; v++)
      if (much * (1.15 - v * 0.1) > dots(x, v + y))
        d(tones[v < 2 ? 0 : v < 5 ? 1 : 2], x, y - from + v, 1, 1)
  }
  return { image, from }
}

// Two ears as high as a house, for somebody who sits still beside the hare.
const ears = [
  [-19, 26, 96, -7],
  [13, 24, 104, 9],
]
function shadow({ d }, x, y, much, t) {
  const tone = '#1f2f4a' + (much > 0.66 ? 'a0' : much > 0.33 ? '66' : '33')
  for (let v = 0; v < 44; v++) {
    const half = 34 * Math.sqrt(1 - ((v - 40) / 42) ** 2)
    d(tone, x - half, y - 60 + v, 2 * half, 1)
  }
  for (const [u, , long, lean] of ears)
    for (let v = 0; v < long; v++) {
      const s = v / long
      const half = 11 * Math.sqrt(Math.max(0, 1 - (2 * s - 0.9) ** 2 / 1.25))
      // One of them turns a little, towards what he hears.
      const turn = u > 0 ? 5 * smooth(S(t * 0.7) * 2 - 1) : 0
      d(tone, x + u + (lean + turn) * s * s * 2 - half, y - 60 - v, 2 * half, 1)
    }
}

const kind = {
  layer: -6,
  start(it, w) {
    it.floor = null
    it.ears = it.sat = 0
  },
  step(it, w, dt) {
    it.floor ??= Array.from({ length: it.w }, (_, n) => {
      const x = it.x - it.w / 2 + n
      let y = it.y - 40
      while (y < it.y + 40 && !w.plane.filled(x, y, y + 1)) y++
      return y
    })
    const h = w.hero
    const beside = Math.abs(h.x - it.x) < 110 && Math.abs(h.y - it.y) < 60
    it.sat = beside && w.quiet >= 1 ? it.sat + dt : 0
    // It is there for a while and then the grass has closed again, however long she goes on sitting.
    const goal = it.sat > 2.5 && it.sat < 12 ? 1 : 0
    it.ears =
      w.reduced && it.ears !== goal ? toward(it.ears, goal, dt) : toward(it.ears, goal, dt * 0.45)
  },
  light: (it, w) => ({ x: it.x, y: it.y - 30, radius: 100 - 40 * dark(w), hot: false }),
  paint(it, b, w, t) {
    const { ctx } = b
    const [x, y] = [R(it.x), R(it.y) - high + 4]
    const n = dark(w)
    if (!it.beams) {
      const air = airOf(w, x - wide / 2, y)
      it.beams = [beam(day, air), beam(night, air)]
    }
    const before = ctx.globalAlpha
    for (const [image, much] of /** @type {[any, number][]} */ ([[it.beams[0], 1 - n], [it.beams[1], n]])) {
      if (much <= 0.02) continue
      ctx.globalAlpha = before * much
      ctx.drawImage(image, x - wide / 2, y)
    } // prettier-ignore
    ctx.globalAlpha = before
    if (it.ears > 0.02) shadow(b, x + 4, R(it.y), it.ears, w.reduced ? 0 : t)
    if (it.floor) {
      it.pools ??= [pool(it.floor, ['#f4fbee', '#c3dfd9', '#7fb6bd']), pool(it.floor, ['#a9c8dd', '#6b93b3', '#4f7aa0'])]
      for (const [k, { image, from }] of it.pools.entries()) {
        ctx.globalAlpha = before * (k ? n : 1 - n)
        if (ctx.globalAlpha > 0.02) ctx.drawImage(image, x - it.w / 2, from)
      }
      ctx.globalAlpha = before
    } // prettier-ignore
    // Seeds and dust come down in it and never seem to arrive.
    for (let k = 0; k < 16; k++) {
      const fall =
        neck +
        ((speck(k, 1, 3) * high + (w.reduced ? 0 : t * (5 + 6 * speck(k, 2, 3)))) % (high - neck - 14))
      const u = (speck(k, 3, 3) - 0.5) * fall * 0.7 + 5 * S(t * 0.6 + k)
      b.d(n > 0.6 ? '#a9c8dd' : '#ffffff', x + u, y + 8 + fall, 1, k % 5 ? 1 : 2)
    }
    emit(ctx, x, y + 40, 90, 0xbfe4e0, 0.5 * (1 - 0.6 * n))
    emit(ctx, x, R(it.y) - 14, 110, 0xbfe4e0, 0.75 * (1 - 0.6 * n))
  },
}
const dark = (w) => w.sky.at(w.hero.x).night

/**
 * Daylight down a shaft. Its square is the middle of the pool, `wide` pixels across.
 * @param {{ wide?: number, [more: string]: any }} [options]
 */
export const shaftlight = ({ wide: across = 176, ...more } = {}) => ({
  kind,
  w: across,
  h: high,
  ...more,
})
