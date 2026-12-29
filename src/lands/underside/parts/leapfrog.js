import { ink } from '../../../art/brush.js'
import { upended } from '../../kit/paint/upended.js'
import { plot } from '../../kit/parts/loads/pictures.js'
import { size } from '../../kit/tiles.js'

// A frog at a pond with two sides. It sits on the bank, croaks, jumps in, and climbs out of the ceiling below;
// after a while it comes back. It has never thought about it.
const R = Math.round
const tones = { K: ink, F: '#b34a5f', f: '#e0706a', l: '#ffb29a', c: '#fff3bb', D: '#7a3357' }
const sits = [
  '........KKK...',
  '......KKfcKK..',
  '..KKKKffcKffK.',
  '.KfffffffffffK',
  'KffFFfFffKKKK.',
  'KFFDFFFFlllK..',
  'KFDDKKFDKllK..',
  '.KFFFKKFFKFFK.',
]
const croaks = [...sits.slice(0, 4), 'KffFFfFffKKKKK', 'KFFDFFFFllcclK', 'KFDDKKFDKllcK.', sits[7]]
const leaps = [
  '..........KKK.',
  '........KKfcKK',
  '.....KKKffcKfK',
  '...KKfffffffK.',
  '..KFFfFFFllK..',
  '.KFFDFFKllK...',
  'KFDKKKFDKK....',
  'KFK..KFK......',
  'KKK..KK.......',
]

const wait = 8
const hop = 0.42
const dive = 0.75
const over = 2 * hop + dive
const answer = 0.7

// Where it is at `u` seconds of its way: out over the edge in a bow, straight down, and out in a bow again.
function track(it, u) {
  const { bank, middle, skins } = it
  const arc = (part, foot, way) => ({
    x: bank + (middle - bank) * part,
    y: foot - way * 22 * 4 * part * (1 - part * 0.86),
  })
  if (u < hop) return arc(u / hop, skins[0], 1)
  if (u < hop + dive) {
    const part = (u - hop) / dive
    return { x: middle, y: skins[0] + 8 + (skins[1] - skins[0] - 16) * part, wet: true }
  }
  return arc(Math.max(0, 1 - (u - hop - dive) / hop), skins[1], -1)
}

const kind = {
  layer: 6,
  touchedBy: { flag: true },
  reach: 12,
  sound: 'croak',
  sign: { x: 0, y: -14 },
  start(it) {
    Object.assign(it, { below: false, clock: 3, going: -1, called: -9, turned: false })
    place(it, 0)
  },
  prompt: (it) => (it.going < 0 ? 'Croak' : null),
  // She says something in its language, and it shows her what it does all day.
  use(it, w) {
    w.call('croak', w.hero.x, w.hero.y - 20, w.hero, 120)
    it.clock = Math.min(it.clock, answer)
    it.answers = true
    return 'talk'
  },
  hear(it, w, { name, by }) {
    if (by !== it && name.startsWith('tune:')) it.clock = Math.min(it.clock, answer)
  },
  step(it, w, dt) {
    if (it.going < 0) {
      it.clock -= dt
      const says = it.answers ? 0.35 : 1.5
      if (it.clock < says && it.called < 0) {
        it.called = w.time
        w.call('croak', it.x, it.y - 4, it, 160)
      }
      if (it.clock > 0) return
      Object.assign(it, { going: 0, called: -9, answers: false })
      return
    }
    const before = track(it, way(it))
    it.going += dt
    const now = track(it, way(it))
    if (!!before.wet !== !!now.wet) {
      w.noise('splash', now.x, now.y, { volume: 0.35 })
      const s = Math.abs(now.y - it.skins[0]) < 20 ? 1 : -1
      if (!w.reduced)
        w.puff({
          x: now.x,
          y: now.y - 8 * s,
          vy: -50 * s,
          spread: 30,
          count: 6,
          gravity: 220 * s,
          life: 0.5,
        })
    }
    if (it.going >= over) Object.assign(it, { going: -1, below: !it.below, clock: wait })
    place(it, it.going < 0 ? (it.below ? over : 0) : way(it))
  },
  paint(it, b, w) {
    const age = w.time - it.called
    const rows = it.going >= 0 ? leaps : it.called > 0 && age < 0.5 ? croaks : sits
    const right = it.going < 0 ? it.middle > it.bank : it.right
    const draw = () => plot(b, rows, tones, R(it.x) - 7, R(it.y) - rows.length, !right)
    if (it.turned) upended(it, b, draw)
    else draw()
  },
}
const way = (it) => (it.below ? over - it.going : it.going)

function place(it, u) {
  const at = track(it, Math.max(0, Math.min(over, u)))
  if (at.x !== it.x) it.right = at.x > it.x
  it.turned = at.y > (it.skins[0] + it.skins[1]) / 2
  it.x = at.x
  it.y = it.turned ? at.y + it.h : at.y
}

/** `bank` and `middle` are columns, `rows` the first row of the water and the first below it. */
export const leapfrog = ({ land, bank, middle, rows, ...more }) => ({
  kind,
  x: land.at[0] + bank * size,
  y: land.at[1] + rows[0] * size,
  w: 14,
  h: 8,
  bank: land.at[0] + bank * size,
  middle: land.at[0] + middle * size,
  skins: rows.map((row) => land.at[1] + row * size),
  free: true,
  ...more,
})
