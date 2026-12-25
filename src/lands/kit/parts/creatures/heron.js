import { mood, since, luck, beat, kin } from './being.js'
import { animal, blinks } from './manners.js'
import { cast, hull, limb, sided } from './art.js'
import { ink, peach, cream } from '../../../../art/brush.js'
import { stand, stride, bring, footing, face, sees } from '../../steer.js'

const feathers = ['#fff5d9', '#a9b3cf', '#6d7aa3', '#454a68']
const shade = '#30375c'

// Standing like a post: neck folded away, beak on its breast, one leg up.
const post = cast(26, 34, 10, (d) => {
  hull(
    d,
    [
      [-8, -8, -5],
      [-6, -16, -4],
      [-1, -22, -3],
      [4, -22, -4],
      [8, -15, -9],
    ],
    feathers,
  )
  d(shade, -7, -11, 6, 2)
  d(shade, -5, -9, 7, 2)
  d(shade, -8, -7, 6, 3)
  d(feathers[0], 5, -19, 2, 6)
  d(feathers[1], 6, -13, 1, 3)
  // The crown is flat, and the beak lies on its breast.
  hull(
    d,
    [
      [-4, -28, -22],
      [-2, -31, -21],
      [4, -31, -20],
      [6, -29, -21],
    ],
    ['#fff5d9', '#fff5d9', '#dcd2cf', '#a9b3cf'],
    2,
  )
  d(shade, -5, -30, 7, 3)
  d(shade, -9, -28, 6, 2)
  d(shade, -11, -26, 4, 1)
  d(ink, 5, -28, 5, 15)
  d('#efa855', 6, -27, 3, 9)
  d('#efa855', 7, -18, 1, 4)
  d(peach, 6, -27, 1, 7)
  d('#e17c50', 8, -27, 1, 8)
})
const body = cast(34, 20, 18, (d) => {
  hull(
    d,
    [
      [-15, -6, -3],
      [-10, -11, -3],
      [-3, -15, -2],
      [5, -15, -3],
      [10, -11, -6],
    ],
    feathers,
  )
  d(shade, -14, -6, 8, 2)
  d(shade, -11, -8, 6, 1)
  d(shade, -8, -4, 8, 2)
  d(cream, 1, -15, 4, 1)
})
const skull = cast(28, 12, 7, (d) => {
  hull(
    d,
    [
      [-3, -7, -3],
      [0, -9, -2],
      [4, -8, -3],
      [6, -6, -3],
    ],
    feathers,
  )
  d(shade, -5, -9, 8, 2)
  d(shade, -7, -7, 3, 1)
  d(ink, 6, -7, 12, 4)
  d('#efa855', 6, -6, 11, 1)
  d('#e17c50', 6, -5, 8, 1)
  d(peach, 6, -6, 5, 1)
})

