import { peach } from '../../../../art/brush.js'
import { speck } from '../../paint/raster.js'
import { pose } from '../creatures/art.js'
import { inside, make, away, mend } from './shared.js'

// What got stuck: rain that hangs in the air, and a bird and a leaf that do the same thing over and over.
const R = Math.round
const S = Math.sin

const rain = {
  layer: 1,
  start(it) {
    it.fell = it.beat = 0
  },
  step(it, w, dt) {
    const { hero: h } = w
    if (!inside(it, h, 6)) return
    // It falls as far as she moves, and by itself only while she sits in it.
    const speed = w.quiet > 0.95 ? 190 : 1.3 * Math.hypot(h.vx, h.vy)
    it.fell += speed * dt
    if (Math.floor(it.fell / 34) === it.beat) return
    it.beat = Math.floor(it.fell / 34)
    w.noise('drip', it.x, h.y - 20)
  },
  paint(it, b) {
    const { d } = b
    const x = R(it.x)
    const half = it.w / 2
    d('#2f7f97', x - half - 5, it.y - 1, it.w + 10, 2)
    d('#a5f3ee', x - half, it.y - 1, 6, 1)
    d('#a5f3ee', x + 3, it.y - 1, half, 1)
    drops(it, b, 0)
    // Drops that have already hit the ground and got no further.
    for (let i = 0; i < 4; i++) {
      const u = x - half + 3 + R(speck(i, 7) * (it.w - 6))
      const up = 2 + ((i + it.beat) % 3)
      d('#d8f4ff', u - 2, it.y - 1 - up, 1, 1)
      d('#d8f4ff', u + 2, it.y - 2 - up, 1, 1)
      d('#5fb7c6', u, it.y - 2, 1, 1)
    }
  },
  near: (it, b) => drops(it, b, 1),
}
function drops(it, { d }, part) {
  const left = R(it.x - it.w / 2)
  const count = R((it.w * it.h) / 70)
  for (let i = part; i < count; i += 2) {
    const long = 3 + (i % 4)
    const u = R(speck(i, 1, 5) * (it.w - 1))
    const v = R((speck(i, 2, 5) * it.h + it.fell * (0.85 + 0.3 * speck(i, 3, 5))) % it.h)
    const top = it.y - it.h + v
    d(i % 3 ? '#5fb7c6' : '#7fcfdc', left + u, top, 1, Math.min(long, it.h - v))
    if (v + long < it.h) d('#d8f4ff', left + u, top + long, 1, 1)
  }
}
/**
 * A column of rain that got stuck: the drops hang where they were. They fall exactly as far as
 * somebody moves among them, and rain down while she sits in it. `w` by `h` pixels, foot on the ground.
 */
export const stuckRain = make(rain, { w: 26, h: 128 })

