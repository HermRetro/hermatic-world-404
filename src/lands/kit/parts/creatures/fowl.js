import { since } from './being.js'
import { blinks } from './manners.js'
import { cast, hull, limb, pose, sided } from './art.js'
import { stroller, go, stepOf, plain } from './stroller.js'
import { face } from '../../steer.js'
import { ink, cream } from '../../../../art/brush.js'

// Birds that would rather walk: ducks, geese, pigeons and puffins.

const duckling = pose(
  [
    '...........KKKK...',
    '..........KMMTTK..',
    '..........KTTKwK..',
    '..........KTTTTGGK',
    '..........KtTTGooK',
    '..........KwwwKKK.',
    '.KK......KBLLK....',
    'KssK.KKKKBLLoK....',
    'KsgsKssgssLLoLK...',
    '.KgssggVVssgLLK...',
    '.KKgssVggVssLLK...',
    '..KVggssgggsLK....',
    '...KKVVVVVVKK.....',
    '.....KKKKKK.......',
  ],
  { foot: 7 },
)
const tail = pose(
  [
    '...KK....',
    '..KssK...',
    '..KsssK..',
    '.KgsssK..',
    '.KgssgsK.',
    'KVggsssK.',
    'KVVggssgK',
    'KVVVgggsK',
  ],
  { foot: 4 },
)

const web = (d, it, at, y, tone = '#efa855') => {
  for (const [n, u] of at.entries()) {
    const a = it.gait * 0.4 + n * Math.PI
    const foot = Math.round(u + (it.pace ? Math.sin(a) * 2 : 0))
    const lift = it.pace && Math.cos(a) > 0.3 ? 1 : 0
    d(ink, foot - 1, y - 3 - lift, 5, 4)
    d(tone, foot, y - 3 - lift, 1, 2)
    d(tone, foot, y - 1 - lift, 3, 1)
  }
}

const duckKind = stroller('duck', {
  swims: true,
  pace: 20,
  run: 60,
  acts: 2.6,
  hum: () => 'duck',
  // Whoever swims by has a duck behind her.
  leads(it, w, dt) {
    const h = w.hero
    if (
      !it.afloat ||
      it.rubber ||
      !h.swimming ||
      Math.abs(h.x - it.x) > 220 ||
      Math.abs(h.y - it.y) > 90
    )
      return false
    if (Math.abs(h.x - it.x) > 46) go(it, w, h.x, 70, dt)
    else face(it, h.x)
    return true
  },
  end: (it, w) => !it.rubber && w.noise('duck', it.x, it.y),
  paint(it, b, w, t) {
    const { x, y, dir, afloat } = it
    const d = sided(b, x, y, dir)
    const act = it.mood === 'act' ? since(it) : 0
    if (afloat) {
      const bob = w.reduced ? 0 : Math.round(Math.sin(t * 1.8 + it.homeX) * 0.8)
      if (act > 0 && !it.rubber) {
        // Head under water, tail up, feet paddling in the air.
        const kick = w.reduced ? 0 : Math.floor(t * 5) % 2
        limb(d, '#efa855', -4, -4, -6 - kick, -6 - kick, 1, 1)
        tail(b, x, y + 2 - bob, dir, it.dye)
      } else duckling(b, x, y + 4 + bob, dir, it.dye, 14)
      return ripple(b, x, y + 1, t, w, it.pace ? 12 : 9)
    }
    const waddle = it.pace ? Math.round(Math.sin(it.gait * 0.4)) : 0
    // On land it shakes itself, from the tail to the head.
    const shake = act > 0.6 && act < 1.6 && !w.reduced ? (Math.floor(act * 12) % 2 ? 1 : -1) : 0
    web(d, it, [-3, 2], 0)
    duckling(b, x + waddle * dir + shake, y - 2, dir, it.dye)
    if (!it.rubber && blinks(it, t)) d('#4a9392', 6 + waddle + shake, -14, 2, 1)
  },
})

function ripple(b, x, y, t, w, wide) {
  const u = w.reduced ? 0 : Math.floor(t * 2) % 3
  b.d('#99e3ca', x - wide - u, y, 4, 1)
  b.d('#99e3ca', x + wide + u - 4, y, 4, 1)
  b.d('#4a9392', x - wide + 5, y + 2, wide * 2 - 10, 1)
}

// Rubber has two tones of yellow and no opinion.
const toy = {
  M: '#fff5d9',
  T: '#ffcc87',
  t: '#efa855',
  w: '#ffcc87',
  B: '#efa855',
  L: '#ffcc87',
  o: '#ffcc87',
  s: '#ffcc87',
  g: '#efa855',
  V: '#e17c50',
  G: '#e17c50',
}

