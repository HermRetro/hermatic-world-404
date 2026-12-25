// The warm middle of the heap: what lies there long enough begins to breathe.
const kind = {
  layer: -1,
  step(it, w) {
    if (w.ticks % (w.reduced ? 80 : 34) === 0)
      w.puff({ x: it.x, y: it.y, vx: 5, vy: -16, spread: 22, count: 1, gravity: -7, life: 3.4, size: 4, colors: ['#8d6f78', '#a98b8c', '#6f5a70'] }) // prettier-ignore
  },
}
export const steam = (options) => ({ kind, w: 48, h: 16, ...options })
