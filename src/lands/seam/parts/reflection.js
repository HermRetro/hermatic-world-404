import { size } from '../../kit/tiles.js'
import { dry, wet } from './line.js'
import { inSea, middleOf, sideAtPoint } from './swim.js'

// Before something crosses, the water shows what it would be. That is the only help the land gives, and it is
// there from the first minute: with a book on her head she sees a fish looking at her.
const near = 4 * size

const kind = {
  always: true,
  layer: 8,
  step(it, w) {
    it.x = it.land.state.line
    it.y = w.hero.y
  },
  over(it, b, w, t) {
    const { line } = it.land.state
    for (const one of w.awake) {
      if (!one.kind.fish || one.side === wet || one.gone || one.stuck) continue
      const far = line - one.x
      if (far < 2 || far > near || sideAtPoint(w, one.x, middleOf(one)) !== dry) continue
      const x = line + far
      if (!inSea(w, x, middleOf(one))) continue
      b.ctx.globalAlpha = 0.75 - (0.5 * far) / near
      const image = Object.assign(Object.create(one), { dir: -1, up: 0 })
      one.kind.fish.paint(image, b, w, t, Math.round(x), Math.round(one.y))
      b.ctx.globalAlpha = 1
    }
  },
}

export const reflection = () => ({ kind, id: 'reflection', x: 0, y: 0, w: 1, h: 1, free: true })
