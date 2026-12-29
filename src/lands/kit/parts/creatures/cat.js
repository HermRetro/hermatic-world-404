import { mood, since, beat, breath } from './being.js'
import { animal, blinks } from './manners.js'
import { pose, redraw, sided } from './art.js'
import { stand, walkTo, face, clamber, groundAt, sees } from '../../steer.js'
import { ink, violet } from '../../../../art/brush.js'

// The tom from the old Silent City, who has learned to walk since.
const sit = [
  '......KK.....KK.',
  '......KgK...KgK.',
  '......KVRKKKRVK.',
  '......KPPVgVPPK.',
  '.....KPPPVgVPPPK',
  '.....KPPYYgPYYPK',
  '.....KPPKYCgKYVK',
  '.....KPgCCrCCgPK',
  '....KKPVgCCCgVK.',
  '...KVPVPPgCgPK..',
  '..KVPPPPPgCgPK..',
  '.KVPVVPPPgCgPK..',
  '.KVVPPVPPPgPPK..',
  '.KPVPPPPPKPPVK..',
  '..KggggPKssKssK.',
  '...KKKKKKKKKKKK.',
]
const slit = redraw(sit, 5, '.....KPPPPgPPPPK', '.....KPPKKCgKKVK')
// Seen from behind it is all ears and patience.
const back = [
  '......KK.....KK.',
  '......KVK...KVK.',
  '......KVPKKKPVK.',
  '......KPVPPPVPK.',
  '.....KPPPVPVPPPK',
  '.....KPVPPPPPVPK',
  '.....KPPPVPVPPPK',
  '......KPPPPPPPK.',
  '....KKKVPPVPPVK.',
  '...KVPPPPVPPPPK.',
  '..KVPPVPPPPVPPK.',
  '.KVPPPPPVPPPPPK.',
  '.KVPPVPPPPPVPPK.',
  '.KPPPPPPPPPPPPK.',
  '..KPPPPPPPPPPPK.',
  '...KKKKKKKKKKKK.',
]
const head = [
  '.............K...K..',
  '............KgK.KgK.',
  '............KVRKRVK.',
  '............KPPgPPPK',
  '....KKKKKKKKKPYPPYPK',
  '..KKVVPPVVPPVPKCgKCK',
  '.KVVPPPPVPPPPPgCrCgK',
  '.KVPPVPPPPVPPPPKgKK.',
  '.KPPPPPPPPPPPPPKK...',
]
const step = [
  [
    ...head,
    '.KPPKPPKKKKPPKPPK...',
    '.KPK.KPK.KPPK.KPK...',
    '.KgK.KgK.KgK..KgK...',
    '..K...K...K....K....',
  ],
  [
    ...head,
    '..KPPKPK.KKPPPPK....',
    '...KPPK....KPPK.....',
    '...KgKgK...KgKgK....',
    '....K.K.....K.K.....',
  ],
]
const curled = [
  '..............K..K..',
  '.....KKKKKKK.KVKKVK.',
  '...KKVVVPVVVKPPgPPK.',
  '..KVVPPPPVPPKPPgPPPK',
  '.KVPPPVPPPPPKPKKgKKK',
  '.KVPPPPPPVPPPKgCrCK.',
  'KVPVPPPPPPPPPPKKKKK.',
  'KVPPPPPPPVVVVVVgsK..',
  '.KVVVVVVVPPPPPVKK...',
  '..KKKKKKKKKKKKK.....',
]
const sits = pose(sit, { foot: 9 })
const slits = pose(slit, { foot: 9 })
const turned = pose(back, { foot: 9 })
const steps = step.map((rows) => pose(rows, { foot: 9 }))
const sleeps = pose(curled, { foot: 9 })
const inhales = pose([...curled.slice(0, 5), curled[4], ...curled.slice(5)], { foot: 9 })

const kind = animal('cat', {
  layer: 1,
  start(it, w) {
    it.places = [[0, 0], ...(it.spots ?? [])].map(([dx, dy]) => {
      const x = it.homeX + dx
      return { x, y: groundAt(w, x, it.homeY + dy) ?? it.homeY + dy }
    })
    it.pace = 0
    it.warm = null
    it.unseen = 0
    it.dozing = false
    mood(it, 'sit')
  },
  hum: () => 'cat',
  step(it, w, dt) {
    if (!stand(w, it, dt)) return
    it.pace = 0
    it.unseen = watched(it, w) ? 0 : it.unseen + dt
    if (beat(it, w)) think(it, w)
    it.dozing = it.mood === 'doze'
    moods[it.mood](it, w, dt)
  },
  paint(it, b, w, t) {
    const { x, y, dir } = it
    const d = sided(b, x, y, dir)
    if (it.mood === 'doze') {
      ;(breath(it, w, t, 1.2) ? inhales : sleeps)(b, x, y, dir, it.dye)
      const twitch = !w.reduced && t % 4.3 > 4 ? 1 : 0
      return d(it.dye?.s ?? '#c5b6b1', 6, -3 - twitch, 2, 2)
    }
    if (it.pace) {
      const sway = w.reduced ? 0 : Math.sin(t * 3) * 1.5
      tail(d, 9, -7, (i) => -9 - i * 0.35 + (sway * i) / 9, it.dye)
      const step = it.gait === undefined ? it.clock * (it.pace > 60 ? 11 : 7) : it.gait / 4
      steps[Math.floor(step) % 2](b, x, y, dir, it.dye)
      if (it.collar) {
        d(it.collar, 4, -8, 1, 4)
        d('#ffcc87', 5, -5, 2)
      }
      return
    }
    // The tail does the talking.
    const sway = w.reduced ? 0 : Math.sin(t * 2)
    tail(d, 12, -3, (i) => -8 - 4 * Math.sin(i * 0.19) + i * 0.24 * sway, it.dye)
    const bored = it.gap > 60 && since(it) % 11 > 7
    ;(bored ? turned : blinks(it, t, 4) ? slits : sits)(b, x, y, dir, it.dye)
    if (it.collar && !bored) {
      d(it.collar, -1, -7, 6, 1)
      d('#ffcc87', 2, -6, 2, 2)
      d('#fff5cc', 2, -6)
    }
    if (it.mood === 'lap' && !w.reduced) purr(b, x, y - 19, t)
  },
})

