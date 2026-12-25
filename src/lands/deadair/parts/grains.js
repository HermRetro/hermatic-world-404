import { speck } from '../../kit/paint/raster.js'
import { programmes } from '../rooms/programmed.js'
import { xOf, yOf } from '../places.js'

// Over the first room every programme has some squares of a writing. When the knob is turned, those one has just seen
// leave a pale grain in the air for three seconds: whoever turns quickly enough sees more than one programme at once.
const stays = 3
const cell = 4
const [left, right, top, bottom] = [90, 119, 83, 88]

// Which squares are filled on which page, asked once when the land has been laid out.
const squares = (w, page) => {
  const list = []
  for (let row = top; row < bottom; row++)
    for (let col = left; col < right; col++) {
      const [x, y] = [xOf(col), yOf(row)]
      if (w.plane.filled(x + 8, y + 4, y + 12, false, page)) list.push([x, y])
    }
  return list
}

const kind = {
  layer: 3,
  start(it) {
    it.last = null
    it.seen = new Map()
    it.lists = null
  },
  step(it, w) {
    const { shown, turned } = it.land.state
    it.lists ??= new Map(programmes.map((page) => [page, squares(w, page)]))
    if (it.last && it.last !== shown) it.seen.set(it.last, w.time)
    it.last = shown
    // What shows now is part of it for as long as anything else is left.
    if (w.time - turned < stays && it.seen.size)
      it.seen.set(shown, Math.max(it.seen.get(shown) ?? -9, turned))
  },
  paint(it, b, w) {
    for (const [page, at] of it.seen) {
      const left = 1 - (w.time - at) / stays
      if (left <= 0) continue
      for (const [x, y] of it.lists?.get(page) ?? [])
        for (let v = 0; v < 16; v += cell)
          for (let u = 0; u < 16; u += cell)
            if (speck((x + u) / cell, (y + v) / cell, 3) < left * 0.9)
              b.d(speck(u, v, x) < 0.5 ? '#fff8e0' : '#e4ebff', x + u, y + v, cell, cell)
    }
  },
}

export const grains = (options) => ({ kind, w: 464, h: 80, free: true, ...options })
