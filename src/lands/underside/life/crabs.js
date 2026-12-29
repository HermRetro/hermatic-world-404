import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { plot } from '../../kit/parts/loads/pictures.js'
import { upended } from '../../kit/paint/upended.js'
import { brass, cream, glass, rose } from './tones.js'

// Four crabs with towels, who know how the shower works. In on its right half they fall up to the ceiling, there
// they step through its middle, fall down on the gallery, off the end of that, and go to the back of the line.
// Whoever watches them once knows the way of the iron. When the water stops, they wait.
const [left, top] = [1200, 2564]
const x = (col) => left + col * size
const y = (row) => top + row * size
const pace = 30

// Where each part of the round begins, how it is gone, and whether that is done head down.
const round = [
  { x: x(136), y: y(34), by: 'foot' },
  { x: x(138.4), y: y(34), by: 'foot' },
  { x: x(139.6), y: y(35), by: 'foot' },
  { x: x(146.4), y: y(35), by: 'foot' },
  { x: x(147.6), y: y(34), by: 'foot', waits: true },
  { x: x(150.4), y: y(34), by: 'water', turned: true },
  { x: x(150.4), y: y(19), by: 'foot', turned: true, waits: true },
  { x: x(148.6), y: y(19), by: 'air' },
  { x: x(146.6), y: y(23), by: 'foot' },
  { x: x(137.6), y: y(23), by: 'air' },
]
const seconds = round.map((from, n) => {
  const to = round[(n + 1) % round.length]
  const far = Math.hypot(to.x - from.x, to.y - from.y)
  return from.by === 'foot' ? far / pace : from.by === 'water' ? far / 190 : Math.sqrt((2 * far) / 700)
})
const whole = seconds.reduce((a, b) => a + b)
const tall = 13

const rows = [
  [
    '.KK..........KK.',
    'KooK.KK..KK.KooK',
    'KoKK.Kw..wK.KKoK',
    '.KoKKKKKKKKKKoK.',
    '..KooooooooooK..',
    '..KoYYooooooRK..',
    '..KooooooooRRK..',
    '...KKKKKKKKKK...',
    '..K.K.K..K.K.K..',
  ],
  [
    '................',
    '.KK..KK..KK..KK.',
    'KooK.Kw..wK.KooK',
    'KoKKKKKKKKKKKKoK',
    '.KKoooooooooooK.',
    '..KoYYooooooRK..',
    '..KooooooooRRK..',
    '...KKKKKKKKKK...',
    '.K.K.K....K.K.K.',
  ],
]
const tones = { K: ink, o: rose[2], Y: rose[3], R: rose[1], w: cream }

const kind = {
  layer: 7,
  reach: 12,
  start(it) {
    it.clock = (whole * it.n) / it.many
    it.waved = -9
    Object.assign(it, position(it.clock))
  },
  both: true,
  prompt: () => 'Greet',
  // They stop beside whoever stands under the iron. What she came for goes first.
  first: () => -30,
  use(it, w) {
    it.waved = w.time
    w.noise('crab', it.x, it.y)
    return 'use'
  },
  step(it, w, dt) {
    const at = part(it.clock)
    const shower = (it.shower ??= it.land.things.find((one) => one.name === 'shower'))
    const dry = w.on(it.land, 'shower-off') || !shower.kind.wets(shower, it.y - it.h / 2)
    // Whoever has gone in comes out. Whoever has not stands in line, with a little distance.
    it.others ??= it.land.things.filter((one) => one.kind === kind)
    const crowded = it.others.some((one) => {
      if (one === it || !one.rests) return false
      const ahead = (one.clock - it.clock + whole) % whole
      return ahead < 1.2 && Math.hypot(one.x - it.x, one.y - it.y) < 20
    })
    const stops =
      round[at.leg].by === 'foot' && ((round[at.leg].waits && dry && at.far < 0.3) || crowded)
    it.rests = stops || w.time - it.waved < 1.6
    if (it.rests) return
    it.clock = (it.clock + dt) % whole
    const before = it.turned
    Object.assign(it, position(it.clock))
    if (before !== it.turned && Math.abs(w.hero.x - it.x) < 320)
      w.noise('plip', it.x, it.y, { volume: 0.4 })
  },
  paint(it, b, w, t) {
    const waves = w.time - it.waved < 1.6
    const walks = !it.rests && round[it.leg].by === 'foot' && !w.reduced
    const step = waves
      ? Math.floor((w.time - it.waved) * 5) % 2
      : walks
        ? Math.floor(t * 7 + it.n) % 2
        : 0
    const draw = () => {
      const [u, v] = [Math.round(it.x), Math.round(it.y)]
      plot(b, rows[step], tones, u - 8, v - 9)
      // The towel over his back, everybody's in a colour of his own.
      const towel = [glass[2], cream, brass[3], glass[1]][it.n % 4]
      b.d(ink, u - 5, v - 7, 9, 6)
      b.d(towel, u - 4, v - 7, 7, 5)
      b.d(rose[1], u - 4, v - 4, 7, 1)
    }
    if (it.turned) upended(it, b, draw)
    else draw()
  },
}

function part(clock) {
  for (const [leg, long] of seconds.entries()) {
    if (clock < long) return { leg, far: clock / long }
    clock -= long
  }
  return { leg: 0, far: 0 }
}

function position(clock) {
  const { leg, far } = part(clock)
  const [from, to] = [round[leg], round[(leg + 1) % round.length]]
  const turned = !!from.turned
  const x = from.x + (to.x - from.x) * far
  const falls = from.by === 'air' ? far * far : far
  // Their foot is on the other side of them, on the ceiling.
  const y = from.y + (to.y - from.y) * falls + (turned ? tall : 0)
  return { x, y, leg, far, turned }
}

/** All of them, evenly along their round. */
export const queue = ({ id, many = 4 }) => {
  return Array.from({ length: many }, (_, n) => ({
    id: id + '-' + n,
    kind,
    n,
    many,
    ...position((whole * n) / many),
    w: 18,
    h: tall,
  }))
}
