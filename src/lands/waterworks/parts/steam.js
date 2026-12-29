import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { size } from '../../kit/tiles.js'
import { sizeOfText, mention } from '../../kit/parts/notes/shared.js'
import { done } from '../../kit/parts/finds/done.js'
import { write } from '../../kit/text/write.js'
import { dial } from '../pieces/metal.js'

// What the house does with heat, once somebody far away has lit a fire: the boilers wake, steam goes through the
// upper rooms, and on the long mirror stands what a finger has written there.
const R = Math.round

// A cloud is a net of single pixels, thinner towards its rim.
const cloud = (wide, tall, seed) =>
  still(
    wide,
    tall,
    ({ d }) => {
      for (let v = 0; v < tall; v++)
        for (let u = 0; u < wide; u++) {
          const far = Math.hypot((u - wide / 2) / (wide / 2), (v - tall / 2) / (tall / 2))
          if ((u + 2 * (v % 2)) % 4 === 0 && far + 0.35 * speck(u, v, seed) < 1) d('#93cbb9', u, v)
          if (u % 4 === 2 && v % 2 === 0 && far + 0.5 * speck(u, v, seed + 1) < 0.7) d('#cfeadb', u, v)
        }
    },
    seed,
  )
const clouds = [cloud(46, 16, 3), cloud(64, 20, 5), cloud(34, 12, 8)]

const drifting = {
  layer: 7,
  over(it, b, w, t) {
    if (!w.meets(it)) return
    for (let n = 0; n < it.count; n++) {
      const slow = 0.05 + 0.03 * speck(n, 1, 5)
      const u = w.reduced ? speck(n, 2, 5) : (t * slow + speck(n, 2, 5)) % 1
      // It comes out of the floor and is gone before it reaches the roof.
      if (u > 0.86 && n % 2) continue
      const x = it.x + (speck(n, 3, 5) - 0.5) * it.w + 14 * Math.sin(u * 5 + n)
      clouds[n % 3](b.ctx, R(x), R(it.y - u * it.h))
    }
  },
}
/** Steam that rises in a room, `wide` and `tall` in squares, while its `when` holds. Its square is its lowest left one. */
export const steam = ({ wide, tall, count = R(wide / 3), ...more }) => ({
  kind: drifting,
  w: wide * size,
  h: tall * size,
  dx: ((wide - 1) * size) / 2,
  count,
  free: true,
  ...more,
})

const burning = {
  layer: -3,
  paint(it, b, w, t) {
    if (!w.meets(it)) return
    const [x, y] = [R(it.x) - 42, R(it.y) - 176]
    const breath = w.reduced ? 0 : 0.05 * Math.sin(t * 2 + it.x)
    dial(b, x + 26, y + 82, 9, 0.55 + breath)
    dial(b, x + 58, y + 82, 9, 0.7 - breath)
    // Fire behind the slits of its door.
    for (const v of [114, 120, 126]) {
      b.d(ink, x + 27, y + v, 30, 3)
      b.d('#ed965b', x + 28, y + v, 28, 2)
      b.d('#ffcc87', x + 32 + R(3 * Math.sin(t * 3 + v)), y + v, 14, 1)
    }
    emit(b.ctx, x + 42, y + 120, 74, '#ff9a4d', 0.6)
  },
}
/** The two gauges and the fire of a boiler that has woken up. It stands on the square of its boiler. */
export const fired = (more = {}) => ({ kind: burning, w: 84, h: 176, ...more })

const [broad, deep] = [176, 36]
const breathed = still(
  broad,
  deep,
  ({ d }) => {
    for (let v = 0; v < deep; v++)
      for (let u = v % 2; u < broad; u += 2)
        if (speck(u, v, 21) < 0.93) d(speck(u, v, 22) < 0.3 ? '#7fb5ae' : '#5c9a98', u, v)
  },
  9,
)
const perLetter = 0.16
const written = {
  acceptsTool:(it,w)=>w.meets(it) && !w.kept(it),
  touchedBy:{
    lens(it,w) {
      it.focus=w.time+5
      w.noise('glass-tap',it.x,it.y)
      return 'operate'
    }
  },
  layer: -3,
  start(it, w) {
    it.at = w.kept(it) ? 99 : 0
    it.count = it.text.length
  },
  step(it, w, dt) {
    if (!w.meets(it)) return
    const h = w.hero
    const here = Math.abs(h.x - it.x) < it.w / 2 + 30 && h.y > it.y && h.y < it.y + 120
    const before = Math.floor(it.at / perLetter)
    // The finger only writes while somebody is there to read it.
    const focused = it.focus>w.time
    if ((here || focused) && it.at < it.count * perLetter + 1) it.at += dt*(focused ? 4:1)
    const now = Math.floor(it.at / perLetter)
    if (now !== before && now < it.count && now % 3 === 0)
      w.noise('glass-tap', it.x, it.y - 20, { soft: true })
    if (now < it.count) return
    if (done(w, it)) w.noise('sigh', it.x, it.y, { soft: true })
    mention(it, w, it.text)
  },
  paint(it, b, w, t) {
    if (!w.meets(it)) return
    const [left, top] = [R(it.x - broad / 2), R(it.y - deep)]
    breathed(b.ctx, R(it.x), R(it.y))
    const shown = Math.floor(it.at / perLetter)
    if (shown < 1) return
    const { h } = sizeOfText(it.text, 'child', undefined)
    const y = top + R((deep - h) / 2)
    // Wiped clear, so the dark of the mirror is what one reads.
    for (const [u, v] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ])
      // prettier-ignore
      write(b, it.text, R(it.x) + u, y + v, { font: 'child', align: 'center', color: '#0f2f3a', shown })
    // What is too much runs down.
    for (let n = 0; n < 7; n++) {
      if (shown < (n + 1) * 5) continue
      const long = Math.min(9, (it.at - (n + 1) * 5 * perLetter) * 2.4)
      b.d('#0f2f3a', left + 34 + R(speck(n, 4, 6) * 108), top + 24, 1, w.reduced ? 5 : long)
    }
  },
}
/** Mist on the long mirror, and in it `text`, written while she stands before it. */
export const writing = (text, more = {}) => ({
  kind: written,
  text,
  w: broad,
  h: deep,
  free: true,
  ...more,
})
