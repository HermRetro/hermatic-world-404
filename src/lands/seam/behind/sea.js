import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { hull, once, rippled, smooth } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { alongOf, behindOf, seen, sound } from '../../kit/behind/stage.js'
import { across, floorOf, isDry } from '../parts/sides.js'

// What goes by outside the tall windows of the library. In front of them she is as small as a book.
const R = Math.round
const S = Math.sin
const tone = { deep: '#0c2438', body: '#113a50', back: '#1a5264', rim: '#2f7f97', light: '#5fb3ae' }

// Two sizes of the same drawing, one for far off and one for when it has turned round to look.
const near = 1.5
const sizes = (wide, high, paint) => {
  const made = new Map()
  return (k) => {
    if (!made.has(k)) {
      const image = canvas(R(wide * k), R(high * k))
      const b = brush(image.getContext('2d'), 23)
      paint(b, k)
      made.set(k, image)
    }
    return made.get(k)
  }
}

/** Before anybody knows better: something with a gilded spine and a ribbon, and no end for a long while. */
const bound = sizes(420, 92, (b, k) => {
  const { d, disk } = b
  for (let x = 0; x < 420 * k; x++) {
    const u = x / k
    const half =
      u > 380 ? 26 * Math.sqrt(Math.max(0, 1 - ((u - 380) / 40) ** 2)) : 5 + 21 * smooth(u / 260)
    const [y, h] = [R((44 - half) * k), R(2 * half * k)]
    d(tone.deep, x, y - 1, 1, h + 2)
    d(tone.body, x, y, 1, h)
    d(tone.back, x, y, 1, h * 0.34)
    d(tone.rim, x, y, 1, 2)
    // The bands across a spine.
    if (u > 60 && u < 372 && u % 52 < 5) d(u % 52 < 1 ? tone.light : tone.rim, x, y + 2, 1, h - 3)
    // Its belly is the cut of many leaves.
    if (u < 392 && u > 20) for (let v = R(h * 0.72); v < h - 1; v += 3) d('#3d6a74', x, y + v)
  }
  disk('#b7e3d0', R(396 * k), R(36 * k), R(5 * k))
  disk(tone.deep, R(398 * k), R(36 * k), R(3 * k))
  d(tone.deep, R(394 * k), R(54 * k), R(24 * k), 1)
  for (let v = 0; v < 34 * k; v++) d('#6d3a4a', R(8 * k + 5 * S(v * 0.12)), R(48 * k) + v, R(5 * k), 1)
})

const whale = sizes(330, 120, (b, k) => {
  const { d, disk } = b
  for (let x = 0; x < 330 * k; x++) {
    const u = x / k
    if (u < 26) continue
    const front = u > 270 ? Math.sqrt(Math.max(0, 1 - ((u - 270) / 60) ** 2)) : 1
    const body = smooth((u - 26) / 190)
    const [a, c] = [(4 + 34 * body) * front, (4 + 40 * body) * front]
    d(tone.deep, x, R((56 - a) * k) - 1, 1, R((a + c) * k) + 2)
    d(tone.body, x, R((56 - a) * k), 1, R((a + c) * k))
    d(tone.back, x, R((56 - a) * k), 1, R(a * 0.8 * k))
    d(tone.rim, x, R((56 - a) * k), 1, 2)
    if (u > 170) for (let v = 60 + (1 - front) * 6; v < 56 + c - 3; v += 6) d('#3d6a74', x, R(v * k))
  }
  for (const side of [-1, 1])
    hull(b, side < 0 ? tone.back : tone.body, [
      [34 * k, 56 * k],
      [0, (56 + side * 30) * k],
      [14 * k, (56 + side * 5) * k],
    ])
  hull(b, tone.back, [
    [196 * k, 78 * k],
    [236 * k, 80 * k],
    [186 * k, 118 * k],
  ])
  disk('#b7e3d0', R(292 * k), R(58 * k), R(4 * k))
  disk(tone.deep, R(293 * k), R(58 * k), R(2 * k))
})

