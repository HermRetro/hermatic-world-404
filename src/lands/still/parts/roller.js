import { square } from '../../kit/parts/squares/square.js'
import { between } from '../tower/times.js'

// It came out of the Grandfather when the belfry landed, and it belongs to the time like everything that fell: at the
// foot of the Needle first, then over the market, into the gap that the belfry leaves for it with the hole in its
// floor.
const way = [
  [28, 95],
  [32.6, 104],
]
const side = 16

const hurry = 200

const place = (w, it) => {
  const { land } = it
  const dt = Math.min(0.05, w.time - (it.seen ?? w.time))
  it.seen = w.time
  // On its way to her it belongs to nobody. If she gets up before it is there, it hurries back into its time.
  if (it.mode === 'come') it.strays = true
  if (it.mode === 'come') return [it.x, it.y]
  const went = between(way, land.kept.t) - way[0][1]
  const [whole, part] = [Math.floor(went), went % 1]
  const x = land.left + (way[0][1] + 0.5 + went) * side
  const ground = land.top + 66 * side
  if (it.strays && Math.abs(x - it.x) > hurry * dt)
    return [it.x + Math.sign(x - it.x) * hurry * dt, ground]
  it.strays = false
  it.turn = (whole + (part > 0.5 ? 1 : 0)) % 4
  // From edge to edge, so it rises a little in between.
  return [x, ground - Math.round(4 * Math.sin(part * Math.PI))]
}

export const roller = () => ({
  ...square({ art: 'still-1', place }),
  x: 7600 + 95.5 * side,
  y: 1284 + 66 * side,
  free: true,
})
