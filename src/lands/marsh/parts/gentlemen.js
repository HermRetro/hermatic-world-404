import { makeRoom } from '../sound.js'
import { defaultMovement } from '@hermretro/hermatic-engine/physics/collision'
import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { frog } from '../../kit/parts/creatures/index.js'
import { blob, pose, redraw, sided } from '../../kit/parts/creatures/art.js'

// Three frogs that sing, each its one note, and never leave their seats. The small one and the big one are
// frogs as they are everywhere; the one between them has a drawing of his own.
const frogs = frog().kind
const colors = { F: '#6b8f5a', f: '#a9b27a', D: '#3c5d4a', e: '#f0dfae' }
const calm = [
  '..........KKKK......',
  '.........KfwCKK.....',
  '....KKKKKKfCKKfKK...',
  '...KffffffFffffffK..',
  '..KfFFFFFFFFfKKKKKK.',
  '.KfFFYFFFFFFFeeeeeK.',
  '.KFFFFFDDFFFeeeeeeK.',
  'KFFFFDFFFDFFeeeeeK..',
  'KFDFFFFFFDFFDeeeKK..',
  'KDDDKFFFDDKFDKeKffK.',
  '.KKfffffKKKfffKKfffK',
  '...KKKKK...KKK..KKK.',
]
const shut = redraw(calm, 1, '.........KfffKK.....', '....KKKKKKKKKKfKK...')
const middle = [calm, shut].map((rows) => pose(rows, { foot: 9, colors }))
const sizes = {
  1: { w: 12, h: 7, throat: [3, -3, 3], crown: [2, -9] },
  2: { w: 18, h: 11, throat: [4, -4, 5], crown: [3, -12] },
  3: { w: 22, h: 14, throat: [7, -6, 7], crown: [3, -16] },
}

// Eight squares and a hand.
const thrown = -Math.sqrt(2 * defaultMovement.gravity * 8.6 * 16)

const drawn = (it, b, w, t) => {
  const { throat, crown } = sizes[it.size]
  const x = it.x + it.shake
  const y = it.y
  const blink = (t + it.homeX * 0.13) % 4.1 < 0.14
  if (it.size === 2) middle[blink || it.sour > 0.5 ? 1 : 0](b, x, y, it.dir)
  else {
    // The kit's own drawing, with the few things it asks for.
    const like = {
      ...it,
      x,
      size: it.size > 1 ? 2 : 1,
      under: true,
      mood: 'sit',
      puffed: 0,
      tongue: null,
    }
    Object.assign(like, { squash: it.squash, awe: 0, hushed: 0, dreams: false, away: false, clock: t })
    frogs.paint(like, b, w, 0.1)
  }
  const d = sided(b, x, y, it.dir)
  if (it.puff > 0) {
    // The throat fills, and one sees who is singing and how low.
    const [u, v, r] = throat
    const full = Math.max(1, Math.round(r * Math.min(1, Math.sin(Math.min(1, it.puff) * Math.PI) * 1.3)))
    blob(d, colors.e, u, v, full, full - 1)
    d('#fff5d9', u - 1, v - full + 2, 2, 1)
  }
  if (it.glow > 0) alight(it, d, b, w)
  if (it.land.kept.concert) hat(d, crown, it.size)
}

// Whoever has swallowed a firefly shines through his waistcoat.
function alight(it, d, b, w) {
  const { throat } = sizes[it.size]
  const full = Math.min(1, it.glow * 6)
  const beat = w.reduced ? 1 : 0.8 + 0.2 * Math.sin(w.time * 2.4)
  blob(d, '#ffcc87', throat[0] - 3, throat[1], 3, 3)
  d('#fff9e0', throat[0] - 4, throat[1] - 1, 2, 2)
  emit(b.ctx, it.x, it.y - 4, 34 * full, '#ffcc87', full * beat)
}

