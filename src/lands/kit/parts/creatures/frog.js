import { mood, since, luck, beat, pleases, kin, nearest } from './being.js'
import { animal, blinks } from './manners.js'
import { pose, sided, redraw, limb, blob } from './art.js'
import { stand, heave, leap, face, footing, room, wet } from '../../steer.js'

const colors = { F: '#559575', f: '#95c572', D: '#2f5f63', e: '#f7df99' }
const tiny = [
  '.......KKKK.....',
  '......KfwCKKK...',
  '...KKKKfCKKffK..',
  '..KffYfFffFfffK.',
  '.KfFFFFFfKKKKKK.',
  '.KFFDFFDFeeeeeK.',
  'KFDFFFFFeeeeeK..',
  'KFFDDKFDFKeeKK..',
  '.KKfffKKfffKffK.',
]
const tinyShut = redraw(tiny, 1, '......KffffKK...', '...KKKKfKKKffK..')
const tinyLow = [
  '................',
  '......KKKKK.....',
  '...KKKfwCKKKKK..',
  '..KffffFCKffffK.',
  '.KfFFFFFfKKKKKKK',
  'KFFDFFFFFeeeeeeK',
  'KFDDDKFFDDKeeKKK',
  'KKffffKKffffKffK',
]
const tinyUp = [
  '...........KKKK.',
  '..........KfwCK.',
  '......KKKKffCKKK',
  '....KKffffFffffK',
  '...KfFFFFFFfKKKK',
  '..KfFFFFFFeeeeK.',
  '..KFFDFFFeeeKK..',
  '..KFDDKFDKKffK..',
  '.KFFKK.KDFK.KK..',
  'KffK....KffK....',
]
// The big one is a toad with warts and a throat like a bagpipe.
const big = [
  '..............KKKKK.......',
  '.............KffwCCK......',
  '......KKKKKKKKfCCKKfKKK...',
  '....KKffffffFKfCCKKffffK..',
  '...KfffFFfFFFFKKKKKfffffK.',
  '..KffFFFFFFFYFFFffffffffK.',
  '..KfFFYFFFFFFFFFfKKKKKKKK.',
  '.KfFFFFFFFYFFFFFFKeeeeeeK.',
  '.KFFFFFFFFFFFFFFFeeeeeeeK.',
  'KFFFFDDDFFFFFDFFeeeeeeeK..',
  'KFYFDFFFDFFFFDFFeeeeeeK...',
  'KFFDFFFFFDFFDFFDeeeeeKK...',
  'KDDDFFYFFDKDFFDKKeeeKffK..',
  '.KDDDFFFDDKKFFDK.KKKffffK.',
  '.KffffffffKKffffK..KKKKKK.',
  '..KKKKKKKK..KKKK..........',
]
const bigShut = redraw(
  big,
  1,
  '.............KfffffK......',
  '......KKKKKKKKffKKKfKKK...',
  '....KKffffffFKfffffffffK..',
)
const bigLow = [
  '..............KKKKK.......',
  '......KKKKKKKKfwCCKKKK....',
  '....KKfffffFFKfCCKKfffKK..',
  '..KKfffFFFFFFFKKKKKfffffK.',
  '.KfffFFYFFFYFFFFffKKKKKKKK',
  'KffFFFFFFFFFFFFFFKeeeeeeeK',
  'KFFFDDDDFFFFFFDFeeeeeeeeeK',
  'KFYDFFFFDFFFFDFDeeeeeeeeK.',
  'KDDFFYFFFDDKFFDDKKeeeKfffK',
  'KffffffffffKffffffKKKffffK',
  '.KKKKKKKKKK.KKKKKK...KKKK.',
]
const bigUp = [
  '..................KKKKK...',
  '.................KffwCCK..',
  '............KKKKKKfCCKKfKK',
  '.........KKKffffFKfCCKKffK',
  '.......KKfffFFFFFFKKKKKffK',
  '......KffFFFFYFFFFffffffK.',
  '.....KffFFFFFFFFFFKKKKKKK.',
  '.....KfFFYFFFFFFFeeeeeeK..',
  '.....KFFFFFFFYFFeeeeeeK...',
  '.....KFFFDDFFFFFeeeeKK....',
  '....KFFFDFFDFFFDKKKffK....',
  '....KFFDFFDKKDFFK..KffK...',
  '...KFFDFFDK..KDFFK..KK....',
  '..KFFKDDK.....KDffK.......',
  '.KffK..........KffK.......',
  'KfffK...........KK........',
]
const set = (rows, foot) => rows.map((one) => pose(one, { foot, colors }))
const sizes = {
  1: {
    poses: set([tiny, tinyShut, tinyLow, tinyUp], 7),
    throat: [3, -3, 2],
    mouth: [6, -6],
    far: 34,
  },
  2: {
    poses: set([big, bigShut, bigLow, bigUp], 12),
    throat: [7, -6, 4],
    mouth: [11, -10],
    far: 60,
  },
}

