import { emit } from '../../../lighting/lights.js'
import { speck } from '../../kit/paint/raster.js'
import { playSong } from './whole-song.js'

// Somebody has left a place free at the end of what is drawn, exactly as large as she is when she sits. Once she sits in
// it, colour runs out of her over the hills (`behind/country.js`) and a little way over the ground to both sides.
const R = Math.round
const [grows, ebbs] = [5, 2.4]
// Head with headphones, back, knees, in pixels from the middle of her foot. Gaps between the strokes: it is only sketched.
const outline = [
  [
    [-9, -19],
    [-10, -26],
    [-6, -32],
    [0, -33],
    [6, -31],
    [9, -25],
    [8, -19],
    [3, -16],
    [-5, -16],
    [-9, -19],
  ],
  [
    [-6, -15],
    [-8, -7],
    [-8, 0],
    [-2, 0],
  ],
  [
    [4, -15],
    [6, -9],
    [12, -8],
    [14, -1],
    [8, 0],
  ],
]

const kind = {
  layer: -1,
  always: true,
  start(it) {
    it.grown = it.land.state.bloom = 0
    it.song = { at: 0 }
  },
  step(it, w, dt) {
    const h = w.hero
    const here = h.sit > 0.25 && Math.abs(h.x - it.x) < 11 && Math.abs(h.y - it.y) < 4
    if (here && !it.here) {
      w.noise('paper', it.x, it.y - 16)
      if (!w.kept(it)) {
        w.keep(it)
        w.event ??= 'secret'
      }
    }
    it.here = here
    it.grown = Math.max(0, Math.min(1, it.grown + (here ? dt / grows : -dt / ebbs)))
    it.land.state.bloom = it.grown
    w.set(it.land, it.sets, it.grown > 0.5)
    // There is no music here, only a draught, until there is all of it.
    playSong(it.song, w, dt, it.grown, { x: it.x, y: it.y - 40 })
    if (it.grown < 1 && Math.abs(h.x - it.x) < 420)
      w.hold('wind', {
        id: it.id,
        pitch: -5,
        gain: 0.22 * (1 - it.grown),
        x: it.x + 120,
        y: it.y,
        range: 520,
      })
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    if (it.grown) return meadow(it, b, x, y)
    if (it.here) return
    for (const line of outline)
      for (let n = 1; n < line.length; n++) {
        const [[u, v], [U, V]] = [line[n - 1], line[n]]
        const long = Math.max(Math.abs(U - u), Math.abs(V - v))
        for (let i = 0; i < long; i++)
          if ((i + n * 5) % 7 < 5)
            b.d('#dfeeff', x + R(u + ((U - u) * i) / long), y + R(v + ((V - v) * i) / long))
      }
    // It breathes, so slowly that one is not sure.
    if (!w.reduced) emit(b.ctx, x, y - 16, 30, 0x93beff, 0.35 + 0.2 * Math.sin(w.time * 1.1))
  },
}

/** Grass and flowers along the floor, as far as the colour has come. */
function meadow({ grown, left, right }, { d }, x, y) {
  const far = grown * 330
  for (let u = Math.max(left, x - far); u < Math.min(right, x + far); u++) {
    const a = speck(u, 1, 98)
    d(a < 0.3 ? '#fff3bb' : '#ffcc87', u, y)
    d('#8a7a5c', u, y + 1, 1, 3 + R(3 * speck(u >> 1, 2, 98)))
    if (a > 0.45) continue
    const tall = 2 + R(6 * speck(u, 3, 98))
    d(a < 0.2 ? '#a8905f' : '#6f7560', u, y - tall, 1, tall)
    if (a < 0.045) {
      d(a < 0.022 ? '#e08080' : '#fff3bb', u - 1, y - tall - 2, 3, 2)
      d('#a45658', u, y - tall - 1)
    }
  }
}

/** `left` and `right` in pixels: how far the floor is level. `sets` is on while the colours are out. */
export const emptyPlace = (options) => ({ kind, w: 20, h: 30, ...options })