/**
 * A duck. On water it paddles about, stands on its head and follows whoever swims; on land it waddles and
 * shakes itself. `rubber: true` makes it one that does not dive, does not mind and does not blink.
 * @param {any} options
 */
export const duck = ({ rubber, ...options } = {}) => ({
  kind: duckKind,
  ...plain,
  h: 14,
  ...(rubber && { rubber, dye: toy, calm: true, minds: false, range: 20 }),
  ...options,
})

const plump = cast(30, 18, 14, (d) => {
  hull(
    d,
    [
      [-12, -12, -8],
      [-8, -12, -5],
      [-1, -13, -3],
      [6, -12, -3],
      [9, -10, -6],
    ],
    ['#fff5d9', cream, '#c5b6b1', '#857d96'],
  )
  hull(
    d,
    [
      [-10, -11, -8],
      [-3, -12, -6],
      [4, -10, -7],
    ],
    ['#c5b6b1', '#857d96', '#6a6285', '#443f63'],
    2,
  )
})
const beak = pose(['.KKKK...', 'KwwwwK..', 'KwwKwGGK', 'KswwwooK', '.KswKKK.', '..KK....'], { foot: 3 })
const honk = pose(['.KKKK...', 'KwwwwKK.', 'KwwKwGGK', 'KswwwrK.', '.KswKooK', '..KK.KK.'], { foot: 3 })

const gooseKind = stroller('goose', {
  pace: 24,
  run: 70,
  acts: 2.4,
  hum: () => 'goose',
  start: (it) => (it.cross = 0),
  // Whoever comes too near without sitting down is shown out.
  leads(it, w, dt) {
    const h = w.hero
    const near = Math.abs(h.x - it.x) < it.yard && Math.abs(h.y - it.y) < 30
    if (it.tame || !near || w.quiet === 1) {
      it.cross = 0
      return false
    }
    face(it, h.x)
    if (!it.cross) w.noise('goose', it.x, it.y)
    it.cross += dt
    if (it.cross > 0.8 && Math.abs(it.x - it.homeX) < it.range) go(it, w, h.x - it.dir * 16, 34, dt)
    return true
  },
  push(it, w, h) {
    if (it.cross < 0.8 || !h.ground || Math.abs(h.x - it.x) > 30 || Math.abs(h.y - it.y) > 12) return
    if (Math.abs(it.x - it.homeX) >= it.range) return
    h.vx += Math.sign(h.x - it.x || 1) * 26
  },
  paint(it, b, w, t) {
    const { x, y, dir } = it
    const d = sided(b, x, y, dir)
    const waddle = it.pace ? Math.round(Math.sin(it.gait * 0.3)) : 0
    // Before it sits down it turns round once, and it means it.
    const act = it.mood === 'act' ? since(it) : 0
    const way = act > 0.3 && act < 1 ? -dir : dir
    const sits = act >= 1 || it.dreams ? 4 : 0
    if (!sits) web(d, it, [-3, 3], 0, '#e17c50')
    plump(b, x + waddle, y - 1 + sits, way, it.dye)
    const p = sided(b, x + waddle, y + sits, way)
    const [u, v] = it.cross ? [19, -15] : it.dreams ? [-2, -15] : sits ? [9, -21] : [10, -26]
    const sway = it.cross && !w.reduced ? Math.round(Math.sin(t * 6)) : 0
    limb(p, cream, 6, -12, u - (it.cross ? 4 : 1), v + 3 + sway, 3, 1)
    p('#c5b6b1', 6, -11, 1, 3)
    p(cream, 5, -13, 4, 3)
    const open = it.cross > 0 && it.cross % 1.2 < 0.5
    ;(open ? honk : beak)(
      b,
      x + waddle + way * u,
      y + v + sits + 5 + sway,
      it.dreams ? -way : way,
      it.dye,
    )
    if (blinks(it, t)) p('#c5b6b1', u, v + sits + 1, 1, 1)
  },
})

/**
 * A goose, and the ground it stands on. Whoever comes within `room` pixels is stared at, honked at and then
 * pushed back, as far as `range` and no further, so that one can always jump over it. Sitting down is good
 * manners, and `tame: true` has them already. Before it settles it turns round once.
 */
export const goose = ({ room = 60, ...options } = {}) => ({
  kind: gooseKind,
  ...plain,
  yard: room,
  h: 26,
  range: 48,
  shy: 0,
  ...options,
})

