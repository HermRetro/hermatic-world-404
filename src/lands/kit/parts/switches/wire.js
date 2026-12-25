import { ink, peach } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { sheet, rope } from '../movers/machinery.js'
import { toward } from '../../numbers.js'
import { renamed } from '../../renamed.js'

const mint = '#86ffdc'

const wireLooks = {
  cable(b, cut) {
    for (const [x0, y0, x1, y1] of cut) {
      const [w, h] = [Math.abs(x1 - x0), Math.abs(y1 - y0)]
      const [x, y] = [Math.min(x0, x1), Math.min(y0, y1)]
      b.d(ink, x - 1, y - 1, w + 4, h + 4)
      b.d('#454a68', x, y, w + 2, h + 2)
      b.d('#77708c', x, y, w + 1, h ? h + 1 : 1)
      // Clips hold it to the wall.
      const long = Math.max(w, h)
      for (let n = 14; n < long; n += 34) {
        const [u, v] = w ? [x + n, y - 2] : [x - 2, y + n]
        b.d(ink, u - 1, v - 1, w ? 6 : 8, w ? 8 : 6)
        b.d('#656985', u, v, w ? 4 : 6, w ? 6 : 4)
        b.d('#efc49a', u, v, w ? 4 : 6, 1)
      }
    }
  },
  pipe(b, cut) {
    for (const [x0, y0, x1, y1] of cut) {
      const [w, h] = [Math.abs(x1 - x0), Math.abs(y1 - y0)]
      const [x, y] = [Math.min(x0, x1) - 3, Math.min(y0, y1) - 3]
      b.d(ink, x - 1, y - 1, w + 10, h + 10)
      b.d('#713a43', x, y, w + 8, h + 8)
      b.d('#c87250', x, y, w ? w + 8 : 5, w ? 5 : h + 8)
      b.d('#ffc383', x + 1, y + 1, w ? w + 6 : 1, w ? 1 : h + 6)
      const long = Math.max(w, h)
      for (let n = 20; n < long - 8; n += 48) {
        const [u, v] = w ? [x + n, y - 2] : [x - 2, y + n]
        b.d(ink, u - 1, v - 1, w ? 8 : 14, w ? 14 : 8)
        b.d('#b06053', u, v, w ? 6 : 12, w ? 12 : 6)
        b.d('#ffc383', u, v, w ? 6 : 12, 1)
      }
    }
    for (const [x, y] of joints(cut)) {
      b.d(ink, x - 6, y - 6, 14, 14)
      b.d('#9b4c40', x - 5, y - 5, 12, 12)
      b.d('#c87250', x - 5, y - 5, 9, 8)
      b.d('#ffc383', x - 5, y - 5, 10, 1)
    }
  },
  rope(b, cut) {
    for (const [x0, y0, x1, y1] of cut) {
      if (x0 === x1) rope(b, x0 + 1, Math.min(y0, y1), Math.max(y0, y1) + 2)
      else {
        const [from, to] = [Math.min(x0, x1), Math.max(x0, x1)]
        b.d('#452b3e', from, y0, to - from + 2, 3)
        b.d('#d48a59', from, y0 + 1, to - from + 2, 1)
        for (let u = from + 9; u < to; u += 23) b.d(peach, u, y0, 1, 3)
      }
    }
    for (const [x, y] of joints(cut)) {
      b.disk(ink, x + 1, y + 1, 6)
      b.disk('#6d3945', x + 1, y + 1, 5)
      b.disk('#c57351', x, y, 3)
      b.d(peach, x, y - 3, 3, 1)
      b.d(ink, x, y, 3, 3)
    }
  },
}
const joints = (cut) => cut.slice(1).map(([x, y]) => [x, y])

