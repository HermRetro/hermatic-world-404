import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { portraitOf } from '../../kit/portrait.js'
import { mount, stand } from '../../kit/parts/rides/motion.js'
import { edgeOf, middleOf } from './spot.js'
import { sitting } from './onlooker.js'
import { fogOver, unmirrored } from './sight.js'

// What the water does not show is not there. On one plank under the house that is she. If she sits down on it,
// the plank, the pond and its bed are not there for her either, and she sinks into the cloakroom under them.
// There her reflection can hang on the last hook for a while, and she walks on what is not there.
const R = Math.round
const wood = ['#4a4450', '#6d6262', '#c9b48c']
const brass = ['#694459', '#c57351', '#ffcc87']

// ---- the plank

const sinks = { after: 2, speed: 60 }

/** Whether the water has no picture of her: on that plank, or while it hangs on its hook. */
export const casts = (w, land) =>
  !unmirrored(land) && !land.things.some((it) => it.kind === plank && Math.abs(w.hero.x - it.x) < 10)

function sink(it, w, h) {
  const trip = { land: it.land.id, stance: 'sit', rewound: h.rewound }
  const from = { x: it.x, y: h.y }
  let spent = 0
  trip.step = (hero, input, dt) => {
    if (hero.rewound !== trip.rewound) return void (hero.ride = null)
    spent += dt
    hero.x += Math.max(-20 * dt, Math.min(20 * dt, from.x - hero.x))
    hero.y = Math.min(it.under, from.y + spent * sinks.speed * Math.min(1, spent))
    hero.lastFloor = hero.y
    hero.vx = hero.vy = 0
    if (hero.y >= it.under) stand(w, hero, { x: from.x, y: it.under })
  }
  mount(h, trip)
  w.noise('hush', h.x, h.y)
}

const plank = {
  always: true,
  layer: -1,
  // The water shows a gap where it lies.
  start(it) {
    it.under = edgeOf(it.land, it.floor)
    it.twin = (one, b) => b.ctx.clearRect(R(one.x) - 8, one.y, 16, 9)
  },
  step(it, w) {
    const h = w.hero
    if (h.ride || !h.ground || w.glitch) return
    if (Math.abs(h.x-it.x)>=9 || Math.abs(h.y-it.y)>=3) return
    // On the plank that cannot hold an image the second pair of feet
    // goes through the boards first. Follow it without having to sit.
    const print=w.gear.tools.pocket.print
    const stamped=print && Math.abs(print.x-it.x)<9 && print.y===it.y
    if (h.sit>=sinks.after || (stamped && w.time-print.at>0.7)) sink(it,w,h)
  },
  // One like the others, only that nobody has ever put a nail into it, and nobody's shoes have worn it.
  paint(it, b, w) {
    const x = R(it.x) - 8
    b.d(ink, x, it.y, 16, 7)
    b.d(wood[1], x + 1, it.y, 14, 5)
    b.d(wood[2], x + 1, it.y, 14, 1)
    if (Math.abs(w.hero.x-it.x)<9 && Math.abs(w.hero.y-it.y)<3) {
      const p=w.gear.tools.pocket.print
      const u=p && Math.abs(p.x-it.x)<9 && p.y===it.y ? (w.time-p.at)/0.7 : w.hero.sit/sinks.after
      if (u>0) for (const [i,v] of [4,9].entries()) b.d('#8fc7b4', x+v, it.y+3+R(Math.min(1,u)*22)+i*4, 3,2)
    }
  },
}

/** The plank where nobody stands. Sitting on it leads down to the floor of row `floor`. */
export const emptyPlank = ({ floor }) => ({ id: 'empty-plank', kind: plank, w: 16, h: 16, floor })

// A frog beside it has noticed something. When she has crossed the plank it looks at the water, at her, and at
// the water once more.
const noticing = {
  layer: 3,
  start(it) {
    Object.assign(it, { dir: -1, puffed: 0, thinks: 0, was: 0 })
  },
  step(it, w, dt) {
    const h = w.hero
    const spot = it.x + it.watches
    const side = Math.sign(h.x - spot)
    if (it.was && side && side !== it.was && Math.abs(h.y - it.y) < 24) it.thinks = 3.2
    if (side) it.was = side
    it.thinks = Math.max(0, it.thinks - dt)
    const atHer = it.thinks === 0 || (it.thinks > 1.2 && it.thinks < 2.3)
    const goal = atHer ? h.x : spot
    it.bows = it.thinks > 0 && !atHer
    if (Math.abs(goal - it.x) > 8) it.dir = Math.sign(goal - it.x)
    it.puffed = it.thinks > 0 && it.thinks < 0.5 ? it.thinks : 0
  },
  paint: (it, b, w, t) => sitting(it, b, w, t, { ...it, y: it.y + (it.bows ? 1 : 0) }),
}

