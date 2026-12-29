import { at } from '../../kit/place.js'
import { moths } from '../../kit/parts/creatures/swarm.js'
import { still } from '../../kit/paint/decor.js'
import { ring } from '../../kit/ring.js'
import { lampLit, turned } from '../fold.js'
import { grass, wood } from '../look/colours.js'
import { birds, scatter } from './birds.js'
import { thing } from './find.js'
import { swung, touchable } from './touchable.js'
import { boughs } from './tree.js'
import { hornFlower } from './horn-flower.js'

// What lives on the crest and in the crown over it, and what answers there.
const size = 16
const ink = '#0e1226'
const R = Math.round
const S = Math.sin

/** Whoever knocks at the tree gets a leaf. It is the same leaf every time, and it has gone back up by then. */
const falls = 2.6
const from = 112
const knocked = {
  id: 'trunk',
  w: 18,
  h: 34,
  kind: touchable({
    word: 'knock',
    touchedBy: { fork: true, umbrella: true },
    rest: falls,
    layer: 3,
    reach: 2,
    step(it) {
      it.x = it.land.left + (turned(it.land) ? 147 : 134) * size
    },
    answer(it, w) {
      w.call('knock', it.x, it.y - 24, it, 170)
      if (it.land.state.tree === 'now') return
      const flock = thing(it.land, turned(it.land) ? 'crown-birds-turned' : 'crown-birds')
      if (flock && it.times % 3 === 0) scatter(flock, w)
    },
    paint(it, b, w) {
      const age = w.time - it.since
      if (it.times && age < 5 && it.land.kept.hill === 3) treeRings(it, b, w, age)
      if (age > falls + 6 || !it.times) return
      const small = it.land.state.tree === 'now'
      const u = w.reduced ? 1 : Math.min(1, age / falls)
      const high = small ? 26 : from
      const x = R(it.x - 22 + S(u * 11) * 11 * (1 - u))
      const y = R(it.y - high * (1 - u))
      const flat = Math.floor(u * 11) % 2 || u === 1
      b.d(ink, x - 3, y - 3, flat ? 8 : 5, flat ? 3 : 5)
      b.d(grass[5], x - 2, y - 2, flat ? 6 : 3, flat ? 1 : 3)
      b.d(grass[4], x, y - 2, 2, 1)
    },
  }),
}

// The third hill can be warm already. A knock sends a run of
// little seeds up the bark even when no snow is left for footprints.
function treeRings(it, b, w, age) {
  for (const [n, [row, left, right]] of boughs.entries()) {
    const since = age - (w.reduced ? 0 : n * 0.63)
    if (since < 0 || since > 1.6) continue
    const way = n % 2 ? 1 : -1
    const u = w.reduced ? 0.8 : Math.min(1, since * 1.8)
    const x = R(it.x + u * size * (way > 0 ? right - 134 : left - 133))
    const y = it.land.top + row * size - 5
    for (let i = 0; i < 3; i++) {
      const rise = w.reduced ? 0 : R(7 * Math.max(0, since - 0.6) * (1 + i * 0.4))
      b.d(i ? '#dfb77e' : '#fff3bb', x - way * i * 4, y - rise - (i % 2) * 2, 3, 2)
    }
  }
}

// ---- in the crown

/** Leaves that hang into the boughs. Shaken, they are half birds. */
const clumpArt = still(48, 30, ({ d, disk, rnd }) => {
  for (const [n, r] of [1, 0, -3, -7].entries()) {
    const tone = [ink, ...grass.slice(1)][n]
    const y = 17 - [0, 0, 2, 4][n]
    disk(tone, 17, y, 14 + r, 9 + r * 0.7)
    disk(tone, 31, y + 1, 12 + r, 8 + r * 0.7)
  }
  for (let n = 0; n < 22; n++) d(n % 4 ? grass[3] : grass[4], 6 + rnd() * 34, 8 + rnd() * 14, 3, 1)
})
const clump = (id, flock) => ({
  id,
  w: 40,
  h: 24,
  kind: touchable({
    word: 'shake',
    layer: 1,
    reach: 0,
    answer(it, w) {
      w.call('canopy', it.x, it.y - 12, it, 80)
      w.puff({
        x: it.x,
        y: it.y - 10,
        wide: 18,
        vy: 8,
        gravity: 24,
        spread: 14,
        life: 1.6,
        size: 2,
        count: 7,
        colors: [grass[4], grass[3]],
      })
      scatter(thing(it.land, flock), w)
    },
    paint: (it, b, w, t) =>
      clumpArt(
        b.ctx,
        R(it.x + swung(it, w, { pace: 16 }) + (w.reduced ? 0 : S(t * 0.8) * 0.8)),
        R(it.y) + 5,
      ),
  }),
})
const row = (cols, floor) => (it) =>
  cols.map((col) => [it.land.left + col * size, it.land.top + floor * size])
const finches = (id, cols) =>
  birds({ id, seats: row(cols, 8), round: { dx: 0, dy: -70, wide: 110, tall: 46 }, away: 9, shy: 38 })

/** The crow's own cup, of twigs, with what it has found. In it lies something that shines, and it is a button. */
const cupArt = still(26, 14, ({ d, line, rnd }, w, h) => {
  for (let n = 0; n < 26; n++) {
    const u = 3 + rnd() * 14
    line(n % 3 ? wood[2] : wood[4], u, h - rnd() * 7, u + 6, h - rnd() * 7, 1)
  }
  d(ink, 2, h - 1, 22, 1)
})
const crowsCup = {
  id: 'crows-cup',
  w: 20,
  h: 12,
  kind: touchable({
    layer: 0,
    reach: 2,
    prompt: () => 'Look in',
    answer(it, w) {
      w.call('coin', it.x, it.y - 6, it, 150)
      ring(w, it.land, it.x, it.y - 8, { from: 2, to: 16 })
    },
    paint(it, b, w) {
      const [x, y] = [R(it.x), R(it.y)]
      const u = (w.time - it.since) / 0.7
      // It jumps, turns over once and is back.
      const up = u < 1 && !w.reduced ? R(56 * u * (1 - u)) : 0
      const thin = u < 1 && Math.floor(u * 8) % 2
      b.d(ink, x - (thin ? 1 : 3), y - 9 - up, thin ? 3 : 6, 5)
      b.d('#ffcc87', x - (thin ? 0 : 2), y - 8 - up, thin ? 1 : 4, 3)
      cupArt(b.ctx, x, y + 1)
    },
  }),
}

const tall = { page: 'tall', era: 'now', free: true }
const other = { page: 'turned', era: 'now', free: true }
export const crestLife = [
  hornFlower,
  at(134, 19, knocked),
  at(
    146,
    19,
    moths({
      id: 'moths',
      count: 3,
      keen: 210,
      dy: -50,
      era: 'now',
      page: ['now', 'tall'],
      when: lampLit,
    }),
  ),
  at(
    134,
    19,
    moths({
      id: 'moths-turned',
      count: 3,
      keen: 210,
      dy: -50,
      era: 'now',
      page: 'turned',
      when: lampLit,
    }),
  ),
  at(137, 7, { ...clump('clump', 'crown-birds'), ...tall }),
  at(133, 7, { ...finches('crown-birds', [134, 134.8, 135.5]), ...tall }),
  at(143, 7, { ...clump('clump-turned', 'crown-birds-turned'), ...other }),
  at(147, 7, { ...finches('crown-birds-turned', [146, 145.2, 144.5]), ...other, face: -1 }),
  at(130, 4, { ...crowsCup, ...tall }),
  at(150, 4, { ...crowsCup, id: 'crows-cup-turned', ...other }),
]
