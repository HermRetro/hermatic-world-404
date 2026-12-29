import { mood, since, luck, beat, breath, kin } from './being.js'
import { animal, blinks } from './manners.js'
import { pose, sided, redraw, wing } from './art.js'
import { fly, stand } from '../../steer.js'

const front = [
  '.KK..........KK.',
  '.KLKKKKKKKKKKLK.',
  '.KLLRRRLLRRRLLK.',
  '.KLYYYYRRYYYYLK.',
  'KLYYYYYRRYYYYYLK',
  'KLYYYYYGGYYYYYLK',
  'KBYYYYYGoYYYYYBK',
  '.KBYYYBLoBYYYBK.',
]
const body = [
  '.KLBLLssosLLBLK.',
  'KLLBsCsCsCssBLLK',
  'KLRBssssssssBRLK',
  'KBLBCsCsCsCsBLBK',
  'KBRLssssssssLRBK',
  'KBBLsCsCsCssLBBK',
  '.KBBKssssssKBBK.',
  '..KK.KsCsCK.KK..',
  '....KGKKKKGK....',
  '....KK....KK....',
]
const shutEyes = redraw(
  front,
  3,
  '.KLRRRRRRRRRRLK.',
  'KLRRRRRRRRRRRRLK',
  'KLYRRRYGGYRRRYLK',
  'KBKYYYKGoKYYYKBK',
  '.KBKKKBLoBKKKBK.',
)
const awake = pose([...front, ...body], { foot: 8 })
const asleep = pose([...shutEyes, ...body.slice(1)], { foot: 8 })
const resting = pose([...shutEyes, ...body], { foot: 8 })
// Turned right away: only the back of a very round head.
const away = pose(
  [
    ...redraw(
      front,
      2,
      '.KLLLRLLLLRLLLK.',
      '.KLRLLLRLLLLRLK.',
      'KLLLLRLLLLRLLLLK',
      'KLRLLLLRLLLLRLLK',
      'KBLLRLLLLRLLLLBK',
      '.KBLLLBLLLBLLBK.',
    ),
    ...body,
  ],
  { foot: 8 },
)

const kind = animal('owl', {
  layer: 0,
  start(it) {
    it.spot = 0
    it.look = 0
    it.lookY = 0
    mood(it, 'perch')
  },
  hum: () => 'hoot',
  hear(it, w, { name, x, y }) {
    if (it.mood !== 'perch' || name === 'hoot') return
    it.heard = { x, y, at: w.time }
    if (it.fear === 1 && it.perches) take(it, w)
  },
  step(it, w, dt) {
    if (it.mood === 'fly') {
      const [dx, dy] = it.spot ? it.perches[it.spot - 1] : [0, 0]
      if (fly(w, it, it.homeX + dx, it.homeY + dy, 130, dt)) mood(it, 'perch')
      return
    }
    if (!stand(w, it, dt)) return
    if (beat(it, w)) watch(it, w)
    if (it.fear > 0.9 && it.gap < 40 && it.perches) return take(it, w)
    if (it.mood === 'perch' && since(it) > 7 && w.quiet > 0.9 && w.ticks % 900 === 0)
      w.call('hoot', it.x, it.y - 10, it, 300)
    // The head turns slowly and stops where it wants to look.
    const step = dt * (w.reduced ? 40 : 7)
    it.look += Math.max(-step, Math.min(step, it.wantX - it.look))
    it.lookY += Math.max(-step, Math.min(step, it.wantY - it.lookY))
  },
  paint(it, b, w, t) {
    const d = sided(b, it.x, it.y, 1)
    if (it.mood === 'fly') {
      const lift = w.reduced ? 6 : Math.round(11 * Math.sin(it.clock * 11))
      const { Y = '#ffcc87', L = '#98544e', B = '#603449', R = '#bf7161' } = it.dye ?? {}
      for (const side of [-1, 1]) {
        const half = sided(b, it.x, it.y, side)
        wing(half, 5, -11, 19, 8, lift, [Y, L, B])
        wing(half, 5, -12, 12, 5, Math.round(lift * 0.7), [Y, R, L])
      }
      awake(b, it.x, it.y, 1, it.dye)
      eyes(d, 0, 0)
      return
    }
    if (it.dozing) return (breath(it, w, t, 1) ? resting : asleep)(b, it.x, it.y, 1, it.dye)
    if (Math.abs(it.look) > 1.6) return away(b, it.x, it.y, 1, it.dye)
    awake(b, it.x, it.y, 1, it.dye)
    const u = Math.round(it.look)
    const v = Math.round(it.lookY)
    if (!blinks(it, t, 5)) eyes(d, u, v)
    else
      for (const side of [-6, 1]) {
        d(it.dye?.R ?? '#98544e', side, -14, 5, 3)
        d('#11172f', side, -12, 5, 1)
      }
  },
})

function eyes(d, u, v) {
  for (const side of [-5, 2]) {
    d('#11172f', side + u, -14 + v, 3, 3)
    d('#fff3bb', side + u + (u < 0 ? 0 : 2), -14 + v)
  }
}

/** The first of the things it knows of that she has not found or done yet. */
function secret(it, w) {
  for (const one of it.knows ?? []) {
    if (one.until && w.meets(it, one.until)) continue
    return one
  }
  return null
}

// By default it looks at her. When she sits still, or stands where she could see
// what it means, it stares at what she has missed.
function watch(it, w) {
  const h = w.hero
  const bright = Math.max(w.lit(it.x, it.y - 12), 0)
  it.dozing = it.sleepy && w.quiet < 1 && it.fear < 0.1 && bright > 0.35
  if (it.dozing) return
  const known = secret(it, w)
  const heard = it.heard && w.time - it.heard.at < 1.5 && it.heard
  const stares = known && (w.quiet > 0.5 || w.time % 7 > 2.6)
  const mouse = kin(it, w, 'mouse', 120)
  const goal = heard || (stares ? { x: it.homeX + known.x, y: it.homeY + known.y } : (mouse ?? h))
  const dx = goal.x - it.x
  const dy = goal.y - (it.y - 14)
  const far = Math.hypot(dx, dy) || 1
  it.wantX = Math.abs(dx) < 10 ? 0 : (dx / far) * 1.4
  it.wantY = Math.abs(dy) < 12 ? 0 : (dy / far) * 1.4
}

function take(it, w) {
  it.spot = (it.spot + 1 + Math.floor(luck(it) * it.perches.length)) % (it.perches.length + 1)
  w.noise('wings', it.x, it.y)
  mood(it, 'fly')
}

/**
 * An owl. Its eyes follow her, a mouse or a sound, and then go back to what she has missed: `knows` is a
 * list of `{ x, y, until }`, places seen from its perch and the signal after which it forgets them.
 * Sit still and it stares there without a break. `perches`: other places `[dx, dy]` it flies to when
 * disturbed. `sleepy: true`: it dozes in lamplight and only watches in the dark.
 */
export const owl = (options = {}) => ({
  kind,
  w: 14,
  h: 18,
  weight: 0.6,
  shy: 34,
  wantX: 0,
  wantY: 0,
  ...options,
})
