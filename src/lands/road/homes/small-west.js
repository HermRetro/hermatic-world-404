import { ink, cream, peach, rose } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { owl } from '../../kit/parts/creatures/owl.js'
import { iron, wood } from '../../kit/parts/rides/art.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { squares } from '../../squares/list.js'
import { ground } from './landmark.js'
import { gapOf, mend, night, placeOf } from './mend.js'
import { foam, water } from './water.js'

// Four small holes of the west and the shore: the owl's snag, the nesting box, the hollow pine and the basin.
const R = Math.round
const S = Math.sin

// ---- the owl's snag

const snag = placeOf('burrows-4')
const bough = { x: snag.x + 21, y: snag.y + 2 }
const trunk = still(90, 90, (b) => {
  const { d, line } = b
  const foot = 88
  for (let v = 0; v < 70; v++) {
    const half = R(10 + (v / 70) ** 3 * 5 + S(v * 0.3) * 0.7)
    const top = foot - 70 + v
    d(ink, 40 - half - 1, top, 2 * half + 3)
    d('#4b2a3d', 40 - half, top, 2 * half + 1)
    d('#6d3746', 40 - half, top, half + 2)
    d('#8f4d50', 40 - half, top, 4)
    if (v % 9 === 4) d('#3a2138', 40 - half + 5 + (v % 5), top, 7)
  }
  // It broke off up there in some winter.
  for (const [u, h] of [
    [30, 9],
    [34, 5],
    [40, 12],
    [46, 4],
  ]) {
    d(ink, u - 1, foot - 70 - h, 6, h + 1)
    d('#8f4d50', u, foot - 69 - h, 4, h)
    d('#e3b080', u, foot - 69 - h, 3, 1)
  }
  line(ink, 48, foot - 40, 76, foot - 46, 6)
  line('#6d3746', 48, foot - 40, 75, foot - 46, 4)
  line('#8f4d50', 48, foot - 41, 75, foot - 47, 1)
  line(ink, 32, foot - 26, 18, foot - 34, 4)
  line('#6d3746', 32, foot - 26, 19, foot - 34, 2)
  for (const [u, v] of [
    [24, 3],
    [55, 4],
    [30, 6],
  ])
    b.tuft(u, foot, v + 3)
})
// She looks at the nearest place on the road that is still missing its square.
const missing = Object.entries(squares)
  .filter(([art, { home }]) => home[0] === 'road' && home.length === 3 && art !== 'burrows-4')
  .map(([art, { home }]) => ({
    x: Number(home[1]) - bough.x,
    y: Number(home[2]) - bough.y,
    until: 'home:' + art,
  }))
  .sort((a, z) => Math.abs(a.x) - Math.abs(z.x))
const owlSnag = [
  mend('burrows-4', {
    x: snag.x,
    y: ground(snag.x),
    layer: -5,
    paint: (it, b) => trunk(b.ctx, it.x + 5, it.y + 4),
  }),
  gapOf('burrows-4', 'room'),
  // The bough carries whoever sits on it.
  {
    kind: {
      box: ({ x, y }) => ({ left: x - 14, right: x + 9, top: y, bottom: y + 4, ledge: true }),
    },
    id: 'snag-bough',
    ...bough,
    w: 24,
    h: 8,
    free: true,
  },
  owl({ id: 'snag-owl', ...bough, free: true, sleepy: true, knows: missing, when: 'home:burrows-4' }),
]

// ---- the nesting box

