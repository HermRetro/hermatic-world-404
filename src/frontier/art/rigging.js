import { cream, ink, peach } from '../../art/brush.js'
import { glint, brass } from '../puzzles/details.js'
import { flash } from '../signal.js'

// The float marks an actual catch below the waterline. Even when the
// boat eclipses its spar, the uncollected pearl remains in sight.
export function pot(b, f, x, level, i, hauled) {
  const { line, d, disk } = b
  const { away, ox, t } = f
  const boat = away?.ride === 'boat' ? away.hero.x - ox : Infinity
  const near = Math.abs(boat - x) < 46
  const y = level + Math.round(1.4 * Math.sin(t * 2 + i))
  const turn = Math.max(-1, Math.min(1, (boat - x) / 32))
  const u = x + Math.round(near ? turn * 5 : Math.sin(t * 2 + i) * 2)
  const tip = y - (hauled ? 9 : 24)
  line(ink, x - 2, y, u - 2, tip, 4)
  line(hauled ? '#778ba5' : peach, x, y, u, tip, 2)
  disk(ink, x, y, 8, 4)
  disk(hauled ? '#506684' : '#bc4d4d', x, y - 1, 6, 2)
  d('#85c5cb', x - 10, y + 3, 20)
  if (!hauled) {
    d(ink, u - 4, tip - 3, 9, 10)
    d(near ? cream : '#d46550', u - 3, tip - 2, 7, 8)
    d(cream, u - 3, tip + 1, 7, 2)
  }
  const deep = y + 19
  d('#94afbc', x, y + 4, 1, 14)
  disk(ink, x, deep, 8, 5)
  disk(hauled ? '#547c93' : '#906c67', x, deep, 7, 4)
  disk('#222d49', x, deep, 5, 3)
  if (hauled) return
  disk('#ffc97d44', x, deep, 11, 10)
  disk(cream, x, deep, 4)
  d('#fff', x - 2, deep - 2, 3, 2)
  for (const side of [-1, 1]) {
    line(peach, x + 6 * side, deep + 1, x + 2 * side, deep + 4)
    d('#f4bc8a', x + 3 * side, deep + 4, 3)
  }
}

// Hang the net off the prow. A long cast draws the mouth of the net
// back in a high arc and the loaded basket sits lower in the water.
export function seine(b, { away, ox, lights, reduced }, boat) {
  const { d, line, disk } = b
  const x = boat.boatX - ox + boat.dir * 30
  const y = boat.boatY - 6
  const caught = away.caught
  const load = lights.filter(Boolean).length
  const travel = !reduced && caught ? Math.max(0, 1 - caught.age / 0.64) : 0
  const u = x + (travel ? (caught.x - ox - x) * travel : 0)
  const v = y + 8 + 2 * load + travel * 9 - 16 * Math.sin(Math.PI * travel)
  for (const side of [-1, 1]) {
    line(ink, x - 1, y, u + side * 8 - 1, v, 3)
    line(peach, x, y, u + side * 8, v)
  }
  disk(ink, u, v + 3, 10, 5)
  disk('#51465a', u, v + 3, 8, 4)
  for (let i = 0; i < load; i++) {
    const a = u + (i - (load - 1) / 2) * 5
    disk(cream, a, v + 2, 2)
    d('#fff', a - 1, v + 1, 2)
  }
  for (let i = -6; i <= 6; i += 4) line('#c98662', u + i, v, u + i + 1, v + 6)
  d(brass, u - 9, v, 19)
  d('#aec5d8', u - 7, v + 7, 14)
}

// Above the engine and its plume. A filled semaphore has both a
// different aperture and a different arm angle, even in still frames.
export function whistle(b, f, x, height, answered) {
  const { d, line, disk } = b
  const y = height - 48
  const near = f.away?.ride === 'train' && Math.abs(f.away.hero.x - f.ox - x) < 46
  d(ink, x - 2, y, 5, 240 - y)
  d('#90555c', x - 1, y, 2, 238 - y)
  d(ink, x - 5, 227, 11, 12)
  d('#ce7a55', x - 4, 228, 9, 2)
  const end = y - (answered ? 16 : 0)
  line(ink, x - 2, y - 2, x + 18, end - 2, 5)
  line(answered ? glint : brass, x, y, x + 20, end, 2)
  d(cream, x + 17, end, 2, 3)
  disk(ink, x, y, 10)
  d('#844b57', x - 8, y - 9, 17, 3)
  d(peach, x - 8, y - 9, 17)
  disk(answered ? '#77ffd536' : near ? '#ffcf6359' : '#ffd16629', x, y, near ? 16 : 11)
  disk(answered ? glint : cream, x, y, 6)
  if (!answered) disk(ink, x, y, 3)
  if (answered || (near && flash(f.t))) d('#fff', x - 1, y - 2, 3, 3)
}

export function armed({ d, line }, x, y, dir, t) {
  const u = x - dir * 21
  line(ink, u - 1, y - 47, u - 1, y - 65, 3)
  d(peach, u, y - 64, 1, 16)
  for (let j = 0; j < 14; j++) {
    const v = y - 64 + Math.round(Math.sin(t * 5 - j / 4))
    const a = u - dir * j
    d(ink, a, v - 1, 1, 10)
    d(j === 4 || j === 5 ? cream : '#ef6446', a, v, 1, j > 9 ? 5 : 8)
  }
}
