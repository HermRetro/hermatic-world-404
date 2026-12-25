import { mood, since, beat, pleases } from './being.js'
import { animal } from './manners.js'
import { pose } from './art.js'

const hung = [
  '...KKK..',
  '..KVgVK.',
  '.KPVVVPK',
  '.KPVKVPK',
  '.KPVKVPK',
  '.KPPKVPK',
  '..KgggK.',
  '..KKgKK.',
  '..KgKgK.',
  '...K.K..',
]
const asleep = pose(hung, { foot: 4, hang: true })
const awake = pose([...hung.slice(0, 7), '..KCgCK.', ...hung.slice(8)], { foot: 4, hang: true })
const flight = [
  [
    'KK..............KK',
    'KVK............KVK',
    'KVVKK..K..K..KKVVK',
    '.KVVVKKgKKgKKVVVK.',
    '.KPVVVVgVVgVVVVPK.',
    '..KPKVVCVVCVVKPK..',
    '...K.KPVVVVPK.K...',
    '.......KVVK.......',
    '........KK........',
  ],
  [
    '..................',
    '.......K..K.......',
    'KKKKKKKgKKgKKKKKKK',
    'KVVVVVVgVVgVVVVVVK',
    '.KPVVVVCVVCVVVVPK.',
    '..KKPKPVVVVPKPKK..',
    '....K.KKVVKK.K....',
    '........KK........',
    '..................',
  ],
  [
    '.......K..K.......',
    '.....KKgKKgKK.....',
    '...KKVVgVVgVVKK...',
    '..KVVVVCVVCVVVVK..',
    '.KVVPVVVVVVVVPVVK.',
    'KVVPKKPVVVVPKKPVVK',
    'KVPK..KKVVKK..KPVK',
    'KPK.....KK.....KPK',
    'KK..............KK',
  ],
].map((rows) => pose(rows, { foot: 9 }))

const kind = animal('bats', {
  layer: 3,
  start(it, w) {
    it.side = 0
    it.roosts = [
      [0, 0],
      [it.over?.[0] ?? 160, it.over?.[1] ?? 0],
    ].map(([dx, dy]) => perches(it, w, dx, dy))
    mood(it, 'sleep')
  },
  hear(it, w, { name, by }) {
    if (by === it || it.mood === 'fly') return
    if (it.fear === 1 || name === 'bell' || name === 'whistle' || pleases(it, name)) mood(it, 'stir')
  },
  step(it, w, dt) {
    if (it.mood === 'sleep') {
      if (beat(it, w) && (it.fear > 0.9 || w.lit(it.x, it.y, true) > 0.55)) mood(it, 'stir')
    } else if (it.mood === 'stir') {
      if (since(it) < 0.45) return
      w.noise('bats', it.x, it.y)
      w.noise('wings', it.x, it.y)
      mood(it, 'fly')
    } else {
      // The colony crosses the room in a stream, and the air goes with it.
      const u = Math.min(1, since(it) / it.time)
      const [a, b] = [it.roosts[it.side], it.roosts[1 - it.side]]
      it.x = a.x + (b.x - a.x) * u
      it.y = a.y + (b.y - a.y) * u + arch(it, u)
      if (beat(it, w, 30) && u < 0.95) blow(it, w)
      if (u < 1 || since(it) < it.time + 0.5) return
      it.side = 1 - it.side
      mood(it, 'sleep')
    }
  },
  hum: () => 'bat',
  push(it, w, h, input, dt) {
    if (it.mood !== 'fly' || since(it) > it.time) return
    if (Math.abs(h.x - it.x) > 70 || Math.abs(h.y - 17 - it.y) > 60) return
    h.vx += Math.sign(it.roosts[1 - it.side].x - it.roosts[it.side].x) * 900 * dt
  },
  paint(it, b, w, t) {
    const from = it.roosts[it.side]
    const to = it.roosts[1 - it.side]
    const age = since(it)
    for (let n = 0; n < it.count; n++) {
      const u = it.mood === 'fly' ? Math.max(0, Math.min(1, (age - (n / it.count) * 0.45) / it.time)) : 0
      const a = from.spots[n]
      if (u === 0 || u === 1) {
        const spot = u ? to.spots[n] : a
        const shiver = it.mood === 'stir' && !w.reduced && Math.floor(t * 14 + n) % 2
        const draw =
          it.mood === 'sleep' && it.awe <= 0 && Math.sin(t * 0.7 + n * 2.1) < 0.93 ? asleep : awake
        draw(b, spot.x + (shiver ? 1 : 0), spot.y, n % 2 ? 1 : -1, it.dye)
        continue
      }
      const z = to.spots[n]
      const soft = u * u * (3 - 2 * u)
      const x = a.x + (z.x - a.x) * soft + Math.sin(u * 9 + n * 1.7) * 9
      const y = a.y + (z.y - a.y) * u + arch(it, u) + Math.sin(n * 2.4) * 15 * Math.sin(u * Math.PI)
      const beatOf = w.reduced ? 1 : Math.floor(it.clock * 16 + n * 1.3) % 4
      flight[beatOf === 3 ? 1 : beatOf](b, x, y + 8, 1, it.dye)
    }
  },
})

// Candles hear it and go out. So does the burning stick in her hand.
function blow(it, w) {
  const h = w.hero
  w.call('gust', it.x, it.y, it, 110)
  if (Math.hypot(h.x - it.x, h.y - 20 - it.y) < 90) w.gear.tools.stick.douse()
}

const arch = (it, u) => Math.sin(u * Math.PI) * it.dip

// Every bat hangs from the roof as it is painted, wherever that is.
function perches(it, w, dx, dy) {
  const x = it.homeX + dx
  const y = it.homeY + dy
  const spots = Array.from({ length: it.count }, (_, n) => {
    const u = Math.round(x + (n - (it.count - 1) / 2) * 9 + (((n * 7) % 5) - 2))
    let v = y + 12
    while (v > y - 40 && !w.plane.filled(u, v - 1, v)) v--
    return { x: u, y: (v > y - 40 ? v : y) - 1 }
  })
  return { x, y, spots }
}

/**
 * A colony of bats, to be hung from a roof. They sleep until something is loud, a fire comes near or
 * someone runs right below; then all of them stream across to another piece of roof, `over: [dx, dy]`,
 * and sleep there until the next time. Their wind pushes her along and calls 'gust', which blows out
 * her burning stick and any `taper`. `dip` is how low they swoop. Moths and fireflies keep away from them.
 */
export const bats = (options = {}) => ({
  kind,
  hang: true,
  w: 60,
  h: 14,
  count: 9,
  time: 1.5,
  dip: 34,
  shy: 60,
  ...options,
})