/** `watches` is where the plank lies from it, in pixels. */
export const noticer = ({ watches }) => ({ id: 'noticer', kind: noticing, w: 12, h: 7, watches })

// ---- the hook

const hook = {
  always: true,
  touchedBy: {bobbin:true},
  reach: 12,
  layer: 1,
  start(it) {
    it.land.state.unmirrored = false
    it.rest = null
  },
  prompt: (it) => (unmirrored(it.land) ? 'Take down' : 'Hang up'),
  use(it, w) {
    const hangs = !unmirrored(it.land)
    it.land.state.unmirrored = hangs
    it.rest = w.rest
    it.at = w.time
    w.noise(hangs ? 'glass-note' : 'plip', it.x, it.y - 60)
    w.puff({
      x: it.x,
      y: it.y - 62,
      count: 8,
      wide: 14,
      spread: 26,
      vy: 8,
      gravity: 20,
      colors: ['#a9cfc4', '#3a6a70'],
    })
  },
  step(it, w) {
    const { land } = it
    if (!unmirrored(land)) return
    const h = w.hero
    const col = (h.x - middleOf(land, 0)) / 16
    // It comes after her when she leaves the land, and when she has slept somewhere.
    if (col < -2 || col > 361 || w.rest !== it.rest) {
      land.state.unmirrored = false
      w.noise('plip', h.x, h.y)
      return
    }
    // Nobody lets go of a fog that somebody stands on.
    const high = h.ground && h.y < edgeOf(land, 11)
    if (high && fogOver(land) < 1 && fogOver(land) > 0.55 && w.ticks % 120 === 0)
      w.sky.setWeather('fog', 20)
  },
  // Something hangs there that one sees only from the side of the eye.
  paint(it, b, w, t) {
    if (!unmirrored(it.land)) return
    const sway = w.reduced ? 0 : R(1.4 * Math.sin(t * 1.3))
    for (let v = 0; v < 40; v += 3) {
      const wide = 5 + R(4 * Math.sin(v / 9))
      if ((v + Math.floor(t * 2)) % 4)
        b.d('#3a6a70', it.x - wide + (v > 20 ? sway : 0), it.y - 66 + v, 2, 1)
      if ((v + Math.floor(t * 2)) % 5)
        b.d('#3a6a70', it.x + wide + (v > 20 ? sway : 0), it.y - 66 + v, 2, 1)
    }
  },
}

/** The last hook. It sets `land.state.unmirrored`, which nobody saves. */
export const lastHook = { id: 'last-hook', kind: hook, w: 18, h: 60 }

// ---- the basin

const deep = 88

/** How far the wall of the basin stands in from its ends at a depth. */
const inset = (v) => (v > deep - 26 ? R(26 - Math.sqrt(Math.max(0, 26 * 26 - (v - deep + 26) ** 2))) : 0)

function coat(b, x, y, tone, long, hat) {
  // Upside down from the hook: `y` is the hook's own height in the water, and it hangs toward the surface.
  const up = (u, v, wide, tall, color) => b.d(color, x + u, y - v - tall, wide, tall)
  for (let v = 0; v < long; v++) {
    // A loop, a collar, shoulders that fall, and a skirt that swings out.
    const half = v < 3 ? 1 : v < 6 ? 3 : v < 12 ? 3 + R((v - 5) * 0.9) : 8 + R((v - 12) / 14)
    up(-half - 1, v, 2 * half + 2, 1, ink)
    up(-half, v, 2 * half, 1, tone[0])
    if (v > 2 && v < 6) up(-half, v, 2 * half, 1, tone[1])
    if (v > 5) up(0, v, 1, 1, ink)
    // Two empty sleeves.
    if (v < 11 || v > 32) continue
    const out = 7 + R((v - 11) / 6)
    for (const side of [-1, 1]) {
      up(side * out - 3, v, 6, 1, ink)
      if (v < 32) up(side * out - 2, v, 4, 1, v > 29 ? tone[1] : tone[0])
      if (v < 30) up(side * out - 2, v, 1, 1, tone[1])
    }
  }
  up(-9, long, 18, 1, ink)
  for (let v = 14; v < long - 6; v += 7) up(2, v, 2, 2, '#c9b48c')
  if (!hat) return
  up(-9, -5, 18, 3, ink)
  up(-8, -4, 16, 1, tone[1])
  up(-5, -17, 10, 13, ink)
  up(-4, -16, 8, 11, '#332f45')
  up(-4, -7, 8, 2, '#9f514b')
}
const coats = [
  { n: 0, tone: ['#47607a', '#7fa0a8'], long: 44 },
  { n: 2, tone: ['#7c4550', '#bf7161'], long: 38 },
  { n: 5, tone: ['#5c6d4a', '#8f9f68'], long: 47, hat: true },
]

