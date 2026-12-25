import { mood, since, beat, pleases } from './being.js'
import { animal, blinks } from './manners.js'
import { pose, redraw } from './art.js'
import { stand, face } from '../../steer.js'
import { fits, footingAt } from '../../body.js'
import { hand } from '../loads/load.js'
import { loose } from './mouths.js'

const colors = { a: '#fff5d9', b: '#e79a8b', c: '#bf7161', n: '#3a3656', N: '#22243f' }
const sit = [
  '.......KKKK...',
  '......KnnnnK..',
  '......KnwKnKK.',
  '.....KnnKKnYYK',
  '....KnnnbbbKK.',
  '..KKnnNnbbbK..',
  'KKnnNNnbaaK...',
  'KNNKKNbaaK....',
  '.KK..KKKK.....',
  '......KgKg....',
]
const shut = redraw(sit, 2, '......KnnnnKK.')
const beats = [
  [
    '..KK..........',
    '..KnKK........',
    '...KnnKK.KKKK.',
    'KK.KNnnnKnnnnK',
    'KnKKKNnnnnwKYK',
    '.KnnnnnnbbbKK.',
    '..KKKaaaaKK...',
    '.....KKKK.....',
  ],
  [
    '..............',
    '.........KKKK.',
    'KK......KnnnnK',
    'KnKKKKKKnnwKYK',
    '.KnnnnnnbbbKK.',
    'KNNNNNnaaaK...',
    '.KKKKKKKKK....',
    '..............',
  ],
  [
    '..............',
    '.........KKKK.',
    'KK...KKKKnnnnK',
    'KnKKKnnnnnwKYK',
    '.KnnnNnnbbbKK.',
    '..KKNnnaKKK...',
    '...KNnK.......',
    '....KK........',
  ],
].map((rows) => pose(rows, { foot: 7, colors }))
const sits = pose(sit, { foot: 7, colors })
const blink = pose(shut, { foot: 7, colors })
const round = 26

const kind = animal('skip', {
  layer: 3,
  start(it) {
    it.side = 0
    it.placed = [
      [it.homeX, it.homeY],
      [it.homeX + it.over[0], it.homeY + it.over[1]],
    ]
    it.wait = it.every
    mood(it, 'sit')
  },
  hum: () => 'bird',
  hear(it, w, { name }) {
    if (it.mood === 'sit' && pleases(it, name)) mood(it, 'pale')
  },
  step(it, w, dt) {
    if (it.mood === 'fly') {
      // One turn in the air to calm down, back to where it sat.
      const [x, y] = it.placed[it.side]
      const u = Math.min(1, since(it) / 2.2)
      it.under = null
      const before = it.x
      it.x = x + Math.sin(u * Math.PI * 2) * 40
      it.y = y - Math.sin(u * Math.PI) * 46
      face(it, it.x + (it.x - before) * 900)
      if (u === 1) mood(it, 'sit')
      return
    }
    if (it.mood === 'pale') {
      if (since(it) > 1.1) jump(it, w)
      return
    }
    stand(w, it, dt)
    if (it.fear > 0.7) {
      w.noise('wings', it.x, it.y)
      return mood(it, 'fly')
    }
    if (beat(it, w)) face(it, w.hero.x)
    if (since(it) > it.wait) mood(it, 'pale')
  },
  paint(it, b, w, t) {
    const { x, y, dir } = it
    if (it.mood === 'fly') {
      // Its wings have four positions, and one of them got lost with the page.
      const n = w.reduced ? 1 : Math.floor(it.clock * 9) % 4
      return n === 3 ? corners(b, x, y - 4, 7) : beats[n](b, x, y, dir, it.dye)
    }
    if (it.mood !== 'pale') return (blinks(it, t, 2.9) ? blink : sits)(b, x, y, dir, it.dye)
    // Before it goes, the gap opens round it and shows how far it reaches.
    const u = Math.min(1, since(it) / 1.1)
    if (u < 0.55 || w.reduced) sits(b, x, y, dir, it.dye)
    corners(b, x, y - 13, Math.round(8 + (round - 8) * u))
    corners(b, ...facing(it), Math.round(8 + (round - 8) * u))
  },
})

const facing = (it) => {
  const [x, y] = it.placed[1 - it.side]
  return [x, y - 13]
}

// The four corners of a picture that is not there.
function corners(b, x, y, half) {
  x = Math.round(x)
  y = Math.round(y)
  const tall = Math.min(half, 22)
  for (const u of [-1, 1])
    for (const v of [-1, 1]) {
      const cx = x + u * half
      const cy = y + v * tall - (v > 0 && half > 14 ? 9 : 0)
      b.d('#11172f', cx - 1 - (u > 0 ? 4 : 0), cy - 1, 7, 3)
      b.d('#11172f', cx - 1, cy - 1 - (v > 0 ? 4 : 0), 3, 7)
      b.d('#fff3bb', cx - (u > 0 ? 4 : 0), cy, 5, 1)
      b.d('#fff3bb', cx, cy - (v > 0 ? 4 : 0), 1, 5)
    }
}

const close = (it, x, y) => Math.abs(x - it.x) < round - 4 && Math.abs(y - it.y) < 20

// Where the picture is missing there is no wall either. Whatever sits in the
// gap with it comes out on the other side.
function jump(it, w) {
  const h = w.hero
  const from = it.placed[it.side]
  const to = it.placed[1 - it.side]
  const dx = to[0] - from[0]
  const dy = to[1] - from[1]
  const guests = w.awake.filter((other) => loose(w, other) && close(it, other.x, other.y))
  const along = h.ground && !h.ride && !h.hold && close(it, h.x, h.y) && landing(it, w, dx, dy)
  for (const other of guests) hand(w, other, Math.round(other.x + dx), Math.round(other.y + dy))
  for (const other of guests) other.slipX = other.slipY = 0
  if (along) {
    h.x = along.x
    h.y = h.lastFloor = along.y
    h.ground = footingAt(w, h, along.x, along.y)
    // The way back along her own steps would lead through the wall.
    h.trail = []
    h.firm = null
    w.event = 'square'
  }
  it.side = 1 - it.side
  ;[it.x, it.y] = to
  it.wait = it.every
  w.noise('copy', from[0], from[1])
  w.noise('copy', to[0], to[1])
  mood(it, 'sit')
}

/** The nearest place on the other side where she can stand, or null. */
function landing(it, w, dx, dy) {
  const h = w.hero
  const x = Math.round(h.x + dx)
  const y = Math.round(h.y + dy)
  for (let n = 0; n <= 24; n++)
    for (const v of [y - n, y + n])
      for (const u of [x, Math.round(it.x + dx)])
        if (footingAt(w, h, u, v) && fits(w, h, u, v)) return { x: u, y: v }
  return null
}

/**
 * A bird that is missing one frame of its flight, and with it the wall that would be in that frame. Every
 * `every` seconds, and whenever it hears a tune, it drops out of the picture and comes in again at
 * `over: [dx, dy]`, right through anything. Four corners open on both sides beforehand: whatever lies
 * between them goes along, and so does she if she got there without scaring it. `every: Infinity` waits for a tune.
 */
export const skip = (options = {}) => ({
  kind,
  w: 10,
  h: 10,
  weight: 0.2,
  over: [96, 0],
  every: 6,
  shy: 54,
  ...options,
})