const wireKind = {
  layer: -4,
  start(it, w) {
    it.filled = w.meets(it) ? it.length : 0
    it.on = w.meets(it)
  },
  step(it, w, dt) {
    const on = w.meets(it)
    if (on !== it.on) {
      it.on = on
      w.noise(on ? 'spark' : 'fade', it.x, it.y - it.h / 2)
    }
    // The signal runs along it, and drains away the same way.
    it.filled = toward(it.filled, on ? it.length : 0, 620 * dt)
  },
  paint(it, b) {
    const [left, top] = [it.x - it.w / 2, it.y - it.h]
    it.draw(b.ctx, left, top)
    let from = 0
    for (const [x0, y0, x1, y1] of it.cut) {
      const long = Math.abs(x1 - x0) + Math.abs(y1 - y0)
      const part = Math.min(1, (it.filled - from) / long)
      from += long
      if (part <= 0) break
      const [x, y] = [
        left + Math.min(x0, x0 + (x1 - x0) * part),
        top + Math.min(y0, y0 + (y1 - y0) * part),
      ]
      const [w, h] = [Math.abs(x1 - x0) * part, Math.abs(y1 - y0) * part]
      if (it.look === 'pipe') {
        // Slots along the pipe show what runs through it.
        for (let n = 6; n < Math.max(w, h) - 4; n += 16) {
          b.d(ink, w ? x + n - 1 : x - 1, w ? y - 1 : y + n - 1, w ? 8 : 4, w ? 4 : 8)
          b.d(mint, w ? x + n : x, w ? y : y + n, w ? 6 : 2, w ? 2 : 6)
        }
      } else if (it.look === 'rope') {
        for (let n = 4; n < Math.max(w, h); n += 23) {
          b.d(ink, w ? x + n - 2 : x - 2, w ? y - 2 : y + n - 2, 7, 7)
          b.d('#ff8a66', w ? x + n - 1 : x - 1, w ? y - 1 : y + n - 1, 5, 5)
          b.d(peach, w ? x + n - 1 : x - 1, w ? y - 1 : y + n - 1, 4, 1)
        }
      } else {
        b.d('#3d9c8d', x, y, w + 2, h + 2)
        b.d(mint, x, y, w + 2, h ? h + 2 : 1)
      }
    }
    if (it.filled > 0 && it.filled < it.length) spot(it, b, left, top)
  },
}

// The head of the signal, brighter than what follows.
function spot(it, b, left, top) {
  let rest = it.filled
  for (const [x0, y0, x1, y1] of it.cut) {
    const long = Math.abs(x1 - x0) + Math.abs(y1 - y0)
    if (rest > long) {
      rest -= long
      continue
    }
    const u = left + x0 + ((x1 - x0) * rest) / long
    const v = top + y0 + ((y1 - y0) * rest) / long
    b.d(mint, u - 2, v - 2, 6, 6)
    b.d('#eafff6', u - 1, v - 1, 4, 4)
    return
  }
}

/**
 * Shows where a signal goes: a cable, pipe or rope along the back wall, from its
 * letter over the points of `path`, that fills with light while the signal is on.
 *
 * - `path` squares counted from the letter, right and down, with
 *   only level and upright stretches between them: `[[5, 0], [5, -3]]`
 * - `when` the signals it waits for
 * - `look` 'cable', 'pipe', 'rope'
 *
 * @param {any} options
 */
export function wire({ path, when, look = 'cable', ...more }) {
  renamed('wire', more, { style: 'look' })
  const pad = 8
  const points = [[0, 0], ...path]
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)]
  const [x0, y0] = [Math.min(...xs), Math.min(...ys)]
  const w = (Math.max(...xs) - x0) * size + 2 * pad
  const h = (Math.max(...ys) - y0) * size + 2 * pad
  const at = points.map(([x, y]) => [pad + (x - x0) * size - 1, pad + (y - y0) * size - 1])
  const cut = at.slice(1).map(([x, y], n) => [...at[n], x, y])
  const length = cut.reduce((sum, [a, b, c, d]) => sum + Math.abs(c - a) + Math.abs(d - b), 0)
  return {
    kind: wireKind,
    when,
    look,
    cut,
    length,
    free: true,
    draw: sheet(w, h, (b) => wireLooks[look](b, cut)),
    ...more,
    w,
    h,
    dx: (more.dx ?? 0) + x0 * size + w / 2 - pad,
    dy: (more.dy ?? 0) - size / 2 + y0 * size + h - pad,
  }
}
