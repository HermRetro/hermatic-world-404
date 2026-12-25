import { size } from '../../kit/tiles.js'
import { breathOf } from './breath.js'

const reach = 300
const every = 70

/** At the turn of every breath a little earth comes loose from the roofs around her. */
export function stirDust(land, w) {
  const breath = breathOf(w)
  const { state } = land
  const before = state.way
  state.way = breath.way
  if (w.reduced || breath.held > 0 || before !== 1 || breath.way === 1) return
  const { x, y } = w.hero
  for (let n = Math.ceil((x - reach) / every); n * every < x + reach; n++) {
    const u = n * every + ((n * 37) % 41)
    if (u < land.left || u > land.right) continue
    let v = y - 20
    if (w.plane.filled(u, v - 1, v + 1)) continue
    while (v > y - 190 && !w.plane.filled(u, v - size, v)) v -= size
    if (v <= y - 190) continue
    w.puff({
      x: u,
      y: v + 3,
      vy: 8,
      spread: 7,
      wide: 9,
      count: 3 + (Math.abs(n) % 3),
      life: 1.5,
      gravity: 46,
      drag: 0.6,
      colors: ['#a65d4a', '#7b4442', '#d08a5c'],
    })
  }
}