const box = placeOf('canopy-4')
const house = still(50, 90, ({ d }) => {
  const x = 25
  d(ink, x - 3, 34, 7, 56)
  d(wood.dark, x - 2, 34, 5, 56)
  d(wood.face, x - 2, 34, 2, 56)
  d(ink, x - 14, 11, 29, 27)
  for (let n = 0; n < 5; n++) {
    d(n % 2 ? '#7a4350' : '#8a4b55', x - 13 + n * 5 + (n > 2 ? 1 : 0), 12, 5, 25)
    d(rose, x - 13 + n * 5 + (n > 2 ? 1 : 0), 12, 1, 25)
  }
  for (let j = 0; j < 9; j++) {
    d(ink, x - 6 - j * 1.6, 2 + j, 13 + j * 3.2)
    d(j % 3 ? '#a45658' : '#7a3f42', x - 5 - j * 1.6, 2 + j, 11 + j * 3.2)
  }
  d(ink, x - 1, 38, 3, 3)
  d(ink, x - 7, 40, 15, 3)
  d(wood.light, x - 6, 41, 13, 1)
  d(ink, x - 5, 83, 11, 7)
  d('#573148', x - 4, 85, 9, 4)
})
function finch({ d }, x, y, way, wing, tone) {
  d(ink, x - 3, y - 3, 7, 5)
  d(tone, x - 2, y - 2, 5, 3)
  d(ink, x + way * 3 - 1, y - 4, 3, 3)
  d('#d9655a', x + way * 3, y - 4, 1, 2)
  d('#ffc571', x + way * 5, y - 3, 1, 1)
  d('#5a4a66', x - way * 5, y - 1, 3, 1)
  if (wing !== null) d('#5a4a66', x - 2, y - 3 - wing, 4, 2 + Math.abs(wing))
}
/** Two finches come and go from the first light to the last. */
const nest = mend('canopy-4', {
  x: box.x,
  y: ground(box.x),
  w: 200,
  h: 150,
  layer: -5,
  paint: (it, b) => house(b.ctx, it.x, it.y + 2),
  over(it, b, w, t, home) {
    if (!home || night(w) > 0.4) return
    for (const n of [0, 1]) {
      const p = ((w.reduced ? 0.2 : t * 0.09) + n * 0.5) % 1
      const perch = { x: box.x + 5 - n * 11, y: box.y + 1 }
      if (p < 0.45) {
        const hops = w.reduced ? 0 : Math.max(0, S(t * 7 + n * 3) - 0.7) * 6
        finch(b, perch.x, R(perch.y - hops), n ? -1 : 1, null, n ? '#efa855' : '#d48a59')
        continue
      }
      // Once round over the thicket and back.
      const u = (p - 0.45) / 0.55
      const x = perch.x + S(u * 2 * Math.PI) * (n ? -74 : 82)
      const y = perch.y - 34 * S(u * Math.PI) - 7 * Math.abs(S(u * 19))
      const way = Math.cos(u * 2 * Math.PI) * (n ? -1 : 1) > 0 ? 1 : -1
      finch(b, R(x), R(y), way, Math.floor(t * 12) % 2 ? 3 : -1, n ? '#efa855' : '#d48a59')
    }
  },
  step(it, w, dt, home) {
    if (home && night(w) < 0.4 && w.ticks % 540 === 0) w.noise('chirp', box.x, box.y, { soft: true })
  },
})

// ---- the pine: its knothole is a window

const pine = placeOf('marsh-4')
const knothole = mend('marsh-4', {
  x: pine.x,
  y: pine.y,
  w: 40,
  h: 40,
  layer: 2,
  atop(it, b, w, t, home) {
    const lit = night(w)
    if (!home || !lit) return
    const [x, y] = [pine.x, pine.y - 8]
    b.ctx.globalAlpha = lit
    b.disk(ink, x, y, 6)
    b.disk('#ed965b', x, y, 5)
    b.disk('#ffe2a0', x, y + 1, 3)
    // He goes past in there with something under his arm.
    const p = w.reduced ? 0.5 : (t * 0.05) % 1
    if (p < 0.3) {
      const u = R(x - 5 + (p / 0.3) * 9)
      b.d('#7a3f42', u - 1, y - 1, 3, 5)
      b.d('#7a3f42', u, y - 3, 2, 2)
    }
    b.d(ink, x - 1, y - 5, 1, 11)
    b.ctx.globalAlpha = 1
    emit(b.ctx, x, y, 42, undefined, 0.8 * lit)
  },
})

