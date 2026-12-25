import { emit } from '../../../lighting/lights.js'
import { size } from '../../kit/tiles.js'

// The still water has kept the jetty. Over it there are only posts; in it there are boards from post to post, a string
// of lamps, and a man with a cart who walks up and down. Where she is he takes his hat off.
const R = Math.round
const S = Math.sin
const [step, above] = [80, 21]
const wood = ['#1f1230', '#7a3357', '#b34a5f', '#ffcc87']

const sag = (u) => R(9 * S((u / step) * Math.PI))
/** Every lamp of the string: where it is over the boards. */
function* lamps(it) {
  for (let from = it.left; from < it.left + it.w; from += step)
    for (let u = 8; u < step; u += 16) yield [from + u, it.y - 25 + sag(u)]
}

const kind = {
  always: true,
  start(it) {
    it.lake = it.land.things.find((one) => one.name === 'night')
    // It keeps to the water, however high that stands.
    it.y = R(it.lake?.level ?? it.y) - above
    it.at = 0.3
    it.way = 1
    it.met = 0
  },
  step(it, w, dt) {
    it.y = R(it.lake.level) - above
    if (w.reduced) return
    const h = w.hero
    const x = it.left + it.at * it.w
    const near = Math.abs(h.x - x) < 46 && h.y > it.y - 120
    it.met = Math.max(0, Math.min(1, it.met + (near ? dt : -dt) * 2.4))
    if (it.met > 0) return
    it.at += (it.way * 15 * dt) / it.w
    if (it.at < 0.06 || it.at > 0.94) it.way = it.at < 0.5 ? 1 : -1
  },
  // Nothing of it is there, but its lamps shine out of the water.
  paint(it, b) {
    const surface = it.y + above
    for (const [x, v] of lamps(it)) emit(b.ctx, x + 1, 2 * surface - v, 17, 0xffcc87, 0.55)
  },
}

/** What the mirror paints instead: `b` is a brush on the picture in the water, in the places things would have. */
function kept(it, b, w, t) {
  const y = it.y
  for (let x = it.left; x < it.left + it.w; x += 14) {
    b.d(wood[0], x, y, 14, 6)
    b.d(wood[1], x, y, 13, 4)
    b.d(wood[3], x, y, 13, 1)
  }
  for (let from = it.left; from < it.left + it.w; from += step) {
    b.d(wood[0], from, y - 27, 2, 27)
    for (let u = 0; u < step; u += 4) b.d('#8f4d63', from + u, y - 26 + sag(u), 4, 1)
  }
  for (const [u, v] of lamps(it)) {
    b.d('#ffcc87', u, v, 3, 4)
    b.d('#fff3bb', u + 1, v + 1, 1, 2)
  }
  const x = R(it.left + it.at * it.w)
  const s = it.way
  const leg = it.met || w.reduced ? 0 : R(1.4 * S(t * 7))
  // His cart, with a striped roof.
  const cart = x + s * 17
  b.d(wood[0], cart - 9, y - 13, 18, 9)
  b.d('#dfe8c4', cart - 8, y - 12, 16, 7)
  for (let u = -9; u < 9; u += 4) b.d((u + 9) % 8 ? '#fff3bb' : '#e0706a', cart + u, y - 24, 4, 3)
  for (const u of [-8, 7]) b.d(wood[0], cart + u, y - 22, 1, 10)
  for (const u of [-6, 4]) b.d(wood[0], cart + u, y - 4, 4, 4)
  b.d('#17233a', x - 2 - leg, y - 6, 2, 6)
  b.d('#17233a', x + 1 + leg, y - 6, 2, 6)
  b.d('#dfe8c4', x - 3, y - 14, 6, 8)
  b.d('#d99a72', x - 2, y - 19, 4, 5)
  const hat = R(5 * it.met)
  b.d('#ffcc87', x - 4 + s * hat, y - 20 - hat, 8, 1)
  b.d('#ffcc87', x - 2 + s * hat, y - 22 - hat, 5, 2)
  if (hat) b.d('#dfe8c4', x + s * 3, y - 15 - hat, 2, 2 + hat)
}

/** `from` and `to` are the columns of its first and last post. */
export const memory = ({ land, from, to }) => {
  const left = land.at[0] + (from + 0.5) * size
  const w = (to - from) * size
  return {
    id: 'jetty',
    kind,
    twin: kept,
    left,
    x: left + w / 2,
    y: land.at[1] + 51 * size,
    w,
    h: 40,
  }
}
