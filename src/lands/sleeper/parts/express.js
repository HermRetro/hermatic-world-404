import { cream, ink } from '../../../art/brush.js'
import { drawSnail } from '../../kit/parts/creatures/snail.js'

// Express, who brings the letters up to the pigeonholes. She has never been late, because nobody has asked. On
// her satchel there is room for one.
const size = 16
const pace = 30
const rests = 1.6
const thinks = 0.7
const R = Math.round

const kind = {
  always: true,
  layer: 2,
  start(it) {
    it.way = -1
    it.wait = rests
    it.shy = 0
    it.count = 0
  },
  box: (it) => ({
    left: R(it.x) - 11,
    right: R(it.x) + 11,
    top: R(it.y) - it.h,
    bottom: R(it.y) - it.h + 4,
    ledge: true,
  }),
  step(it, w, dt) {
    const ridden = w.hero.ground === it
    if (ridden && !it.ridden) {
      it.shy = thinks
      w.noise('puff', it.x, it.y - 10, { soft: true })
    }
    it.ridden = ridden
    it.shy = Math.max(0, it.shy - dt)
    if (it.shy) return
    if (it.wait > 0) return void (it.wait -= dt)
    const goal = it.way < 0 ? it.homeY - it.up * size : it.homeY
    const left = goal - it.y
    if (Math.abs(left) < 1) {
      it.way = -it.way
      it.wait = rests
      return
    }
    it.count += dt
    w.glide(it, it.x, it.y + Math.sign(left) * Math.min(Math.abs(left), pace * dt))
  },
  paint(it, b, w) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    const stretch = !w.reduced && !it.wait && Math.sin(it.count * 5) > 0 ? 1 : 0
    // Up the wall and down again, always with her foot on the boards.
    drawSnail(b, x, y - 15 + it.way * stretch, { dir: 1, quarters: it.way < 0 ? 1 : 3, shy: !!it.shy })
    // A trail that dries.
    d('#7fa0b0', x - 1, it.way < 0 ? y + 6 : y - 40, 2, 9)
    // The satchel, flat on top, with somebody's letter looking out.
    const top = y - it.h
    d(ink, x - 9, top, 18, 8)
    d('#a8744e', x - 8, top + 1, 16, 6)
    d('#c9925e', x - 8, top + 1, 16, 2)
    d(ink, x - 1, top + 4, 3, 2)
    d(ink, x - 7, top + 7, 2, 6)
    d(ink, x + 5, top + 7, 2, 6)
    d(cream, x + 2, top - 3, 6, 4)
    d('#a93a3c', x + 6, top - 2, 1, 1)
  },
}

/** She sits at the foot of a wall and goes `up` so many squares and down again. */
export const express = (more) => ({ kind, era: 'now', free: true, w: 24, h: 33, ...more })