const plumage = { colors: { T: '#30546a', L: '#4a9392', H: '#99e3ca', O: '#efa855', o: '#e17c50' } }
export const birdPoses = {
  up: pose(
    [
      '......KKKK...',
      '.....KLHHLK..',
      '.....KLLKwKK.',
      '....KKLLLLGGG',
      '...KLLLOOOKK.',
      '..KLHLLOOOK..',
      '.KTLLHLOOOK..',
      'KTTTLLLOOoK..',
      'KTTTTLOOoK...',
      '.KKTTOOoK....',
      '...KKKKK.....',
      '....R.R......',
      '....R.RR.....',
    ],
    plumage,
  ),
  down: pose(
    [
      'KK...........',
      'KTKKK........',
      '.KTTLKKK.....',
      '..KTLHLLKK...',
      '..KTTLLHLLK..',
      '...KTLLLLLLK.',
      '...KOOOOLHLLK',
      '....KoOOOLLwK',
      '.....KKoOOLKK',
      '.....R.KKKKG.',
      '.....R.R..GG.',
      '.....RRRR.G..',
    ],
    plumage,
  ),
  high: pose(
    [
      '...K.........',
      '...KTK.......',
      '...KTTK......',
      '....KTTKKKK..',
      'KKKKKTLLLHLK.',
      'KTTLLLLLLLwGG',
      '.KKKoOOOOOK..',
      '....KKKKKK...',
    ],
    plumage,
  ),
  low: pose(
    [
      '........KKK..',
      'KKKKKKKKLHLK.',
      'KTTLLTTTLLwGG',
      '.KKKTTTOOOK..',
      '...KTTKKKK...',
      '...KTK.......',
      '...KK........',
    ],
    plumage,
  ),
}
const bird = {
  layer: 1,
  start(it, w) {
    it.gone = w.kept(it)
    it.calm = it.jam = 0
    it.flown = null
  },
  step(it, w, dt) {
    it.jam = Math.max(0, it.jam - dt)
    if (it.flown !== null) {
      it.flown += dt
      if (it.flown > 3) it.gone = true
      return
    }
    const nods = Math.floor(w.time / 0.5)
    if (nods !== it.nods && nods % 2 && !it.jam) w.noise('tick', it.x, it.y, { volume: 0.4 })
    it.nods = nods
    if (w.quiet < 1 || away(it, w) > 110) return
    it.calm += dt
    if (it.calm < 1.4) return
    it.flown = 0
    mend(it, w, 'bird')
  },
  // A bang jolts it, and it goes on with exactly the same thing.
  hear(it, w, { name }) {
    if (name !== 'drip') it.jam = 1.2
  },
  paint(it, b, w) {
    const x = R(it.x)
    if (it.flown !== null) {
      const u = it.flown
      const beat = w.reduced ? 'low' : Math.floor(u * 7) % 2 ? 'low' : 'high'
      return birdPoses[u < 0.4 ? 'up' : beat](
        b,
        x + R(70 * Math.max(0, u - 0.4)),
        it.y - R(26 * u * u),
        1,
      )
    }
    b.d(peach, x + 4, it.y - 1, 3, 1)
    birdPoses[it.jam || it.nods % 2 ? 'down' : 'up'](b, x, it.y, 1)
  },
}
/**
 * A bird that has two pictures and does them over and over, at the same crumb. It is not shy. If she
 * sits beside it for a while it comes unstuck, looks up and flies away for good. `sets`
 */
export const stuckBird = make(bird, { w: 14, h: 13 })

const leaf = {
  layer: 2,
  start(it) {
    it.began = null
    it.caught = -9
  },
  step(it, w) {
    it.began ??= w.time
    const { hero: h } = w
    const [x, y, down] = leafAt(it, w)
    if (down || Math.abs(h.x - x) > 9 || y < h.y - 38 || y > h.y) return
    it.caught = w.time
    it.began = w.time + 2.4
    w.noise('rustle', x, y, { volume: 0.5 })
  },
  paint(it, { d }, w) {
    const x = R(it.x)
    d('#9f514b', x - 6, it.y - 2, 14, 2)
    d('#c37746', x - 2, it.y - 2, 5, 2)
    d('#ed965b', x - 3, it.y - 4, 5, 2)
    d('#c37746', x + 1, it.y - 4, 5, 2)
    const [u, v, down] = leafAt(it, w)
    if (!down) falling(d, u, v, w)
  },
  // The one she caught sits in her hair for a moment.
  near(it, { d }, w) {
    if (w.time - it.caught < 2) falling(d, R(w.hero.x) + 3, R(w.hero.y) - 35, w, 0)
  },
}
function falling(d, x, y, w, turn = Math.floor(w.time * 1.7) % 2) {
  d('#ed965b', x - 2, y - 1, turn ? 3 : 5, turn ? 4 : 2)
  d(peach, x - 2, y - 1, turn ? 1 : 3, 1)
  d('#9f514b', x + (turn ? 0 : 2), y + 1, 1, 1)
}
/** @returns {[number, number, boolean]} */
function leafAt(it, w) {
  const age = Math.max(0, w.time - (it.began ?? w.time)) % it.every
  const u = Math.min(1, age / (it.every * 0.62))
  return [R(it.x + 15 * S(u * 11) * (1 - u * u)), R(it.y - 5 - it.h * (1 - u)), u === 1]
}
/**
 * The same leaf falls the same way onto the same small heap, every `every` seconds, from `h` pixels
 * up. When she catches it, it sticks in her hair for a moment. Then it falls again.
 */
export const sameLeaf = make(leaf, { w: 18, h: 110, every: 8 })
