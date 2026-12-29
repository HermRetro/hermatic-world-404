// The Chair of the smallest home in the world. Somebody left it standing on the Stamp. Its seat is exactly
// one square high, so a line that begins there runs one square above everything.
import { boxFits } from '../../kit/boxes.js'
import { load } from '../../kit/parts/loads/load.js'
import { bothSides, square, turnToSide } from './placed.js'

const ink = '#11172f'
const wide = 16
const tall = 30
const seat = 16

const drawing = bothSides((d) => {
  // Its back, with three rungs, a little askew.
  d(ink, 0, 0, 3, tall)
  d(ink, 11, 1, 3, tall - seat)
  for (const v of [1, 5, 9]) d(ink, 2, v, 10, 2)
  d('#fffdf2', 3, 2, 8, 1)
  // The seat is as wide as a square, and worn.
  d(ink, 0, tall - seat, wide, 4)
  d('#b9b4b0', 2, tall - seat + 1, 9, 1)
  // Two more legs and what holds them together.
  d(ink, 13, tall - seat + 3, 3, seat - 3)
  d(ink, 2, tall - 7, 12, 2)
  d('#8f8c94', 1, tall - seat + 5, 1, 9)
  d('#8f8c94', 14, tall - seat + 5, 1, 9)
})

// If she lets go over the table itself, the chair slides under its
// near edge into the dents. Never move a chair she is standing on.
function settle(it, w) {
  square(it, w, wide / 2)
  const desk = it.land.state.desk
  if (!desk || w.carried === it || w.hero?.ground === it || it.vx || !it.under) return
  if (Math.abs(it.y - desk.y) > 1 || Math.abs(it.x - desk.x) >= 24) return
  if (!boxFits(w, it, desk.x - 32, desk.y - tall, desk.x - 16, desk.y)) return
  const by = it.x - (desk.x - 24)
  it.x -= by
  it.slipX += by
  if (it.slide) it.slide.x += by
  it.under = null
}

export const chair = (more) =>
  load({
    name: 'chair',
    w: wide,
    h: tall,
    seat,
    paint: drawing,
    step(it, w) {
      turnToSide(it)
      settle(it, w)
    },
    ...more,
  })
