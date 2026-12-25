import { ink, cream, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { forecastAt } from '../../../nature/simulation.js'
import { combination } from '../../../interiors/places.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { load } from '../../kit/parts/loads/load.js'
import { note } from '../../kit/parts/notes/note.js'
import { booth, counter, toadAt } from '../blocks/toll.js'
import { papers } from '../texts.js'
import { ground } from './landmark.js'
import { gapOf, mend, night, placeOf } from './mend.js'

// Four small holes between the mill and the caverns: the flag, the turf beside the booth, the wall of the ruins and the
// path with the blue mushrooms.
const R = Math.round

// ---- the flag tells the next weather

const flag = placeOf('harbour-4')
// White for snow and blue for rain, and a mark for whoever sees no difference between the two.
const signs = {
  clear: ['#c8434f', null],
  snow: ['#f4fdff', ['..o..', 'o.o.o', '.ooo.', 'o.o.o', '..o..']],
  rain: ['#5fb7e6', ['..o..', '.ooo.', 'ooooo', 'ooooo', '.ooo.']],
  fog: ['#a9a2b4', ['ooooo', '.....', 'ooooo', '.....', 'ooooo']],
  storm: ['#ffd36e', ['...oo', '..oo.', '.oooo', '..oo.', '.oo..']],
}
const known = (weather) => (weather === 'wind' || weather === 'stars' ? 'clear' : weather)
/** The weather that comes after the one there is, within the next ten minutes. */
function next(world) {
  const at = (ahead) => known(forecastAt({ ...world, seconds: world.seconds + ahead }, flag.x).weather)
  const now = at(0)
  for (let ahead = 20; ahead <= 600; ahead += 20) if (at(ahead) !== now) return at(ahead)
  return now
}
const vane = mend('harbour-4', {
  x: flag.x,
  y: ground(flag.x),
  w: 60,
  h: 110,
  layer: 2,
  start: (it) => (it.tells = null),
  step(it, w, dt, home) {
    if (home && (it.tells === null || w.ticks % 240 === 0)) it.tells = next(w.game.world)
  },
  atop(it, b, w, t, home) {
    if (!home || !it.tells) return
    const [tone, mark] = signs[it.tells]
    // It waves with the cloth it is sewn on, see the flag in `src/trails/scenery/lake-life.js`.
    const { x } = flag
    const y = flag.y - 8 + R(2 * Math.sin(t * 4 + 3.8))
    for (let j = -7; j <= 7; j++) {
      const half = 7 - Math.abs(j)
      b.d(ink, x - half - 1, y + j, 2 * half + 3)
      b.d(it.tells === 'clear' ? '#7a3044' : tone, x - half, y + j, 2 * half + 1)
    }
    if (!mark) return
    for (const [v, row] of mark.entries())
      for (const [u, dot] of [...row].entries()) if (dot === 'o') b.d(ink, x - 2 + u, y - 2 + v, 1, 1)
  },
})

// ---- the turf, and a drawer that nobody could open for years

const turf = placeOf('overflow-6')
const evening = (w) => w.hour() >= 17.75 || w.hour() < 5
const lawn = mend('overflow-6', {
  x: turf.x,
  y: turf.y,
  w: 60,
  h: 40,
  layer: 2,
  atop(it, b, w, t, home) {
    if (!home) return
    // Better grass than anywhere else on the road.
    for (let n = 0; n < 9; n++) {
      const x = turf.x - 15 + n * 4
      const high = 3 + R(speck(n, 41) * 5)
      const wind = w.reduced ? 0 : R(Math.sin(t * 1.2 + n) * 0.8)
      b.d('#4d7a5e', x, ground(x) - high + 1, 2, high)
      b.d('#91ac76', x + wind, ground(x) - high, 1, 3)
    }
    if (evening(w)) toadAt(b, turf.x, ground(turf.x), w, t)
    drawer(b)
  },
})
function drawer({ d }) {
  const { x, y } = counter
  d(ink, x - 9, y - 1, 20, 9)
  d('#ac6550', x - 8, y, 18, 7)
  d('#6d3746', x - 8, y, 18, 2)
  d(peach, x - 8, y + 2, 18, 1)
  d('#ffcc87', x, y + 4, 3, 2)
}
const seed = load({
  name: 'seed',
  id: 'booth-seed',
  x: booth + 27,
  y: ground(booth + 27),
  w: 10,
  h: 10,
  weight: 0.5,
  when: 'home:overflow-6',
  paint(b) {
    b.d(ink, 2, 1, 7, 9)
    b.d(ink, 1, 3, 9, 6)
    b.d('#8f4d50', 2, 3, 7, 6)
    b.d('#d48a59', 3, 2, 5, 5)
    b.d(peach, 3, 3, 2, 2)
    b.d('#91ac76', 5, -1, 1, 3)
  },
})
const change = note({
  id: 'road/change',
  leaves: papers.change,
  look: 'notice',
  when: 'home:overflow-6',
  x: counter.x,
  y: counter.y + 1,
  free: true,
})

// ---- the wall has a window, and that says something

const wall = placeOf('undercroft-4')
// The order the old dials want, as the window throws it onto the grass: a star, a moon or a sun each.
const beams = [
  ['..o..', '..o..', 'ooooo', '..o..', '..o..'],
  ['.ooo.', 'oo...', 'oo...', 'oo...', '.ooo.'],
  ['o.o.o', '.ooo.', 'ooooo', '.ooo.', 'o.o.o'],
]
const lantern = mend('undercroft-4', {
  x: wall.x,
  y: ground(wall.x),
  w: 160,
  h: 80,
  layer: 2,
  atop(it, b, w, t, home) {
    const lit = night(w)
    if (!home || !lit) return
    const { d, ctx } = b
    const [x, y] = [wall.x, wall.y - 8]
    ctx.globalAlpha = lit
    d('#ffe2a0', x - 5, y - 5, 11, 11)
    d('#ed965b', x - 5, y + 3, 11, 3)
    d('#7a4350', x, y - 5, 1, 11)
    d('#7a4350', x - 5, y, 11, 1)
    // Three patches of light on the ground, and in each of them a shadow.
    for (const n of [0, 1, 2]) {
      const u = x - 78 + n * 31
      const v = ground(u + 14)
      ctx.globalAlpha = 0.6 * lit
      for (let j = 0; j < 14; j++) d(j < 2 ? '#ed965b' : '#ffd98f', u + j, v - 13 + j, 17, 1)
      ctx.globalAlpha = lit
      for (const [j, row] of beams[combination[n]].entries())
        for (const [i, dot] of [...row].entries())
          if (dot === 'o') d('#5c3249', u + 5 + 2 * i + 2 * j, v - 11 + 2 * j, 2, 2)
    }
    ctx.globalAlpha = 1
    emit(ctx, x, y, 60, undefined, 0.9 * lit)
    emit(ctx, x - 24, ground(x - 24) - 6, 44, undefined, 0.35 * lit)
  },
})

// ---- the mushrooms go ahead of her

const stems = Array.from({ length: 28 }, (_, n) => ({
  x: 4080 + n * 20 + R(speck(n, 51) * 9),
  high: 6 + R(speck(n, 52) * 9),
  wide: 3 + R(speck(n, 53) * 2),
}))
const cap = still(16, 8, ({ d }) => {
  d(ink, 3, 1, 10, 6)
  d(ink, 1, 3, 14, 4)
  d('#3f8fb8', 4, 2, 8, 4)
  d('#3f8fb8', 2, 4, 12, 2)
  d('#a5f3ee', 4, 2, 5, 1)
  d(cream, 6, 3, 2, 1)
})
const mushrooms = mend('mines-4', {
  x: 4350,
  y: ground(4350),
  w: 600,
  h: 200,
  layer: 2,
  start: (it) => (it.glow = stems.map(() => 0)),
  step(it, w, dt, home) {
    const h = w.hero
    const here = home && Math.abs(h.y - ground(h.x)) < 60
    for (const [n, { x }] of stems.entries()) {
      const ahead = (x - h.x) * h.dir
      const goal = here && ahead > -26 && ahead < 150 ? 1 : 0
      // The nearer ones are first, so they light one after another.
      const speed = goal ? Math.max(0.6, 5 - ahead / 40) : 0.7
      const before = it.glow[n]
      it.glow[n] += Math.max(-speed * dt, Math.min(speed * dt, goal - before))
      if (before < 0.5 && it.glow[n] >= 0.5) w.noise('drop', x, ground(x), { soft: true })
    }
  },
  atop(it, b, w, t, home) {
    if (!home) return
    const { d, ctx } = b
    for (const [n, { x, high, wide }] of stems.entries()) {
      const y = ground(x) + 1
      d(ink, x - 1, y - high, 4, high)
      d('#7fb7c4', x, y - high, 2, high)
      cap(ctx, x + 1, y - high + 3)
      const lit = it.glow[n]
      if (!lit) continue
      ctx.globalAlpha = lit
      d('#dffcf4', x + 1 - wide, y - high - 2, 2 * wide, 2)
      ctx.globalAlpha = 1
      emit(ctx, x + 1, y - high, 26 + 16 * lit, '#7fe6ff', 0.8 * lit)
    }
  },
})

export const smallMiddle = [
  vane,
  gapOf('harbour-4', 'sea', true),
  gapOf('overflow-6', 'dusk', true),
  lawn,
  seed,
  change,
  gapOf('undercroft-4', 'room', true),
  lantern,
  gapOf('mines-4', 'stars', true),
  mushrooms,
]
