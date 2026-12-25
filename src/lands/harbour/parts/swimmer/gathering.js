import { ink } from '../../../../art/brush.js'
import { rope } from '../../../kit/parts/movers/machinery.js'
import { size } from '../../../kit/tiles.js'
import { write } from '../../../kit/text/write.js'
import { sail, tail } from '../../look/kites.js'
import { puffin } from '../../look/puffins.js'
import { balloon } from '../../look/silk.js'
import { talks } from '../../texts.js'

// Everything but one thing was called, and nobody had ever thought what that would be. Once in a game all of it
// comes: it rises round the needle one after the other, hangs there and looks at her, and then it looks at what else
// has come. Each hangs on silk or stands on something that does.
const R = Math.round
// Squares from the foot of the mast on the Crown, and when each of them comes, in seconds.
const silk = [
  [-17, -9.5, 0.2],
  [-13, -7, 1.1],
  [-9.5, -9, 0.6],
  [-4, -7.5, 1.6],
  [2, -9.6, 0.9],
  [4.5, -6.5, 2],
  [8, -9, 0.4],
  [13, -8, 1.4],
  [17.5, -6, 2.3],
  [15, -2, 1.9],
]
const paper = [
  [-15, -4.5, 1.8, 0],
  [-11, -5, 2.6, 1],
  [-6.5, -5.4, 2.2, 2],
  [6.2, -3.8, 3, 0],
  [11, -6.4, 2.7, 1],
  [18, -9, 3.2, 2],
]
const colors = [
  ['#e17c50', '#ead9b4', '#ead9b4', '#7a3344'],
  ['#6fa9bd', '#2b5b86', '#ead9b4', '#6fa9bd'],
  ['#ffcc87', '#c57351', '#63a68e', '#ffcc87'],
]
const pans = [
  [10.5, 1.5, 3.4],
  [16, 3.6, 4],
]
// How long one of them takes to come up, when all of them have seen enough, and how long they take to go down.
const [rises, stays, sinks] = [2.6, 24, 4]
const smooth = (k) => k * k * (3 - 2 * k)

const kind = {
  always: true,
  layer: -3,
  start(it) {
    it.whale = it.land.things.find((one) => one.id === it.land.id + '/swimmer')
    it.began = null
  },
  step(it, w) {
    const { phase } = it.whale
    if (it.began === null && phase === 'comes' && !w.on(it.land, 'gathered')) it.began = w.time
    if (it.began === null) return
    const age = w.time - it.began
    if (age > stays + sinks) it.began = null
    // The keepers say it aloud, the only time they do.
    for (const [n, [, text]] of talks.swimmer.entries())
      if (Math.abs(age - spoken[n]) < 0.01) w.beside = { text, until: w.time + 3 }
  },
  paint(it, b, w, t) {
    if (it.began === null) return
    const age = w.time - it.began
    const [X, Y] = [it.x, it.y]
    // How far below its place each still is, or again.
    const low = (when) => {
      const up = smooth(Math.max(0, Math.min(1, (age - when) / rises)))
      const down = smooth(Math.max(0, Math.min(1, (age - stays - when * 0.3) / (sinks - 1.2))))
      return (1 - up + down) * 26 * size
    }
    // Once it comes near, the wind stops, and everything hangs still.
    const still = Math.max(0, Math.min(1, (age - 9) / 3)) * (age < stays ? 1 : 0)
    const sway = (n) => (w.reduced ? 0 : Math.sin(t * 1.3 + n * 2) * 4 * (1 - still))
    for (const [n, [u, v, when]] of paper.entries()) {
      const [x, y] = [X + u * size + sway(n + 4), Y + v * size + low(when)]
      sail(b, x, y, 13, 13, 17, 3, colors[paper[n][3]])
      tail(b, x - 2, y + 17, 30, 8 * (1 - still), w.reduced ? 0 : t * (1 - still))
    }
    for (const [n, [u, v, when]] of silk.entries()) {
      const [x, y] = [R(X + u * size + sway(n)), R(Y + v * size + low(when))]
      rope(b, x, y, y + 26, 3)
      balloon(b, x, y, 9, 10, 1)
    }
    for (const [n, [u, v, when]] of pans.entries())
      pan(b, R(X + u * size), R(Y + v * size + low(when)), n)
    words(b, X, Y, age)
  },
}

// A pan with a crate on it, and on the crate half a crew, one on the other's shoulders.
function pan(b, x, y, n) {
  for (const u of [-20, 19]) b.line('#d48a59', x + u, y - 4, x, y - 50, 1)
  balloon(b, x, y - 50, 18, 20, 3)
  b.d(ink, x - 25, y - 5, 50, 7)
  b.d('#9f514b', x - 24, y - 4, 48, 5)
  b.d('#ffcc87', x - 24, y - 4, 48, 1)
  b.d(ink, x - 9, y - 21, 18, 17)
  b.d('#c57351', x - 8, y - 20, 16, 15)
  b.d('#6d3945', x - 8, y - 13, 16, 1)
  for (let m = 0; m < 2 + n; m++) puffin(b, x, y - 21 - m * 15, -1, m === 1 + n ? 'up' : 'stand')
}

// Said far below, in letters as small as crumbs.
const spoken = [18.5, 20.6]
const spots = [
  [-27, 9.5],
  [-24, 11],
]
function words(b, x, y, age) {
  for (const [n, [, text]] of talks.swimmer.entries()) {
    const since = age - spoken[n]
    if (since < 0 || since > 3.4) continue
    const [u, v] = [x + spots[n][0] * size, y + spots[n][1] * size]
    write(b, text, u, v, { font: 'small', color: '#ffcc87', shade: ink })
  }
}
export const gathering = (options) => ({ kind, w: 1, h: 1, free: true, ...options })