// The height of the windows it can be seen through from where she is: over the galleries, among the tables, in the
// Narrows and over the castle.
const level = ({ hero }) =>
  floorOf(hero.y < floorOf(19) ? 11 : hero.x < across(120) ? 27 : hero.x < across(160) ? 28 : 23)

/** It swims past one window after the other. If she sits down it turns, and comes by again, nearer. */
export const swimmer = (rooms) => ({
  act: {
    name: 'swimmer',
    large: true,
    passes: true,
    fade: 1.2,
    lasts: 12,
    begin(it, w) {
      it.way = w.hero.dir < 0 ? -1 : 1
      it.middle = alongOf(it, w) * it.layer.rate
      it.x = it.middle - it.way * (w.reduced ? 0 : 620)
      it.close = false
      it.turned = 0
      // What it is depends on what she has let out of the library.
      it.whales = w.on(it.land, 'whale-two') ? 2 : w.on(it.land, 'whale') ? 1 : 0
      sound(it, w, 'whale', { volume: it.whales ? 0.5 : 0.25 })
    },
    hold() {},
    step(it, w, dt) {
      const at = seen(it, w).x * it.way
      it.x += it.way * dt * (it.close ? 58 : 46) * (it.turned > 0 ? 0.15 : 1)
      if (it.turned > 0) {
        it.turned -= dt
        if (it.turned <= 0) {
          it.way = -it.way
          it.close = true
        }
      } else if (!it.close && w.quiet >= 1 && at > 90 && at < 330) it.turned = 1.6
      if (at > 700) it.over = true
    },
    paint(it, { ctx }, s) {
      const k = it.close ? near : 1
      for (let n = 0; n < Math.max(1, it.whales); n++) {
        const image = (it.whales ? whale : bound)(k)
        const y = behindOf(it, s.w, { x: 0, y: level(s.w) }).y + n * 46 + (it.close ? 14 : 0)
        ctx.save()
        ctx.translate(R(it.x - it.way * n * 210 * k), R(y))
        ctx.scale(it.way * (it.turned > 0 && it.turned < 0.8 ? -1 : 1), 1)
        const weight = it.whales ? 5 : 9
        rippled(ctx, image, -image.width / 2, -image.height / 2, (u) =>
          s.w.reduced ? 0 : weight * (1 - u / image.width) * S(it.age * 1.5 + u * 0.018),
        )
        ctx.restore()
      }
    },
  },
  comes: { rooms, after: 12, chance: 0.5, rest: 200 },
})

// Black hair, a white face, and over it the bow of a headphone. Everybody knows her who has looked at her once.
const [hair, skin, shade] = ['#07091a', '#f4f0e6', '#cfc9c4']
const bust = once(1000, 420, (b) => {
  const { d, disk, ctx } = b
  ctx.translate(500, 0)
  disk(hair, 0, 210, 480, 330)
  disk(skin, 60, 260, 290, 210)
  // The fringe, in thick strands.
  for (let n = 0; n < 11; n++)
    hull(b, hair, [
      [-260 + n * 58, -10],
      [-180 + n * 58, -10],
      [-214 + n * 58, 128 + (n % 3) * 26],
    ])
  // A pale edge on the hair, or one would take it for the night.
  for (let n = 0; n < 9; n++)
    for (let v = 0; v < 90; v += 2) d('#243058', -430 + n * 14 + v * 0.3, 120 + n * 9 + v, 2, 2)
  disk(hair, -330, 230, 92, 112)
  disk('#243058', -330, 230, 84, 104)
  disk(hair, -330, 230, 66, 84)
  disk(shade, -352, 196, 10, 16)
  d(shade, 130, 372, 80, 3)
})

