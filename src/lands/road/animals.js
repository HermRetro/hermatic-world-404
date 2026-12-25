import { ink, peach } from '../../art/brush.js'
import { emit } from '../../lighting/lights.js'
import { floorAt } from '../../trails/atlas.js'
import { halo } from '../kit/behind/marks.js'
import { speck } from '../kit/paint/raster.js'
import { digger, fireflies, jay as blue, magpie } from '../kit/parts/creatures/index.js'
import { prompts } from '../words.js'

// The new animals of the road, and what leaves, cones, flowers and snow do when she comes by. The old ones keep
// their habits.
const R = Math.round
const S = Math.sin
const at = (x) => ({ x, y: R(floorAt(x)) })
const near = (h, x, reach) => Math.abs(h.x - x) < reach && Math.abs(h.y - floorAt(h.x)) < 60
const scene = (id, x, w, own) => ({ kind: { layer: -2, ...own }, id, ...at(x), w, h: 90 })

// The jay looks down from the owl's snag, and carries what shines to its box in the west. Once the finches have the
// box it leaves her things alone.
const nest = { x: -2190, y: 60 }
const perch = { x: -1430, y: 104 }
const jay = {
  ...magpie({
    id: 'jay',
    dye: blue,
    nest: [nest.x - perch.x, nest.y - perch.y],
    when: '!home:canopy-4',
  }),
  ...perch,
  free: true,
}

// Leaves get up behind whoever runs, one after the other, and lie down again.
const leaves = scene('leaves', -2185, 230, {
  start: (it) => (it.last = 0),
  step(it, w) {
    const h = w.hero
    if (!near(h, it.x, 115) || Math.abs(h.vx) < 150 || !h.ground) return
    if (Math.abs(h.x - it.last) < 13) return
    it.last = h.x
    const colors = [['#d9655a', '#efa855', '#98544e'][R(Math.abs(h.x) / 13) % 3]]
    w.puff({ x: h.x - h.dir * 16, y: h.y - 2, count: 1, vy: -62, gravity: 46, colors })
  },
})

// Eyes under the great roots. They close pair by pair as she comes nearer, and open again behind her.
const pairs = [-2052, -2004, -1951, -1902, -1846, -1799].map((x, n) => ({ x, up: 40 + ((n * 23) % 31) }))
const eyes = scene('eyes', -1925, 320, {
  paint(it, { d }, w, t) {
    if (w.dark < 0.4) return
    for (const [n, { x, up }] of pairs.entries()) {
      const gap = Math.abs(w.hero.x - x)
      if (gap < 58 + n * 7 || (!w.reduced && (t + n * 1.7) % 5.3 < 0.16)) continue
      const y = R(floorAt(x)) - up
      const look = Math.sign(w.hero.x - x)
      for (const u of [-3, 2]) {
        d('#ffdc92', x + u, y, 2, 2)
        d(ink, x + u + (look > 0 ? 1 : 0), y, 1, 2)
      }
    }
  },
})

// Who shakes the rope has cones on her head.
const cones = scene('cones', -1595, 20, {
  start: (it) => (it.shaken = 0),
  step(it, w, dt) {
    const h = w.hero
    if (Math.abs(h.x - it.x) > 14 || !h.climbing || !h.vy) return
    const before = Math.floor(it.shaken / 0.9)
    it.shaken += dt
    if (Math.floor(it.shaken / 0.9) === before) return
    const x = h.x + (before % 2 ? 9 : -9)
    w.puff({ x, y: h.y - 58, count: 1, vy: -8, gravity: 210, colors: ['#98544e'] })
    w.noise('wood', x, h.y - 20, { soft: true })
  },
})

// The waterfall keeps a light that is carried past, a little longer than it is there.
const falls = scene('falls', 1595, 60, {
  start: (it) => (it.glow = 0),
  step(it, w, dt) {
    const shines = w.gear.tools.stick.lit || w.gear.lights().length > 0
    const goal = shines && near(w.hero, it.x, 90) ? 1 : 0
    it.glow += Math.max(-dt / 3, Math.min(dt, goal - it.glow))
  },
  paint(it, { d, ctx }, w, t) {
    if (it.glow <= 0) return
    emit(ctx, it.x, it.y - 60, 74, '#9fe8e0', it.glow * 0.8)
    for (let n = 0; n < 26; n++) {
      if (speck(n, 4, 12) > it.glow) continue
      const down = w.reduced ? speck(n, 2, 12) : (speck(n, 2, 12) + t * 0.5) % 1
      d(n % 3 ? '#b8e9e4' : '#fff3bb', it.x - 13 + speck(n, 1, 12) * 26, it.y - 112 + down * 104, 1, 3)
    }
  },
})