function tail(d, long, v, at, { V = violet, s = '#c5b6b1', K = ink } = {}) {
  for (let i = 0; i < long; i++) d(K, at(i), v - i - 1, 4, 3)
  for (let i = 0; i < long; i++) {
    d(i > long - 4 ? s : V, at(i) + 1, v - i, 2, 1)
    if (i === long - 6) d(s, at(i) + 1, v - i)
  }
}

// Small waves in the air, as wide as it is content.
function purr(b, x, y, t) {
  const n = Math.floor(t * 2) % 3
  for (let i = 0; i <= n; i++) b.d('#8993ae', x + 12 + i * 3, y + 6 - (i % 2), 2, 1)
}

/** Whether she could see it move: near enough, looking that way, with nothing in between. */
function watched(it, w) {
  const h = w.hero
  if (Math.abs(it.x - h.x) > 330 || Math.abs(it.y - h.y) > 190) return false
  return (it.x - h.x) * h.dir > -10 && sees(w, h.x, h.y - 26, it.x, it.y - 8)
}

const within = (it, x, y, reach) => Math.abs(x - it.x) < reach && Math.abs(y - it.y) < 60

// What a cat wants, in this order: her lap, the warmest place, and to be on the other side.
function think(it, w) {
  const h = w.hero
  if (it.mood === 'lap') return
  if (w.quiet === 1 && within(it, h.x, h.y, 170) && it.mood !== 'come') return mood(it, 'come')
  if (it.mood === 'come') return
  it.warm = warmest(it, w)
  if (it.warm && it.mood !== 'doze') {
    if (Math.abs(it.warm.x - it.x) > 16) return mood(it, 'seek')
    return mood(it, 'doze')
  }
  if (!it.warm && it.mood === 'doze') mood(it, 'sit')
  if (it.mood !== 'sit') return
  if (it.gap < 240) face(it, h.x)
  // It never leaves while she looks, and it is never seen arriving.
  const other = across(it, h)
  if (other && it.unseen > 0.5 && !watched({ ...it, x: other.x, y: other.y }, w)) {
    it.x = other.x
    it.y = other.y
    it.dir = h.x < it.x ? -1 : 1
    it.moodAt = it.clock
  }
}

/** The place farthest from her, unless it is there already or she is not near. */
function across(it, h) {
  const far = (p) => Math.hypot(p.x - h.x, p.y - h.y)
  if (far(it) > 260) return null
  const best = it.places.reduce((one, p) => (far(p) > far(one) ? p : one))
  return Math.abs(best.x - it.x) + Math.abs(best.y - it.y) > 20 ? best : null
}

function warmest(it, w) {
  let best = null
  for (const light of w.lights) {
    if (light === w.hero || !within(it, light.x, light.y + 10, it.keen)) continue
    // What she carries does not count, and neither do flies.
    if (light.by || (w.carried && Math.hypot(light.x - w.carried.x, light.y - w.carried.y) < 24))
      continue
    if (!best || light.radius > best.radius) best = light
  }
  return best
}

function go(it, w, x, speed, dt, stop) {
  it.pace = speed
  if (walkTo(w, it, x, speed, dt, stop, 60)) return true
  return !!it.stopped && !clamber(w, it, it.dir, 50)
}

const moods = {
  sit() {},
  doze() {},
  seek(it, w, dt) {
    if (it.warm && !go(it, w, it.warm.x, 46, dt, 13)) return
    it.pace = 0
    mood(it, it.warm && Math.abs(it.warm.x - it.x) < 30 ? 'doze' : 'sit')
  },
  come(it, w, dt) {
    if (w.quiet < 1) return mood(it, 'sit')
    if (!go(it, w, w.hero.x, 40, dt, 17)) return
    it.pace = 0
    if (Math.abs(w.hero.x - it.x) > 24) return
    face(it, w.hero.x)
    w.noise('cat', it.x, it.y)
    mood(it, 'lap')
  },
  lap(it, w) {
    if (w.quiet < 0.5) mood(it, 'sit')
    else if (since(it) > 2.5 && w.ticks % 240 === 0) w.noise('cat', it.x, it.y, { quiet: true })
  },
}

/**
 * The cat that is always on the other side. It knows the places in `spots: [[dx, dy], ...]` besides its
 * own, and sits in whichever is farthest from her; it only changes over while she cannot see it. Two
 * things bring it over on foot: her sitting still nearby, and the warmest lamp or fire within `keen` pixels,
 * beside which it falls asleep, even on a plate (it weighs half of her). Mice hide from it unless it sleeps.
 * There are nine of them, in the `coats` of coats.js; `collar` is a colour.
 */
export const cat = (options = {}) => ({ kind, w: 14, h: 14, weight: 0.5, keen: 190, shy: 0, ...options })
