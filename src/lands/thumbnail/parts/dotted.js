import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'

// Whoever lives here obeys the law of the land as well: without light on it a thing is a few squares and no more.

/** For `first` of a kind: E is for whatever else is there before it is for this. */
export const last = () => -24

/** The side of one dot of a small thing in the dark. */
export const dot = 8
const R = Math.round

/** Whether there is light where a thing stands, so that it is as it was drawn. The old view has no dots. */
export const clear = (w, it, up = 6) => !!w.inHandheld || w.plane.pageAt(it.x, it.y - up) === 'now'

// How much of a dot is drawn.
function filled(data, wide, from, to) {
  let n = 0
  for (let y = from[1]; y < to[1]; y++)
    for (let x = from[0]; x < to[0]; x++) if (data[(y * wide + x) * 4 + 3] >= 128) n++
  return n / ((to[0] - from[0]) * (to[1] - from[1]))
}

// The mean of what was drawn there, without the dark line round it.
function mean(data, wide, from, to) {
  const sum = [0, 0, 0]
  let bright = 0
  for (let y = from[1]; y < to[1]; y++)
    for (let x = from[0]; x < to[0]; x++) {
      const i = (y * wide + x) * 4
      if (data[i + 3] < 128) continue
      if (data[i] + data[i + 1] + data[i + 2] < 130) continue
      bright++
      for (const n of [0, 1, 2]) sum[n] += data[i + n]
    }
  return bright ? 'rgb(' + sum.map((one) => R(one / bright)).join(',') + ')' : '#2a2542'
}

/**
 * A drawing that is made once, as it was drawn and in dots. `paint(b)` works in its own pixels with the middle
 * of its foot at (w / 2, h). Answers `(ctx, x, y, sharp)`.
 */
export function dotted(w, h, paint, n = dot) {
  let images = null
  const make = () => {
    const [fine, coarse] = [canvas(w, h), canvas(w, h)]
    paint(brush(fine.getContext('2d'), 71))
    const { data } = fine.getContext('2d').getImageData(0, 0, w, h)
    const ctx = coarse.getContext('2d')
    // Dots are counted from the ground upwards and from the middle outwards.
    for (let y = h; y > 0; y -= n) {
      const line = []
      for (let x = (w >> 1) % n ? ((w >> 1) % n) - n : 0; x < w; x += n) {
        const [from, to] = [
          [Math.max(0, x), Math.max(0, y - n)],
          [Math.min(w, x + n), y],
        ]
        line.push({ x, from, to, part: filled(data, w, from, to) })
      }
      // A foot too narrow for a dot has one all the same, or the rest of the thing would float.
      const most = Math.max(...line.map((one) => one.part))
      const least = y === h && most > 0 ? Math.min(0.4, most) : 0.4
      const foot = line.find((one) => one.part === most)
      for (const one of line) {
        if (one.part < least || (most < 0.4 && one !== foot)) continue
        ctx.fillStyle = mean(data, w, one.from, one.to)
        ctx.fillRect(one.x, y - n, n, n)
      }
    }
    return [coarse, fine]
  }
  return (ctx, x, y, sharp) => {
    images ??= make()
    ctx.drawImage(images[Number(!!sharp)], R(x - w / 2), R(y - h))
  }
}

/** The kind of something that only stands there. `live` draws what moves on it, as long as there is light. */
export const scenery = ({ w, h, paint, layer = -2, live = null, n = dot }) => {
  const draw = dotted(w, h, paint, n)
  return {
    layer,
    paint(it, b, world, t) {
      const sharp = clear(world, it)
      draw(b.ctx, it.x, it.y, sharp)
      if (sharp) live?.(it, b, world, t)
    },
  }
}

/** Some dots by hand: rows of signs, the lowest on the ground, `tones` what each sign is. */
export function squares(b, rows, tones, x, y, dir = 1, n = dot) {
  const wide = rows[0].length
  const left = R(x / 4) * 4 - ((wide * n) >> 1)
  for (const [v, row] of rows.entries())
    for (let u = 0; u < wide; u++) {
      const tone = tones[row[dir > 0 ? u : wide - 1 - u]]
      if (tone) b.d(tone, left + u * n, R(y) - (rows.length - v) * n, n, n)
    }
}

/** A thing that cannot be made out at all without light, neither seen nor read. */
export const inLight = (thing) => ({
  ...thing,
  kind: {
    ...thing.kind,
    step: (it, w, dt) => clear(w, it) && thing.kind.step?.(it, w, dt),
    paint: (it, b, w, t) => clear(w, it) && thing.kind.paint(it, b, w, t),
  },
})

/**
 * An animal of the kit as the land has it: in light it is one, in the dark a few squares that do the same.
 * `steps` are one or two pictures of it for `squares`, of which it takes turns while it moves. `roost(it)` says
 * where they hang from the roof, one square each, or nothing while they fly.
 */
export function inDots(animal, steps, tones, { up = 6, n = dot, roost = null } = {}) {
  const { kind } = animal
  const only = (hook) => hook && ((it, b, w, t) => clear(w, it, up) && hook(it, b, w, t))
  return {
    ...animal,
    kind: {
      first: last,
      ...kind,
      paint(it, b, w, t) {
        if (it.away) return
        if (clear(w, it, up)) return kind.paint?.(it, b, w, t)
        const hung = roost?.(it)
        if (hung) return hung.forEach((one) => b.d(tones.a, R(one.x / 4) * 4 - n / 2, one.y + 1, n, n))
        const at = Math.floor((R(it.x) + R(it.y)) / 12)
        squares(b, steps[Math.abs(at) % steps.length], tones, it.x, it.y, it.dir || 1, n)
      },
      ...(kind.near && { near: only(kind.near) }),
      ...(kind.over && { over: only(kind.over) }),
    },
  }
}