function herEye(b, x, y, look, shut) {
  const { d, disk } = b
  const open = R(52 * (1 - shut))
  if (open < 8) {
    for (let u = -62; u < 62; u += 2) d(hair, x + u, y + 12 - (u * u) / 420, 2, 6)
    return
  }
  disk(hair, x, y, 68, open + 7)
  disk('#ffffff', x, y + 3, 61, open)
  disk(hair, x + look, y + 4, 30, Math.min(open, 38))
  disk('#ffffff', x + look - 11, y - 11, 9, Math.min(open / 3, 11))
  disk('#ffffff', x + look + 11, y + 17, 4, 4)
  for (const [u, v] of [
    [-68, -24],
    [-60, -38],
    [-48, -50],
  ])
    b.line(hair, x + u, y + v * 0.8, x + u - 15, y + v * 0.8 - 11, 4)
}

// The middles of the tall windows. The eye chooses the one nearest to where she stands.
const tall = [
  [49.5, 12],
  [66.5, 12],
  [79.5, 12],
  [102.5, 11],
  [96.5, 27],
].map(([col, row]) => ({ x: across(col) - 8, y: floorOf(row) }))
const nearest = ({ hero }) =>
  (hero.y < floorOf(19) ? tall.slice(0, 4) : tall.slice(4)).reduce((best, one) =>
    Math.abs(one.x - hero.x) < Math.abs(best.x - hero.x) ? one : best,
  )

/** Somebody looks in. She has done it herself, a while ago, at a much smaller window. */
export const herself = (rooms) => ({
  id: 'her-eye',
  act: {
    name: 'herself',
    large: true,
    passes: true,
    fade: 0.9,
    lasts: 9,
    begin(it, w) {
      it.pane = nearest(w)
      it.away = w.reduced ? 0 : 900
      it.look = 0
      sound(it, w, 'hush', { volume: 0.8 })
    },
    hold(it, w) {
      it.look = Math.sign(w.hero.x - it.pane.x) * 14
    },
    step(it, w, dt) {
      const leaves = it.age > 15
      it.away = toward(it.away, leaves ? -1000 : 0, dt * 230)
      const goal = (w.hero.x - it.pane.x) * 0.12
      it.look = toward(it.look, Math.max(-20, Math.min(20, goal)), dt * 30)
      if (leaves && it.away <= -1000) it.over = true
    },
    paint(it, b, s) {
      const at = behindOf(it, s.w, it.pane)
      const [x, y] = [R(at.x + it.away), R(at.y)]
      b.ctx.drawImage(bust(), x - 560, y - 232)
      const beat = it.age % 5.2
      const shut = s.w.reduced || beat > 0.36 ? 0 : S((beat / 0.36) * Math.PI)
      herEye(b, x, y, it.look, shut)
    },
  },
  comes: {
    rooms,
    when: (w, it) => w.on(it.land, 'peeked') && isDry(w, w.hero.x, w.hero.y - 10),
    after: 5,
    once: true,
  },
})

// The three windows of the sunken library, and how long one has to look into them.
const panes = { left: across(48), right: across(57), top: floorOf(32), bottom: floorOf(38) + 4 }
const looking = 1.2

/** Remembers that she has looked into the small house. It is nobody's riddle, and nothing says so. */
export function peeks(land, w, dt) {
  const { x, y } = w.hero
  if (x < panes.left || x > panes.right || y < panes.top || y > panes.bottom || isDry(w, x, y - 10)) {
    land.state.peeks = 0
    return
  }
  land.state.peeks = (land.state.peeks ?? 0) + dt
  if (land.state.peeks > looking && !w.on(land, 'peeked')) w.set(land, 'peeked', true, true)
}

/** A stack of somebody's plates, or a rock: what the lantern stands on, one land farther off. */
export const stack = {
  act: {
    name: 'stack',
    paint(it, { d }) {
      const [x, y] = [R(it.x), R(it.y)]
      for (let n = 0; n < 20; n++) {
        const half = R(17 + n * 1.6 + 6 * S(n * 2.3))
        d(tone.deep, x - half - 1, y + n * 9, half * 2 + 2, 10)
        d('#17505f', x - half, y + n * 9, half * 2, 8)
        d(tone.rim, x - half, y + n * 9, half * 2 - 6, 1)
      }
    },
  },
}
