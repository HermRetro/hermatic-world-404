import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { shelf } from '../../kit/parts/movers/machinery.js'

// The big one: a newt as long as a carriage, put together from round slices, so that it can lie in any bend.
const R = Math.round
const skin = { back: '#173a42', rim: '#4f9c92', side: '#245058', belly: '#c57351', pale: '#e79a7c' }
const far = { back: '#10293a', rim: '#1d4a55', side: '#143140', belly: '#6d3945', pale: '#7a4348' }

/** How long it is, in pixels, and how far apart its slices lie. */
export const long = 416
export const slice = 6

// Shoulders, a full belly, and a tail that is half of it.
const shape = [
  [0, 15],
  [40, 19],
  [120, 23],
  [180, 20],
  [214, 15],
  [300, 9],
  [380, 4],
  [long, 1],
]
/** How thick it is so many pixels behind its head. */
export function thick(s) {
  const n = shape.findIndex(([at]) => at >= s)
  if (n < 1) return shape[0][1]
  const [[a, p], [b, q]] = [shape[n - 1], shape[n]]
  return p + ((q - p) * (s - a)) / (b - a)
}

const dot = shelf((tone, r, tall) =>
  still(2 * r + 3, 2 * tall + 3, ({ disk }) => disk(tone, r + 1, tall + 1, r, tall)),
)
const put = (b, tone, x, y, r, tall = r) => {
  const [w, h] = [Math.max(1, R(r)), Math.max(1, R(tall))]
  dot(tone, w, h)(b.ctx, x, y + h + 1.5)
}

// A leg that rows: an arm, a forearm, and a hand with four fingers spread in the water.
function leg(b, x, y, face, swing, c) {
  const back = -face
  const [ex, ey] = [x + back * (8 + 6 * swing), y + 13]
  const [hx, hy] = [ex + back * (7 + 5 * swing), ey + 9 - 7 * swing]
  for (const [tone, more] of /** @type {[string, number][]} */ ([
    [ink, 2],
    [c.back, 0],
  ])) {
    for (let i = 0; i <= 4; i++) {
      put(b, tone, x + ((ex - x) * i) / 4, y + ((ey - y) * i) / 4, 5 + more)
      put(b, tone, ex + ((hx - ex) * i) / 4, ey + ((hy - ey) * i) / 4, 3.4 + more)
    }
    for (let i = 0; i < 4; i++) {
      const a = 0.15 + i * 0.5 - swing * 0.5
      for (let n = 1; n < 4; n++)
        put(b, tone, hx + back * Math.cos(a) * n * 3.2, hy + Math.sin(a) * n * 3.2, 1 + more / 2)
    }
  }
  for (let i = 0; i < 4; i++) {
    const a = 0.15 + i * 0.5 - swing * 0.5
    b.d(c.pale, hx + back * Math.cos(a) * 10, hy + Math.sin(a) * 10, 2, 2)
  }
}

// Three soft feathers that stand up behind the head, with a fringe on both sides.
function frill(b, x, y, face, t, c, folded) {
  for (const [tone, more] of /** @type {[string, number][]} */ ([
    [ink, 1],
    [c.belly, 0],
  ]))
    for (let n = 0; n < 3; n++) {
      let [u, v] = [x - face * n * 4, y - 9 + n * 5]
      let a = (folded ? -2.75 : -2.05) - n * (folded ? 0.2 : 0.42) + 0.12 * Math.sin(t * 1.1 + n * 1.4)
      const reach = (folded ? 26 : 34) - n * 3
      for (let i = 0; i < reach; i += 2) {
        u += face * Math.cos(a) * 2
        v += Math.sin(a) * 2
        a -= 0.03 + 0.014 * Math.sin(t * 1.1 + n + i * 0.2)
        put(b, tone, u, v, 1.3 + more)
        if (i % 4 || i < 5) continue
        const wide = 7 * Math.sin((i / (reach + 3)) * Math.PI) + 2
        for (const side of [-1, 1])
          for (let k = 2; k < wide; k += 2) {
            const [p, q] = [
              u - side * face * Math.sin(a) * k + face * k * 0.35 * Math.cos(a),
              v + side * Math.cos(a) * k + k * 0.35 * Math.sin(a),
            ]
            b.d(
              more ? ink : k > wide - 3 ? c.pale : c.belly,
              R(p) - more,
              R(q) - more,
              2 + 2 * more,
              2 + 2 * more,
            )
          }
      }
    }
}

