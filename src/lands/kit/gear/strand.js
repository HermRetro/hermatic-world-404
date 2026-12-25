import { clamp } from '@hermretro/hermatic-engine/core/math'
import { ink } from '../../../art/brush.js'

// The cable as the eye sees it: a chain of points that sags, swings after her
// and lies down on the ground. Nothing in the rules depends on it.
const links = 18
export function strand(w) {
  const x = new Float32Array(links + 1)
  const y = new Float32Array(links + 1)
  const px = new Float32Array(links + 1)
  const py = new Float32Array(links + 1)
  let fresh = true
  let thrown = null
  let bow = 0
  const self = { long: 0, throw: toss, hang, stretch, paint, light, shift }

  // The plug takes a few steps to arrive. She is held at once.
  function toss(it, h) {
    thrown = w.reduced ? null : { at: w.ticks, x: h.x + h.dir * 6, y: h.y - 30 }
    fresh = true
  }

  function shift(dx) {
    for (let i = 0; i <= links; i++) {
      x[i] += dx
      px[i] += dx
    }
    if (thrown) thrown.x += dx
  }

  function lay(ax, ay, bx, by) {
    for (let i = 0; i <= links; i++) {
      x[i] = px[i] = ax + ((bx - ax) * i) / links
      y[i] = py[i] = ay + ((by - ay) * i) / links
    }
    fresh = false
  }

  function arrive(ax, ay) {
    if (!thrown) return [ax, ay]
    const u = Math.min(1, (w.ticks - thrown.at) / 9)
    const at = [thrown.x + (ax - thrown.x) * u, thrown.y + (ay - thrown.y) * u]
    if (u === 1) thrown = null
    return at
  }

  // Tight under her weight, and only bent a little by its own way through the air.
  function stretch(mx, my, bx, by, h) {
    const [ax, ay] = arrive(mx, my)
    const far = Math.hypot(bx - ax, by - ay) || 1
    const ux = (by - ay) / far
    const uy = (ax - bx) / far
    const goal = w.reduced ? 0 : clamp(-(h.vx * ux + h.vy * uy) / 70, -7, 7)
    bow += (goal - bow) * 0.2
    lay(ax, ay, bx, by)
    for (let i = 1; i < links; i++) {
      const out = bow * Math.sin((i / links) * Math.PI)
      px[i] = x[i] += ux * out
      py[i] = y[i] += uy * out
    }
    self.long = far
  }

  function hang(mx, my, bx, by, ticks, total) {
    const [ax, ay] = arrive(mx, my)
    if (
      fresh ||
      Math.hypot(x[0] - ax, y[0] - ay) > 60 ||
      Math.hypot(x[links] - bx, y[links] - by) > 90
    ) {
      lay(ax, ay, bx, by)
      ticks = 160
    }
    const part = total / links
    for (let n = 0; n < ticks; n += 2) {
      for (let i = 1; i < links; i++) {
        const vx = (x[i] - px[i]) * 0.975
        const vy = (y[i] - py[i]) * 0.975
        px[i] = x[i]
        py[i] = y[i]
        x[i] += vx
        y[i] += vy + 0.16
      }
      x[0] = ax
      y[0] = ay
      x[links] = bx
      y[links] = by
      for (let k = 0; k < 9; k++) tie(part)
      for (let i = 1; i < links; i++) rest(i)
    }
    x[0] = ax
    y[0] = ay
    x[links] = bx
    y[links] = by
    self.long = total
  }

  function tie(part) {
    for (let i = 0; i < links; i++) {
      const dx = x[i + 1] - x[i]
      const dy = y[i + 1] - y[i]
      const far = Math.hypot(dx, dy) || 1
      const off = (far - part) / far
      const a = i === 0 ? 0 : i === links - 1 ? 1 : 0.5
      const b = i === links - 1 ? 0 : i === 0 ? 1 : 0.5
      x[i] += dx * off * a
      y[i] += dy * off * a
      x[i + 1] -= dx * off * b
      y[i + 1] -= dy * off * b
    }
  }

  // Points that sank into the ground come up again and drag.
  function rest(i) {
    const u = Math.round(x[i])
    const v = Math.round(y[i])
    let n = 0
    while (n < 7 && w.plane.filled(u, v - n, v - n + 1)) n++
    if (!n) return
    if (n < 7) {
      y[i] = v - n
      px[i] = x[i] - (x[i] - px[i]) * 0.4
      py[i] = y[i]
    } else {
      x[i] = px[i]
      y[i] = py[i]
    }
  }

  function paint(b) {
    for (let i = 0; i < links; i++) b.line(ink, x[i] - 1, y[i] - 1, x[i + 1] - 1, y[i + 1] - 1, 3)
    for (let i = 0; i < links; i++) b.line(i % 4 ? '#ffffff' : '#c3bfd6', x[i], y[i], x[i + 1], y[i + 1])
  }

  function light(b, along, back, tones, size) {
    const [core, halo] = tones
    const u = clamp((back ? self.long - along : along) / self.long, 0, 1) * links
    const i = Math.min(links - 1, Math.floor(u))
    const lx = Math.round(x[i] + (x[i + 1] - x[i]) * (u - i))
    const ly = Math.round(y[i] + (y[i + 1] - y[i]) * (u - i))
    const r = size >> 1
    b.d(halo, lx - r, ly - r, size + 1, size + 1)
    b.d(core, lx - r + 1, ly - r + 1, Math.max(1, size - 1), Math.max(1, size - 1))
  }
  return self
}
