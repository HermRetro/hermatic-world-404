import { tones } from '../../kit/paint/oldpage.js'
import { girlThen } from '../../kit/parts/finds/girl.js'
import { colAt } from './line.js'
import { floorOf } from './sides.js'

// What the two wrong halves make where they meet: a reading corner. A rug, a low table, an ordinary fish tank with
// a line down its middle, and a girl who lies on her stomach and reads about whales.
const [dark, dim, pale, light] = tones
const R = Math.round

function rug({ d }) {
  for (let n = 0; n < 3; n++) d(n % 2 ? light : dim, -58 + n * 3, -3 + n, 104 - n * 6, 1)
  d(dark, -58, 0, 104)
  for (let n = -57; n < 46; n += 4) d(dark, n, -2, 1, 2)
}

function body({ d, disk, line }, t) {
  // Both feet in the air, one of them wagging.
  const wag = t ? R(3 * Math.sin(t * 2.2)) : 0
  for (const [n, far] of [
    [-44, wag],
    [-39, -1],
  ]) {
    line(dark, -36, -7, n + far, -18, 5)
    line(pale, -36, -7, n + far, -18, 3)
    d(dark, n + far - 3, -22, 7, 5)
    d(dim, n + far - 2, -21, 5, 3)
  }
  disk(dark, -28, -7, 13, 6)
  disk(dim, -28, -7, 12, 5)
  for (let n = -38; n < -18; n += 3) d(light, n, -4)
  line(dark, -17, -6, -6, -3, 4)
  line(pale, -17, -6, -6, -3, 2)
}

function head({ d, disk }, mood, t) {
  disk(dark, -8, -17, 10, 9)
  disk(light, -8, -17, 9, 8)
  disk(pale, -4, -15, 6, 6)
  d(dim, -20, -28, 5, 5)
  d(dim, -13, -28, 5, 5)
  d(dark, -15, -27, 2, 3)
  const shut = t % 3.7 > 3.55
  if (mood === 'busy') d(dark, -4, -14, 2, shut ? 1 : 2)
}

function table({ d }) {
  d(dark, -2, -8, 36, 4)
  d(pale, -1, -7, 34, 1)
  for (const n of [1, 28]) d(dark, n, -4, 3, 4)
  // The book under her chin.
  d(dark, -12, -5, 12, 4)
  d(light, -11, -4, 10, 2)
}

function tank(it, { d, disk, line }, mood, t) {
  d(dark, 1, -30, 30, 22)
  d(light, 2, -29, 28, 20)
  d(pale, 2, -25, 28, 16)
  d(dim, 2, -11, 28, 2)
  // One line, from the lid to the sand. It is only a scratch.
  d(dark, 15, -29, 1, 20)
  const swims = t ? R(4 * Math.sin(t * 0.7)) : 0
  if (mood === 'busy') {
    d(dark, 21 + swims, -20, 5, 3)
    d(dark, 19 + swims, -21, 2, 5)
    line(dim, 7, -11, 6, -20)
    return
  }
  // Glass makes everything larger. Somebody has looked up.
  const shut = t % 3.3 > 3.15
  if (shut) return d(dark, 4, -18, 20, 2)
  disk(dark, 13, -18, 11, 7)
  disk(light, 13, -18, 10, 6)
  disk(dim, 13 - it.dir * 2, -18, 5, 5)
  disk(dark, 13 - it.dir * 2, -18, 3, 3)
  d(light, 14 - it.dir * 2, -20, 2, 2)
}

function wave({ d, line }, t) {
  const far = t ? R(3 * Math.sin(t * 9)) : 0
  line(dark, -16, -10, -21, -26, 5)
  line(pale, -16, -10, -21, -26, 3)
  line(dark, -21, -26, -22 + far, -37, 5)
  line(pale, -21, -26, -22 + far, -37, 3)
  d(light, -24 + far, -41, 5, 5)
}

const corner = girlThen({ id: 'girl:seam', says: undefined })
const moodOf = (it, age) => {
  if (it.waving && age > 0.9 && age < 2.7) return 'wave'
  return age > 0.3 && age < (it.waving || !it.met ? 3.4 : 1.1) ? 'look' : 'busy'
}

const kind = {
  ...corner.kind,
  start(it, w) {
    corner.kind.start(it, w)
    it.y = floorOf(38)
  },
  step(it, w) {
    it.x = it.land.state.line
    corner.kind.step(it, w)
  },
  paint(it, b, w, time) {
    const t = w.reduced ? 0 : time
    const age = it.since === null ? Infinity : w.time - it.since
    const mood = moodOf(it, age)
    const { ctx } = b
    ctx.save()
    ctx.translate(R(it.x), R(it.y))
    rug(b)
    body(b, t)
    if (mood === 'wave') wave(b, t)
    head(b, mood, t)
    table(b)
    tank(it, b, mood, t)
    ctx.restore()
  },
}

/** Only there while the line rests between two columns of the hall, and only for somebody with a handheld. */
export const readingGirl = ({ from, to }) => ({
  ...corner,
  kind,
  free: true,
  w: 110,
  h: 42,
  when: (w, it) => {
    const col = colAt(it.land, it.land.state.line)
    return col >= from && col <= to
  },
})
