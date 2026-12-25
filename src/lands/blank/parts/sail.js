// The sheet of paper that carries her from the sky down to the fire where the game began. The first time it
// only goes down. From then on it waits at whichever end she left it.
import { still } from '../../kit/paint/decor.js'
import { ride } from '../../kit/parts/rides/ride.js'

/** The way it takes, in world pixels: past the big letters, over the pines, to the first campfire. */
const way = [
  { x: -900, y: -900 },
  { x: -250, y: -300 },
]
const landing = { x: 70, y: 238 }
// It sways like a leaf: three swings of this many pixels to each side.
const swings = 3
const broad = 60
/** Left alone it takes 11 seconds. With a direction held it is three times as fast. */
const slow = 11
const hurried = 3

const sheet = still(48, 16, (b) => {
  for (let u = 0; u < 44; u++) {
    const v = Math.round(5 + 3 * Math.cos((u / 43) * Math.PI * 2))
    b.d('#11172f', 2 + u, v - 1, 1, 5)
    b.d(u > 30 ? '#e9e4d4' : '#fffdf2', 2 + u, v, 1, 2)
    b.d('#b9b4b0', 2 + u, v + 2, 1, 1)
  }
})
const folded = still(20, 30, (b) => {
  b.d('#11172f', 2, 1, 15, 28)
  b.d('#fffdf2', 3, 2, 13, 26)
  b.d('#e9e4d4', 9, 2, 1, 26)
  b.d('#d3cdc2', 3, 26, 13, 2)
  b.d('#9f514b', 9, 3, 2, 2)
})

// Between the points of its way it swings from side to side, wide in the middle and not at all at the ends.
function swaying(points) {
  const list = []
  for (let i = 1; i < points.length; i++) {
    const [a, z] = [points[i - 1], points[i]]
    for (let n = i === 1 ? 0 : 1; n <= 24; n++)
      list.push({ x: a.x + ((z.x - a.x) * n) / 24, y: a.y + ((z.y - a.y) * n) / 24, bend: 4 })
  }
  const last = list.length - 1
  return list.map((p, n) => {
    const u = n / last
    const lean = broad * Math.sin(Math.PI * u) * Math.sin(2 * Math.PI * swings * u)
    return { ...p, x: p.x + lean, y: p.y + Math.abs(lean) * 0.25 }
  })
}

const known = (it, w) => w.on(it.land, 'sailed')

// Until somebody has sailed on it nothing waits for her down there.
function withhold(it, w) {
  const far = it.parts.find(({ which }) => which === 1)
  const { prompt, wants } = far.kind
  far.kind = {
    ...far.kind,
    prompt: (end) => (known(it, w) ? prompt(end, w) : null),
    wants: (end) => (known(it, w) ? wants(end, w) : null),
  }
}

const paper = ride({
  w: 48,
  h: 14,
  word: 'Sit on',
  stance: 'sit',
  seat: { y: 3 },
  bore: null,
  pull: 0,
  lay: (it, w, points) => swaying(points),
  pace(it) {
    const even = it.line.length / slow / it.fast
    return it.trip.will * it.way > 0 ? hurried * even : even / 0.6
  },
  start: withhold,
  arrive(it, w, h) {
    if (h) w.set(it.land, 'sailed', true, true)
  },
  paint(it, b, w) {
    if (it.trip || it.bound !== null) sheet(b.ctx, it.x, it.y + 6)
    else if (it.s < 1) folded(b.ctx, it.x, it.y - 8)
    else folded(b.ctx, it.x + 14, it.y)
  },
})

/** The sheet, for the place where it hangs on its nail. */
export const sail = (more) => paper({ to: [...way, landing], ...more })