const kind = animal('heron', {
  layer: 2,
  start(it) {
    it.goal = it.homeX
    it.pace = it.gait = 0
    it.still = true
    it.turnedFor = 0
    mood(it, 'post')
  },
  // Only a post can be stood on. One that walks is a heron.
  box: (it) =>
    it.mood === 'post' && {
      left: Math.round(it.x) - 8,
      right: Math.round(it.x) + 8,
      top: Math.round(it.y) - it.h,
      bottom: Math.round(it.y),
      ledge: true,
    },
  step(it, w, dt) {
    const h = w.hero
    if (!it.under) {
      bring(w, it, () => stand(w, it, dt))
      return
    }
    it.under = footing(w, it)
    it.pace = 0
    const seen = watches(it, w) || w.load(it) > 0
    it.turnedFor = seen ? 0 : it.turnedFor + dt
    if (seen) {
      if (it.mood !== 'post') {
        w.noise('settle', it.x, it.y)
        mood(it, 'post')
      }
      return
    }
    if (it.turnedFor < 0.3) return
    if (it.mood === 'post') mood(it, 'stalk')
    if (beat(it, w)) it.prey = kin(it, w, 'fish', 40)
    if (it.prey && luck(it) < 0.004) return strike(it, w)
    // It comes up behind her, as near as good manners allow, and never leaves its beat.
    const back = h.x - h.dir * it.near
    it.goal = Math.max(it.homeX - it.range, Math.min(it.homeX + it.range, back))
    const way = Math.sign(it.goal - it.x)
    if (Math.abs(it.goal - it.x) < 4 || Math.abs(h.y - it.y) > 150) return void face(it, h.x)
    it.dir = way
    it.pace = 62
    it.gait += 62 * dt
    it.stopped = stride(w, it, way * 62 * dt, 20)
    if (it.stopped) it.pace = 0
    else if (Math.floor(it.gait / 30) !== Math.floor((it.gait - 62 * dt) / 30))
      w.noise('drip', it.x, it.y, { quiet: true })
  },
  paint(it, b, w, t) {
    const { x, y, dir } = it
    const d = sided(b, x, y, dir)
    if (it.mood === 'post') {
      // One leg, and the other foot just showing in the feathers.
      limb(d, '#c98256', 0, -15, 0, -3, 1, 1)
      d(ink, -3, -1, 9, 1)
      d('#c98256', -1, -2, 6, 1)
      d('#c98256', 0, -9, 2, 2)
      limb(d, '#c98256', 3, -15, 5, -12, 1, 1)
      post(b, x, y - 13, dir, it.dye)
      // Only the eye follows her.
      if (blinks(it, t, 4.6)) d(shade, 2, -40, 3, 1)
      else {
        d(ink, 1, -42, 5, 4)
        d('#ffcc87', 2, -42, 3, 3)
        d(ink, (w.hero.x - it.x) * dir > 0 ? 4 : 2, -41, 1, 2)
      }
      return
    }
    const pace = it.gait * 0.1
    const dip = w.reduced ? 0 : Math.round(Math.abs(Math.sin(pace)) * 1)
    for (const near of [false, true]) {
      const late = near ? 0 : Math.PI
      const tone = near ? '#c98256' : '#8a5a62'
      const swing = it.pace ? Math.sin(pace + late) : near ? -0.3 : 0.4
      const lift = it.pace ? Math.max(0, Math.cos(pace + late)) : 0
      const foot = Math.round(swing * 9)
      const knee = [Math.round(foot * 0.5 - 3 + lift * 6), -12 - Math.round(lift * 4)]
      limb(d, tone, 0, -23, ...knee, 1, 1)
      limb(d, tone, ...knee, foot, -2 - Math.round(lift * 6), 1, 1)
      d(ink, foot - 1, -2 - Math.round(lift * 6), 7, 2)
      d(tone, foot, -2 - Math.round(lift * 6), 5, 1)
    }
    body(b, x, y - 19 + dip, dir, it.dye)
    // The neck makes an S and the head goes first, as with all of them.
    const jab = it.mood === 'strike' ? Math.sin(Math.min(1, since(it) / 0.5) * Math.PI) : 0
    const nod = it.pace && !w.reduced ? Math.round(Math.sin(pace * 2) * 2) : 0
    const hx = 13 + nod + Math.round(jab * 8)
    const hy = -47 + dip + Math.round(jab * 36)
    const neck = [
      [6, -31 + dip],
      [12, -35 + dip],
      [9, -41 + dip + Math.round(jab * 16)],
      [hx - 1, hy - 3],
    ]
    for (let n = 1; n < neck.length; n++)
      limb(d, ink, neck[n - 1][0] - 1, neck[n - 1][1] - 1, neck[n][0] - 1, neck[n][1] - 1, 5)
    for (let n = 1; n < neck.length; n++)
      limb(d, n > 1 ? '#fff5d9' : '#a9b3cf', ...neck[n - 1], ...neck[n], 3)
    for (let n = 2; n < neck.length; n++) limb(d, '#a9b3cf', ...neck[n - 1], ...neck[n], 1)
    skull(b, x + dir * hx, y + hy, dir, it.dye)
    d('#ffcc87', hx + 2, hy - 7, 2, 2)
    d(ink, hx + 3, hy - 7)
  },
})

/** Whether she looks at it. In the dark she cannot see that far. */
function watches(it, w) {
  const h = w.hero
  if (Math.abs(it.x - h.x) < 14) return true
  if ((it.x - h.x) * h.dir < 0) return false
  const far = w.dark > 0.5 && w.lit(it.x, it.y - 24) < 0.1 ? 90 : 420
  return Math.hypot(it.x - h.x, it.y - h.y) < far && sees(w, h.x, h.y - 26, it.x, it.y - 30)
}

function strike(it, w) {
  mood(it, 'strike')
  it.turnedFor = -0.6
  w.call('splash', it.x + it.dir * 14, it.y, it, 120)
}

/**
 * A heron. While she looks at it, it is a post, and may be used as one: it carries her, 44 px up. Turned
 * away from, it stalks after her to `near` pixels behind her back, up to `range` from home, and
 * stands still again the moment she looks. Lead it backwards to where a step is missing. Frogs fall silent
 * near it and fish keep away.
 */
export const heron = (options = {}) => ({
  kind,
  w: 14,
  h: 44,
  weight: 0.8,
  near: 40,
  range: 200,
  shy: 0,
  wades: true,
  ...options,
})