// Whoever has been ordered once by somebody who meant it wears his hat from then on.
function hat(d, [u, v], n) {
  const wide = 4 + n * 2
  d(ink, u - wide / 2 - 2, v, wide + 4, 2)
  d(ink, u - wide / 2, v - 3 - n, wide, 4 + n)
  d('#41234b', u - wide / 2 + 1, v - 2 - n, wide - 2, 2 + n)
  d('#9f514b', u - wide / 2 + 1, v - 1, wide - 2, 1)
  d('#694459', u - wide / 2 + 1, v - 2 - n, 1, 2 + n)
}

const kind = {
  animal: true,
  layer: 3,
  touchedBy:{ bobbin:true },
  // Catch the near edge of the pad. Once past its singer she can
  // reach the next one without making the frog behind her sing.
  toolPoint(it,w) {
    const dx=it.x-w.hero.x
    if(dx*w.hero.dir < -5) return null
    return { x:it.x-Math.sign(dx)*Math.min(Math.abs(dx),it.w/2), y:it.y-it.h+1 }
  },
  // Hearing his own note from the fork gets a second reply.
  hear(it,w,{name,voice,note}){
    if (name==='fork-hum' && voice===it.name && note===it.note) sing(it,w,true)
  },
  reach: 8,
  start(it) {
    it.dir = it.face ?? -1
    it.puff = it.sour = it.shake = it.squash = it.pressed = 0
    it.pad = null
  },
  prompt: (it, w) => (silent(it, w) || w.hero.ground === it ? null : 'Poke'),
  use(it, w) {
    sing(it, w, true)
    it.sour = 1.6
    it.shake = 1
    return 'operate'
  },
  box: (it) =>
    it.size === 3 && {
      left: it.x - 11,
      right: it.x + 11,
      top: it.y - it.h + Math.round(it.squash),
      bottom: it.y,
      ledge: true,
    },
  // The toad is a spring. It goes down under her for a moment, and then up.
  push(it, w, h, input) {
    if (it.size !== 3 || h.ground !== it || input.down || h.low) return void (it.pressed = 0)
    it.squash = Math.min(5, it.squash + 1)
    if (++it.pressed < 7) return
    it.pressed = 0
    Object.assign(h, { vy: thrown, flung: true, ground: null, coyote: 0, buffer: 0 })
    w.noise('spring', it.x, it.y, { size: 2 })
    w.puff({ x: it.x, y: it.y, count: 6, wide: 14 })
  },
  step(it, w, dt) {
    const h = w.hero
    it.pad ??= it.on ? it.land.things.find((one) => one.name === it.on) : it
    if (it.pad !== it) it.y = it.pad.y - it.pad.h + it.pad.lies
    // Two notes a second at most look like two, not like one long one.
    it.puff = Math.max(0, it.puff - dt * 1.9)
    it.sour = Math.max(0, it.sour - dt)
    it.squash = Math.max(0, it.squash - dt * 24)
    it.shake = it.sour > 1.3 ? (w.reduced ? 0 : w.ticks % 16 < 8 ? 1 : -1) : 0
    const near = Math.abs(h.x - it.x) < 90 && Math.abs(h.y - it.y) < 90
    if (near && Math.abs(h.x - it.x) > 12) it.dir = Math.sign(h.x - it.x)
    else if (!near) it.dir = it.face ?? -1
  },
  paint: drawn,
}

/** Whether nobody in the hall makes a sound: while the water is away. */
export const silent = (it, w) => w.on(it.land, 'low')

/** One note. Poked, it counts for the choir; when they rehearse by themselves it is only heard and seen. */
export function sing(it, w, asked = false) {
  if (silent(it, w)) return
  makeRoom(it, w, 240)
  it.puff = 1
  w.play(it, it.note, {
    name: asked ? 'croak' : 'verse',
    sound: 'croak',
    over: asked ? 30 : 8,
    range: 240,
  })
}

/** `size` 1 to 3 with its `note`, 4 the highest; `on` the pad it sits on. */
export const gentleman = ({ size, ...rest }) => ({
  kind,
  size,
  note: { 1: 4, 2: 2, 3: 0 }[size],
  w: sizes[size].w,
  h: sizes[size].h,
  ...rest,
})