const [wide, tall] = [76, 50]
// A broad flat head that looks to the right, with a mouth that was made for one long smile. `lid` 0 to 2.
const face = shelf((lid) =>
  still(wide, tall, ({ d, disk, line }) => {
    const [x, y] = [34, 25]
    for (const [tone, more] of /** @type {[string, number][]} */ ([
      [ink, 2],
      [skin.rim, 1],
      [skin.back, 0],
    ])) {
      disk(tone, x - 6, y, 24 + more, 18 + more)
      disk(tone, x + 14, y + 3, 22 + more, 13 + more)
    }
    disk(skin.side, x - 4, y + 2, 21, 14)
    disk(skin.side, x + 14, y + 5, 19, 9)
    // The lower jaw is as warm as the belly.
    disk(skin.belly, x + 8, y + 12, 23, 5)
    disk(skin.pale, x + 14, y + 11, 15, 2)
    for (let u = 0; u < 34; u++) d(ink, x + u, y + 10 - R(4 * Math.sin((u / 34) * 1.7) - 2), 1, 2)
    d(ink, x + 30, y - 1, 3, 2)
    for (const [u, v, r] of [
      [-22, -6, 3],
      [-14, -12, 2],
      [2, -14, 2],
      [18, -7, 2],
      [-24, 4, 2],
    ])
      disk('#0f2a33', x + u, y + v, r)
    // One eye, as wide as a square of the wall, and its pupil lies level.
    disk(ink, x + 7, y - 6, 10)
    disk(skin.rim, x + 7, y - 6, 9)
    disk('#ed965b', x + 7, y - 6, 8)
    disk('#ffcc87', x + 7, y - 7, 7, 6)
    if (lid < 2) {
      d(ink, x + 1, y - 7, 13, 4)
      d(ink, x + 3, y - 8, 9, 6)
      d('#fff3bb', x + 3, y - 11, 4, 2)
    }
    if (lid) {
      const deep = lid === 2 ? 17 : 8
      for (let v = 0; v < deep; v++) {
        const half = R(9 * Math.sqrt(Math.max(0, 1 - ((v - 8) / 9) ** 2)))
        d(v === deep - 1 ? ink : skin.side, x + 7 - half, y - 14 + v, 2 * half + 1)
      }
    }
    line(skin.rim, x - 20, y - 11, x - 4, y - 17)
  }),
)

/**
 * Paints it. `spine` holds a point `[x, y]` for every slice, from its neck to the tip of its tail; `look` is
 * which way its head is turned, `lid` how far its eye is shut, `row` how its legs go, `folded` when there is no room for its feathers.
 */
export function newt(b, spine, { look, lid = 0, row = 0, folded = false, t }) {
  const at = (s) => spine[Math.min(spine.length - 1, R(s / slice))]
  const facing = (s) => Math.sign(at(s - 14)[0] - at(s + 14)[0]) || look
  const swing = (n) => 0.5 + 0.5 * Math.sin(row + n)
  // Whatever is on its far side first, darker.
  for (const [s, n] of [
    [196, 2.2],
    [44, 0.4],
  ])
    leg(b, at(s)[0] - 6, at(s)[1] + 4, facing(s), swing(n + Math.PI), far)
  const [hx, hy] = spine[0]
  frill(b, hx - look * 2, hy - 3, look, t + 0.8, far, folded)
  // The tail is flat and has a seam above and below.
  for (let n = spine.length - 1; n > 0; n--) {
    const s = n * slice
    if (s < 170) break
    const fin = thick(s) + 7 * Math.sin(Math.min(1, (s - 170) / 246) ** 0.8 * Math.PI) + 1
    put(b, ink, spine[n][0], spine[n][1], 4, fin + 1)
  }
  for (let n = spine.length - 1; n > 0; n--) {
    const s = n * slice
    if (s < 170) break
    const fin = thick(s) + 7 * Math.sin(Math.min(1, (s - 170) / 246) ** 0.8 * Math.PI)
    put(b, n % 4 ? '#6d3945' : skin.belly, spine[n][0], spine[n][1], 4, fin)
  }
  for (const [tone, more, up] of /** @type {[string, number, number][]} */ ([
    [ink, 2, 0],
    [skin.rim, 0.6, 1],
    [skin.back, 0, 0],
  ]))
    for (let n = spine.length - 1; n >= 0; n--)
      put(b, tone, spine[n][0], spine[n][1] - up, thick(n * slice) + more)
  for (let n = spine.length - 1; n >= 0; n--) {
    const r = thick(n * slice)
    if (r > 3) put(b, skin.side, spine[n][0], spine[n][1] + 1, r * 0.9, r * 0.7)
  }
  // Where it hangs upright one sees its back.
  const level = (n) => {
    const [p, q] = [spine[Math.max(0, n - 2)], spine[Math.min(spine.length - 1, n + 2)]]
    return Math.abs(p[0] - q[0]) / (Math.hypot(p[0] - q[0], p[1] - q[1]) || 1)
  }
  for (let n = R(300 / slice); n >= 0; n--) {
    const [r, flat] = [thick(n * slice), level(n)]
    if (flat > 0.35)
      put(b, skin.belly, spine[n][0], spine[n][1] + r * (1 - 0.3 * flat), r * 0.6, r * 0.32 * flat)
  }
  // Spots, no two alike, dark on its back and dark on its belly.
  for (let n = 3; n < spine.length - 8; n += 2) {
    const r = thick(n * slice)
    const k = (n * 7) % 5
    put(
      b,
      '#0f2a33',
      spine[n][0],
      spine[n][1] - r * (0.15 + 0.12 * k),
      Math.max(1, r * (0.1 + 0.05 * k)),
    )
    if (n * slice < 280 && k < 3 && level(n) > 0.6)
      b.d('#6d3945', spine[n][0], spine[n][1] + r * 0.72, 3, 2)
  }
  for (const [s, n] of [
    [196, 2.2],
    [44, 0.4],
  ])
    leg(b, at(s)[0], at(s)[1] + 9, facing(s), swing(n), skin)
  b.ctx.save()
  b.ctx.translate(R(hx + look * 12), R(hy))
  if (look < 0) b.ctx.scale(-1, 1)
  face(lid)(b.ctx, 4, tall / 2)
  b.ctx.restore()
  frill(b, hx - look * 5, hy, look, t, skin, folded)
}
