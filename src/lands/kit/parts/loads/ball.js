import { ink, peach, cream } from '../../../../art/brush.js'
import { load } from './load.js'

const looks = {
  paper: { rim: '#6fa4d8', deep: '#93a9d0', mid: '#c9d8ee', light: '#eef5ff', dent: '#7f97c6' },
  stone: { rim: ink, deep: '#3a3656', mid: '#555073', light: '#77708c', dent: '#242644' },
  moon: { rim: ink, deep: '#a45658', mid: '#d2854d', light: peach, dent: '#8b534d' },
}
// Dents by angle, distance from the middle and size. They show that it turns.
const dents = [
  [0.4, 0.62, 0.17],
  [1.9, 0.5, 0.24],
  [3.1, 0.72, 0.12],
  [4.3, 0.42, 0.14],
  [5.2, 0.7, 0.2],
]
const poses = 12

const painter = (look, pose) => (b, w) => {
  const c = looks[look]
  const r = w / 2 - 1
  const m = w / 2
  // The light stays above while the ball turns under it.
  b.disk(c.rim, m, m, r)
  b.disk(c.deep, m, m, r - 1)
  b.disk(c.mid, m - 1, m - 2, r - 3)
  b.disk(c.light, m - 2, m - 4, r - 7)
  for (const [angle, far, size] of dents) {
    const a = angle + (pose * 2 * Math.PI) / poses
    const x = m + Math.cos(a) * far * r
    const y = m + Math.sin(a) * far * r
    b.disk(c.dent, x, y, size * r)
    b.disk(c.deep, x + 1, y + 1, size * r - 1)
  }
  for (let u = -r * 0.62; u < r * 0.62; u++) b.d(cream, m + u, m - Math.sqrt((r - 1) ** 2 - u * u))
}
const drawn = new Map()
function drawings(look) {
  if (!drawn.has(look))
    drawn.set(
      look,
      Array.from({ length: poses }, (_, pose) => painter(look, pose)),
    )
  return drawn.get(look)
}

/**
 * A ball as high as she can just jump. She pushes it by walking into it; on top of it she keeps her
 * balance, and it rolls the way she walks. From up there she reaches three squares more.
 *
 * - `wide` pixels across
 * - `look` 'paper', 'stone' or 'moon'
 * - `pace` px/s with her on it
 */
export const ball = ({ wide = 48, look = 'paper', ...more } = {}) =>
  load({
    name: 'ball-' + look + wide,
    w: wide,
    h: wide,
    weight: 2,
    paint: drawings(look),
    solid: true,
    rolls: true,
    rides: true,
    lifts: false,
    start: (it) => (it.spin = it.pose = 0),
    step(it) {
      const way = it.x - (it.rolledTo ?? it.x)
      it.rolledTo = it.x
      if (Math.abs(way) > 24) return
      it.spin += way / (wide / 2)
      const pose = Math.round((it.spin / (2 * Math.PI)) * poses)
      it.pose = ((pose % poses) + poses) % poses
    },
    ...more,
  })