const pictures = new WeakMap()
/** The picture of her as it was when she hung it up: a reflection on a hook does not walk along. */
function hung(it, w) {
  if (!unmirrored(it.land)) return void pictures.delete(it)
  if (pictures.has(it)) return pictures.get(it)
  const image = portraitOf(w.hero)
  if (!image) return null
  const copy = canvas(image.width, image.height)
  copy.getContext('2d').drawImage(image, 0, 0)
  pictures.set(it, copy)
  return copy
}

const basin = {
  layer: -2,
  start(it) {
    it.left = middleOf(it.land, it.from) - 8
    it.right = middleOf(it.land, it.to) + 8
    it.w = it.right - it.left
    it.x = (it.left + it.right) / 2
    it.y = edgeOf(it.land, it.at) + deep
    it.h = deep
  },
  paint(it, b, w, t) {
    const { ctx } = b
    const { left, right } = it
    const y = it.y - deep
    const still = w.reduced
    for (let v = 0; v < deep + 3; v++) {
      const u = inset(Math.min(deep - 1, v))
      b.d(ink, left + u - 3, y + v, right - left - 2 * u + 6, 1)
      if (v < deep) b.d(brass[0], left + u - 2, y + v, right - left - 2 * u + 4, 1)
    }
    ctx.save()
    ctx.beginPath()
    for (let v = 0; v < deep; v++) ctx.rect(left + inset(v), y + v, right - left - 2 * inset(v), 1)
    ctx.clip()
    b.d('#0b1426', left, y, right - left, deep)
    // The wall, darker the deeper it goes, and the rail on it.
    for (let x = left + 6; x < right; x += 18) b.d('#121d33', x, y + 2, 1, deep)
    const rail = y + 69
    b.d('#2c3044', left, rail, right - left, 6)
    b.d('#454a5c', left, rail + 5, right - left, 1)
    const at = (n) => middleOf(it.land, it.first) + n * 17 + (n === 7 ? 10 : 0)
    for (let n = 0; n < 8; n++) {
      b.d(brass[1], at(n), rail - 5, 2, 8)
      b.d(brass[2], at(n) + 1, rail - 6, 4, 2)
    }
    const breath = still ? 0 : Math.sin(t * 0.7)
    for (const { n, tone, long, hat } of coats)
      coat(b, at(n) + 2 + R(breath * (n % 2 ? 1 : 0)), rail - 2, tone, long, hat)
    herself(it, b, w, t, at(7) + 3, rail - 3)
    // The bulb of the room, far down.
    b.d('#fff3bb', middleOf(it.land, 93) - 1, y + 78, 3, 4)
    // It is water: here and there a bright line, and all of it a little green.
    for (let v = 4; v < deep; v += 9) {
      const x = left + ((v * 37) % (right - left - 40)) + (still ? 0 : R(3 * Math.sin(t * 0.6 + v)))
      b.d('#1d3d4a', x, y + v, 22 - (v % 11), 1)
    }
    ctx.restore()
    b.d('#3a6a70', left, y, right - left, 1)
    for (let x = left; x < right; x += 22)
      b.d('#a9cfc4', x + (still ? 0 : R(2 * Math.sin(t + x))), y, 9, 1)
    emit(ctx, middleOf(it.land, 93), y + 70, 30, '#ffcc87', 0.4)
  },
}

function herself(it, b, w, t, x, y) {
  const { ctx } = b
  const h = w.hero
  const copy = hung(it, w)
  const surface = it.y - deep
  const tall = 52
  if (copy) {
    // Row by row, so that it swings from its collar. From time to time it waves with all of itself.
    const wave = w.reduced ? 0 : Math.max(0, Math.sin(t * 0.5)) * 2 + 1
    ctx.save()
    ctx.translate(x, y - 1)
    ctx.scale(1, -1)
    const cell = copy.height / tall
    for (let v = 6; v < 48; v += 2)
      ctx.drawImage(
        copy,
        0,
        v * cell,
        copy.width,
        2 * cell,
        -tall / 2 + R(wave * Math.sin(t * 2.2) * (v / 24)),
        v - 6,
        tall,
        2,
      )
    ctx.restore()
    return
  }
  const image = portraitOf(h)
  if (!image || h.ride || Math.abs(h.y - surface) > 60 || h.y > surface + 4) return
  ctx.save()
  ctx.translate(R(h.x), R(2 * surface - h.y))
  ctx.scale(-h.dir, -1)
  ctx.globalAlpha = 0.8
  ctx.drawImage(image, -tall / 2, -R(tall * 0.904), tall, tall)
  ctx.restore()
}

/** Black water in the floor of row `at`. In it the hooks of the rail that begins over `first` are in use. */
export const blackBasin = ({ from, to, at, first }) => ({
  id: 'black-basin',
  kind: basin,
  free: true,
  x: 0,
  y: 0,
  w: 16,
  h: deep,
  from,
  to,
  at,
  first,
})