const strut = pose(
  [
    '..........K...',
    '........KKVK..',
    '.KKKKKKKVVVK..',
    'KVgggggggVVK..',
    'KNVVggNggggK..',
    '.KKNNNVNggK...',
    '....KKKKKK....',
  ],
  { foot: 7 },
)
const nod = pose(['.KKK..', 'KVVVK.', 'KVoKKK', 'KTTsK.', 'KRTK..', '.KK...'], { foot: 2 })

const pigeonKind = stroller('pigeon', {
  pace: 22,
  run: 58,
  acts: 1.6,
  hum: () => 'pigeon',
  paint(it, b, w, t) {
    const { x, y, dir } = it
    const d = sided(b, x, y, dir)
    const late = (it.gait % 8) / 8
    // The head waits for the body and then catches up with it.
    const ahead = it.pace && !w.reduced ? Math.round(2 - late * 4) : 0
    const act = it.mood === 'act' ? since(it) : 0
    const pecks = act && !w.reduced && act % 0.8 > 0.4 ? 7 : 0
    const lift = stepOf(it, 4)
    for (const [n, u] of [-1, 2].entries()) {
      d('#bf6f6b', u, -3, 1, n === lift && it.pace ? 2 : 3)
      d('#bf6f6b', u, n === lift && it.pace ? -2 : -1, 2, 1)
    }
    strut(b, x, y - 2 + (pecks ? 1 : 0), dir, it.dye)
    nod(b, x + dir * (5 + ahead + (pecks ? 2 : 0)), y - 6 + pecks, dir, it.dye)
    if (blinks(it, t)) d('#857d96', 5 + ahead + (pecks ? 2 : 0), -10 + pecks, 1, 1)
  },
})

/**
 * A pigeon. It could fly and does not see why: it walks, with its head always a little late, and walks faster
 * when it is loud. A dove is the same bird in `dye: dove`.
 */
export const pigeon = (options = {}) => ({
  kind: pigeonKind,
  ...plain,
  h: 11,
  stays: 2,
  range: 90,
  ...options,
})

const upright = pose(
  [
    '...KKKKK....',
    '..KNNNNNK...',
    '.KNwwwwNK...',
    '.KNwKwwoGKK.',
    '.KNwwwwoGrrK',
    '.KNNwwwoGrK.',
    '.KSSSSSSKK..',
    '.KNSSSSSK...',
    'KNNNKwwwwK..',
    'KNNNNKwwwK..',
    'KNPNNKwwwK..',
    'KNPNKwwwwK..',
    '.KNNKwwwK...',
    '..KNNwwK....',
    '..KKKKKK....',
  ],
  { foot: 5, colors: { S: '#e17c50' } },
)
const flat = pose(
  [
    '..........KKKKK...',
    '...KKKKKSSNNNNNK..',
    '.KKNNNNNSSNwwwoGKK',
    'KNNNPPNNSSwwKwoGrK',
    'KKNNNNwwSSwwwwoGK.',
    '..KKKKKKKKKKKKKK..',
  ],
  { foot: 8, colors: { S: '#e17c50' } },
)

const puffinKind = stroller('puffin', {
  pace: 20,
  acts: 2.4,
  hum: () => 'puffin',
  leads(it) {
    // Noise passes over whoever lies flat.
    it.low = it.fear > 0.2
    return it.low
  },
  paint(it, b, w, t) {
    const { x, y, dir } = it
    if (it.low) return flat(b, x, y, dir, it.dye)
    const d = sided(b, x, y, dir)
    const act = it.mood === 'act' ? since(it) : 0
    // One look to the left, one to the right, both with great responsibility.
    const way = act > 0.5 && act < 1.4 ? -dir : dir
    const waddle = it.pace ? Math.round(Math.sin(it.gait * 0.5)) : 0
    if (!it.seated || it.pace) web(d, it, [-2, 1], 0)
    upright(b, x + waddle, y - (it.seated && !it.pace && w.quiet === 1 ? 0 : 2), way, it.dye)
    if (blinks(it, t))
      sided(b, x + waddle, y - (w.quiet === 1 && it.seated ? 0 : 2), way)('#c5b6b1', -1, -12, 1, 1)
  },
})

/** A puffin in a scarf (`dye: { S: ... }` for another). It looks both ways, and lies down flat when it is loud. */
export const puffin = (options = {}) => ({
  kind: puffinKind,
  ...plain,
  w: 10,
  h: 16,
  range: 40,
  calm: true,
  ...options,
})