// Small flowers of the cave. They turn to her while she walks and stand up straight when she has gone.
const beds = Array.from({ length: 19 }, (_, n) => 4094 + n * 28 + R(speck(n, 1, 33) * 13))
const flowers = scene('cave-flowers', 4350, 560, {
  paint(it, { d }, w, t) {
    for (const [n, x] of beds.entries()) {
      const gap = w.hero.x - x
      const lean =
        Math.abs(gap) < 130 && Math.abs(w.hero.y - floorAt(w.hero.x)) < 50 ? Math.sign(gap) : 0
      const bend = lean * (Math.abs(gap) < 60 ? 3 : Math.abs(gap) < 95 ? 2 : 1)
      const y = R(floorAt(x))
      const tall = 7 + (n % 3) * 2
      for (let u = 0; u < tall; u++) d('#2f6f74', x + R((bend * u * u) / (tall * tall)), y - u)
      const [hx, hy] = [x + bend, y - tall]
      d(ink, hx - 2, hy - 2, 5, 3)
      d(lean ? '#fff3bb' : '#93e3dc', hx - 1, hy - 1, 3)
      d('#83d6cc', hx - 1 + (w.reduced ? 1 : R(1 + S(t + n) * 0.6)), hy - 2)
    }
  },
})

// Where she comes down hard, the branch above lets go of its snow.
const boughs = [7282, 7391, 7604, 7702].map((x, n) =>
  scene('bough-' + n, x, 70, {
    start: (it) => (it.bare = 0),
    hear(it, w, { name, x: from }) {
      if (!/thud|land/.test(name) || Math.abs(from - it.x) > 60 || it.bare > w.time) return
      shake(it, w)
    },
    step(it, w) {
      const h = w.hero
      const lands = h.ground && it.fell > 210
      it.fell = h.ground ? 0 : h.vy
      if (lands && near(h, it.x, 36) && !(it.bare > w.time)) shake(it, w)
    },
  }),
)
function shake(it, w) {
  it.bare = w.time + 20
  w.noise('rustle', it.x, it.y - 60, { soft: true })
  const colors = ['#ffffff', '#d8ebf0', '#a9c4da']
  for (const dx of [-16, 0, 16])
    w.puff({ x: it.x + dx, y: it.y - 74, count: 6, vy: -4, gravity: 120, colors })
}

// On the east bank of Lantern Hollow somebody has hung up three spoons.
const spoons = {
  kind: {
    layer: 0,
    reach: 14,
    start: (it) => (it.rang = -9),
    prompt: () => prompts.touch,
    use(it, w) {
      it.rang = w.time
      w.noise('chime', it.x, it.y - 20)
      return 'operate'
    },
    paint(it, { d, ctx }, w) {
      const { x, y } = it
      const since = w.time - it.rang
      const swing = since < 3 && !w.reduced ? (3 - since) / 3 : 0
      d(ink, x - 11, y - 38, 23, 4)
      d('#98544e', x - 10, y - 37, 21, 2)
      d('#e69468', x - 10, y - 37, 21)
      d(ink, x - 11, y - 36, 4, 36)
      d('#98544e', x - 10, y - 36, 2, 36)
      for (const [n, u] of [-3, 3, 9].entries()) {
        const dx = R(S(since * 9 + n * 2) * 2 * swing)
        d('#6d6a8a', x + u, y - 34, 1, 5 + n)
        d(ink, x + u - 1 + dx, y - 29 + n, 4, 10)
        d('#a7a4bd', x + u + dx, y - 28 + n, 2, 5)
        d('#dcd9e6', x + u + dx, y - 23 + n, 2, 3)
      }
      if (since < 1.2) halo(ctx, x + 3, y - 24, 12, peach)
    },
  },
  id: 'spoons',
  x: 486,
  y: 459,
  w: 22,
  h: 38,
}

export const animals = [
  jay,
  { ...digger({ id: 'digger', face: -1, naps: [23, 5] }), ...at(-745) },
  { ...fireflies({ id: 'fireflies' }), x: -660, y: R(floorAt(-660)) - 44 },
  [leaves, eyes, cones, falls, flowers, boughs, spoons],
]