const kind = animal('frog', {
  layer: 2,
  // It gives way under a foot: a small one for a moment, a big one like a spring.
  box: (it) =>
    it.under && {
      left: Math.round(it.x) - it.w / 2 + 1,
      right: Math.round(it.x) + it.w / 2 - 1,
      top: Math.round(it.y) - it.h + Math.round(it.squash),
      bottom: Math.round(it.y),
      ledge: true,
    },
  start(it) {
    it.squash = 0
    it.puffed = 0
    it.wait = 1
    it.stoodAt = null
    it.tongue = null
    mood(it, 'sit')
  },
  hum: () => 'croak',
  hear(it, w, { name, x }) {
    if (pleases(it, name)) jump(it, w, x)
    else if (name === 'croak') it.wait = Math.min(it.wait, since(it) + 0.35)
  },
  step(it, w, dt) {
    const flying = !it.under
    if (!stand(w, it, dt)) return
    if (flying) mood(it, 'land')
    const h = w.hero
    if (h.ground === it) bear(it, w, dt)
    else {
      press(it, w, Math.max(0, it.squash - dt * 30))
      it.stoodAt = null
      if (it.fear > 0.6 && since(it) > 0.25) jump(it, w, it.x + (it.x - h.x))
      else if (beat(it, w) && since(it) > it.wait) idle(it, w)
    }
    it.puffed = Math.max(0, it.puffed - dt * 1.6)
    if (it.tongue && w.time - it.tongue.at > 0.24) it.tongue = null
  },
  paint(it, b, w, t) {
    const { poses, throat, mouth } = sizes[it.size]
    const air = !it.under
    const low = it.squash > 1 || (it.mood === 'land' && since(it) < 0.12)
    if (it.tongue) {
      const { x, y } = it.tongue
      limb(sided(b, 0, 0, 1), '#e77885', it.x + it.dir * mouth[0], it.y + mouth[1], x, y, 1)
    }
    poses[air ? 3 : low ? 2 : blinks(it, t) ? 1 : 0](b, it.x, it.y, it.dir, it.dye)
    if (air || low) return
    // The throat fills before it calls, so a croak can be seen coming.
    const [u, v, r] = throat
    const full = it.puffed > 0.2 ? r + it.size - 1 : !w.reduced && Math.sin(t * 9) > 0 ? r : 0
    if (!full) return
    const d = sided(b, it.x, it.y, it.dir)
    blob(d, it.dye?.e ?? colors.e, u, v, full, full - 1)
    d('#fff5d9', u - 1, v - full + 2, 2, 1)
    if (full > 2) {
      d(it.dye?.F ?? colors.F, u - 1, v + full - 2, 3)
      d('#fff5d9', u - 2, v - full + 3)
    }
  },
})

function jump(it, w, x) {
  if (!it.under) return
  const { far } = sizes[it.size]
  const goal = Math.max(it.homeX - it.range, Math.min(it.homeX + it.range, x))
  it.dir = goal < it.x ? -1 : 1
  // Look before leaping: anywhere it can sit, or a splash.
  for (let gap = Math.min(far, Math.abs(goal - it.x)); gap > 5; gap -= 6) {
    const u = it.x + it.dir * gap
    for (let n = 34; n >= -44; n--) {
      const v = it.y - n
      if ((footing(w, it, u, v) && room(w, it, u, v)) || (wet(w, u, v + 1) && !wet(w, u, v)))
        return spring(it, w, u, v)
    }
  }
  spring(it, w, it.x, it.y)
}

function spring(it, w, x, y) {
  if (w.hero.ground === it) fling(it, w, 1.12)
  leap(it, x, y, it.size * 14)
  mood(it, 'jump')
  w.noise('hop', it.x, it.y, { size: it.size })
}

function fling(it, w, force = 1) {
  const h = w.hero
  h.vy = -force * (it.size > 1 ? 520 : 300)
  h.flung = true
  h.ground = null
  it.squash = 0
  mood(it, 'land')
  w.noise('spring', it.x, it.y, { size: it.size })
  w.puff({ x: it.x, y: it.y, count: 5, wide: it.w / 2 })
}

// Whoever stands on it sinks along with its back.
function press(it, w, to) {
  const up = Math.round(it.squash) - Math.round(to)
  if (!up || heave(w, it, up)) it.squash = to
}

// The big one throws her up the moment it is pressed down. The small one puts
// up with her for half a second and then leaves.
function bear(it, w, dt) {
  press(it, w, Math.min(it.size * 2, it.squash + dt * 40))
  if (it.size > 1) {
    if (it.squash >= 4) fling(it, w)
    return
  }
  it.stoodAt ??= it.clock
  if (it.clock - it.stoodAt > 0.55) jump(it, w, it.x + (luck(it) < 0.5 ? -40 : 40))
}

const bug = (other) => other.kind.name === 'fireflies' || other.kind.name === 'moths'

function idle(it, w) {
  const fly = nearest(it, w, 46, bug)
  if (fly && luck(it) < 0.5) {
    face(it, fly.x)
    it.tongue = { x: fly.x, y: fly.y - 4, at: w.time }
    fly.fear = 1
    w.noise('lick', it.x, it.y)
  } else if (luck(it) > 0.62) return jump(it, w, it.homeX + (luck(it) - 0.5) * 2 * it.range)
  else if ((it.gap > 90 || w.quiet === 1) && !kin(it, w, 'heron', 200)) {
    // With large feet near by the whole choir is silent.
    it.puffed = 1
    w.call('croak', it.x, it.y, it, 160)
  }
  it.wait = 1.2 + luck(it) * 3
  it.mood = 'sit'
  it.moodAt = it.clock
}

/**
 * A frog, `size` 1 or 2. It croaks when nobody walks about, catches fireflies and jumps one leap towards
 * a tune. A small one carries her for half a second, a big toad throws her up eight squares, and higher
 * still if it leaps to a tune under her feet. All are silent while a heron is near.
 * @param {{ size?: number, [more: string]: any }} [options]
 */
export const frog = ({ size = 1, ...options } = {}) => ({
  kind,
  size,
  w: size > 1 ? 22 : 12,
  h: size > 1 ? 14 : 7,
  weight: size * 0.4,
  shy: size > 1 ? 0 : 46,
  range: 60,
  wades: true,
  ...options,
})