// ---- the basin

const lion = placeOf('waterworks-4')
const trough = { from: lion.x + 12, to: lion.x + 46 }
const stone = still(90, 60, (b) => {
  const { d } = b
  const [x, y] = [30, 56]
  // The stele with its hood, and a long low basin beside it.
  d(ink, x - 13, y - 33, 27, 35)
  d(iron.dark, x - 12, y - 32, 25, 33)
  d(iron.face, x - 12, y - 32, 9, 33)
  d(ink, x - 16, y - 38, 33, 7)
  d(iron.light, x - 15, y - 37, 31, 2)
  d(iron.face, x - 15, y - 35, 31, 3)
  for (const v of [22, 11]) d(ink, x - 12, y - v, 3, 1)
  d('#46625c', x + 4, y - 32, 8, 3)
  d('#91ac76', x + 5, y - 32, 5, 1)
  d(ink, x + 12, y - 12, 39, 14)
  d(iron.dark, x + 13, y - 11, 37, 12)
  d(iron.face, x + 13, y - 11, 37, 4)
  d(iron.light, x + 13, y - 11, 37, 1)
  d(ink, x + 16, y - 9, 31, 4)
  d('#91ac76', x + 34, y - 2, 9, 3)
})
const spring = mend('waterworks-4', {
  x: lion.x,
  y: lion.y,
  w: 120,
  h: 60,
  layer: -5,
  paint: (it, b) => stone(b.ctx, it.x + 15, it.y + 4),
  step(it, w, dt, home) {
    if (home && w.ticks % 160 === 0) w.noise('drip', trough.from + 6, lion.y - 8, { soft: true })
  },
  over(it, b, w, t, home) {
    if (!home) return
    const flow = w.reduced ? 0 : t
    const y = lion.y - 8
    // Out of the lion's mouth and over the rim of the basin.
    for (let u = 0; u < 13; u++) {
      const v = y + 1 + R((u / 13) ** 2 * 3)
      b.d(water.face, lion.x + 4 + u, v, 1, 2)
      if ((u + R(flow * 20)) % 5 < 2) b.d(water.skin, lion.x + 4 + u, v, 1, 1)
    }
    b.d(water.dark, trough.from + 1, y + 1, 31, 4)
    b.d(water.face, trough.from + 1, y + 1, 31, 1)
    for (let n = 0; n < 4; n++)
      b.d(water.light, trough.from + 2 + ((n * 9 + R(flow * 6)) % 26), y + 1 + (n % 2), 4, 1)
    foam(b, trough.from + 5, y + 2, 9, flow)
    if (night(w) > 0.5) return
    // Sparrows come to drink, one after the other.
    for (const n of [0, 1]) {
      const p = ((w.reduced ? 0.3 : t * 0.07) + n * 0.37) % 1
      if (p > 0.6) continue
      const u = trough.from + 17 + n * 12
      const dips = !w.reduced && S(t * 2.3 + n * 2) > 0.5 ? 2 : 0
      const from = Math.min(1, p / 0.06) * Math.min(1, (0.6 - p) / 0.06)
      const x = R(u + (1 - from) * 60)
      const v = R(y - 1 + dips - (1 - from) * 70)
      finch(b, x, v, n ? -1 : 1, from < 1 ? (Math.floor(t * 12) % 2 ? 3 : -1) : null, '#a88f7f')
    }
    b.d(speck(R(t * 2), 5) > 0.7 ? cream : peach, trough.from + 25, y + 1, 1, 1)
  },
})

export const smallWest = [
  owlSnag,
  nest,
  gapOf('canopy-4', 'sea'),
  gapOf('marsh-4', 'dusk', true),
  knothole,
  spring,
  gapOf('waterworks-4', 'room'),
]
