import { cool } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { ink, plum, rose, red, peach, cream } from '../../../art/brush.js'
import { gapOf } from '../../../scene/title.js'
import { opening } from '../../../scene/camera.js'
import { spawnX } from '../../../trails/atlas.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { done } from '../../kit/parts/finds/done.js'
import { seen } from '../../kit/paint/flood.js'
import { still } from '../../kit/paint/decor.js'
import { write } from '../../kit/text/write.js'
import { prints } from '../texts.js'
import { at, between, clear, eased, foggy, near, sits, stands } from './watch.js'

// Four things round the shore fire and the bridge that nobody is told about.
const R = Math.round

// ---- 1, the moon goes through the zero

const passes = 9
/** The empty middle of the zero as it stands on the screen just now, in the coordinates of the world. */
function hollow(b, h) {
  const { left, top, right, bottom } = seen(b)
  const [W, H] = [right - left, bottom - top]
  const gap = gapOf({ W, H, phone: W < 460 })
  const offset = R((opening(W) - left) * 1.55 + (spawnX - h.x) * 1.44)
  return {
    x: left + offset + gap.x - gap.w * 4,
    y: top + Math.max(0, -top - 120) + gap.y - gap.h * 2,
    w: gap.w * 3,
    h: gap.h * 5,
  }
}
const midnight = (w) => between(w, 23.75, 0.75) && clear(w)
const moonzero = {
  start(it) {
    Object.assign(it, { still: 0, since: null, lit: 0 })
  },
  step(it, w, dt) {
    const h = w.hero
    const here = near(h, it.x, it.y, 34) && stands(h) && midnight(w)
    it.still = here ? it.still + dt : 0
    if (it.still > 1.6 && it.since === null) {
      it.since = w.time
      w.noise('chime', it.x, it.y - 120, { soft: true })
    }
    if (it.since === null) return
    if (w.time - it.since > passes * 0.55) done(w, it, { y: it.y - 40 })
    // Its light stays in the zero until the morning.
    it.lit = eased(it.lit, w.time - it.since < passes || between(w, 20, 6), dt, 2)
    if (!it.lit) it.since = null
  },
  paint(it, b, w) {
    const { d, disk, ctx } = b
    const place = hollow(b, w.hero)
    const [mx, my] = [place.x + place.w / 2, place.y + place.h / 2]
    // Moths know it already: they draw the way it will take.
    if (it.since === null && between(w, 21, 0.75) && clear(w))
      for (let n = 0; n < 7; n++) {
        const a = (w.reduced ? 0 : w.time * 0.5) + (n * Math.PI * 2) / 7
        const flap = !w.reduced && R(w.time * 9 + n) % 2
        const [u, v] = [R(mx + place.w * 1.5 * Math.cos(a)), R(my + place.h * 0.8 * Math.sin(a))]
        d(cream, u, v, flap ? 1 : 3, 1)
        d(peach, u + 1, v - 1)
      }
    if (it.since === null) return
    const u = w.reduced ? 0.5 : (w.time - it.since) / passes
    ctx.save()
    ctx.beginPath()
    ctx.rect(R(place.x), R(place.y), R(place.w), R(place.h))
    ctx.clip()
    ctx.globalAlpha = it.lit
    d('#2a3568', place.x, place.y, place.w, place.h)
    ctx.globalAlpha = 1
    if (u >= 1) {
      ctx.globalAlpha = 0.5 * it.lit
      d('#a9d0e4', place.x, place.y, place.w, place.h)
      ctx.globalAlpha = 1
    } else {
      const y = R(place.y + place.h + 14 - u * (place.h + 28))
      disk('#dfe7d2', mx, y, 12)
      disk('#fff3d0', mx - 1, y - 1, 10)
      disk('#d9d3b8', mx - 4, y + 3, 2)
      disk('#d9d3b8', mx + 3, y - 4, 1)
    }
    ctx.restore()
    emit(ctx, mx, my, 74, cool, 0.7 * it.lit)
  },
}

// ---- 2, what the shore looked like when somebody was about to begin

const crowd = still(120, 34, (b) => {
  const tones = ['#4b675c', '#38524c', '#5d7a68']
  for (let row = 0; row < 2; row++)
    for (let n = 0; n < 11; n++) {
      const x = 8 + n * 10 + row * 5
      const y = 14 + row * 9 + ((n * 7 + row) % 3)
      b.disk('#1b2a2c', x, y, 4)
      b.disk(tones[(n + row) % 3], x, y, 3)
      b.d('#1b2a2c', x - 4, y + 4, 9, 34 - y)
      b.d(tones[(n + row * 2 + 1) % 3], x - 3, y + 5, 7, 34 - y)
      b.d('#d2dcae', x + 1, y - 1)
    }
})
const banner = {
  layer: 1,
  hum: () => 'crowd',
  start: (it) => (it.looked = 0),
  step(it, w, dt) {
    it.looked = w.hero.old && near(w.hero, it.x, it.y, 70) ? it.looked + dt : 0
    if (it.looked > 0.7) done(w, it)
  },
  paint(it, b, w, t) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    crowd(b.ctx, x + 6, y)
    for (const u of [-46, 52]) {
      d('#1b2a2c', x + u - 1, y - 58, 4, 58)
      d('#8da685', x + u, y - 57, 1, 57)
    }
    for (let u = -44; u < 52; u++) {
      const v = y - 54 + R(5 * Math.sin(((u + 44) / 96) * Math.PI) + 1.4 * Math.sin(u * 0.14 + t * 2))
      d('#1b2a2c', x + u, v - 1, 1, 14)
      d(u % 16 < 0 ? '#8da685' : '#d2dcae', x + u, v, 1, 12)
    }
    write(b, prints.banner, x + 4, y - 46, { align: 'center', color: '#1b2a2c' })
  },
}

// ---- 5, two who hold hands so that neither drifts away

const boat = still(62, 18, (b) => {
  const { d } = b
  d(ink, 1, 3, 60, 3)
  for (let v = 0; v < 10; v++) d(ink, 3 + (v >> 1), 6 + v, 56 - v, 1)
  d(rose, 2, 4, 58, 1)
  for (let v = 0; v < 8; v++) d(v % 3 === 2 ? '#603449' : '#98544e', 5 + (v >> 1), 6 + v, 52 - v, 1)
  d('#d48a59', 5, 6, 48, 1)
  d(ink, 0, 1, 4, 5)
  d(ink, 58, 1, 4, 5)
  d(peach, 1, 2, 2, 2)
  d(peach, 59, 2, 2, 2)
})
const asleep = pose([
  '...KKKK...........',
  '..KLLLLKKKKKKKK...',
  '.KLwwLLLLLLLLLLKK.',
  'KBwKKwLLwwwwLLLLLK',
  'KwwwwwLwwwwwwwLLBK',
  '.KwwKKKwwwwwLLLKK.',
])
const otters = {
  start: (it) => Object.assign(it, { shown: 0, up: 0 }),
  step(it, w, dt) {
    const h = w.hero
    it.shown = eased(it.shown, foggy(w), dt, 3)
    const sat = foggy(w) && sits(h) && near(h, it.x - 10, 239, 80, 30)
    it.up = eased(it.up, sat, dt, 2.5)
    if (it.up === 1) done(w, it, { y: it.y - 8 })
  },
  paint(it, b, w, t) {
    if (!it.shown) return
    const { ctx, d } = b
    const y = R(it.y + (w.reduced ? 0 : Math.sin(t * 0.9)))
    const x = R(it.x + (w.reduced ? 0 : 2 * Math.sin(t * 0.23)))
    ctx.globalAlpha = it.shown
    // They lie low in it until it has been quiet for long enough.
    const lie = R(5 * (1 - it.up))
    if (it.up > 0.05) {
      const breath = w.reduced ? 0 : R(0.5 + 0.5 * Math.sin(t * 1.6))
      asleep(b, x - 10, y - 9 + lie, 1)
      asleep(b, x + 10, y - 9 + lie - breath, -1)
      d('#c98a5e', x - 3, y - 12 + lie, 6, 2)
      d(ink, x, y - 12 + lie, 1, 2)
    }
    boat(ctx, x, y)
    d('#5fb7c6', x - 34, y - 1, 22, 1)
    d('#5fb7c6', x + 10, y, 26, 1)
    ctx.globalAlpha = 1
  },
}

// ---- 6, two bare trunks behind the bridge

const top = 60
const trunk = (d, x, foot, bend, toe) => {
  const knee = foot - 78
  for (let y = top; y < foot; y++) {
    const u = y < knee ? (y - top) / (knee - top) : (foot - y) / (foot - knee)
    const at = R(x + bend * u)
    const joint = Math.abs(y - knee) < 5 ? 1 : 0
    d(ink, at - 4 - joint, y, 9 + 2 * joint)
    d(plum, at - 3 - joint, y, 7 + 2 * joint)
    d('#6a6884', at - 3 - joint, y, 2)
    if (y % 13 < 2) d(ink, at - 1, y, 4)
  }
  // The feet of a wading bird, under the water most of the time.
  for (const side of [-1, 0, 1]) d(ink, x + side * 7 - 3 + toe, foot - 1, 7, 2)
}
const knees = {
  layer: -4,
  start: (it) => Object.assign(it, { shown: 0, sat: 0, bends: 0, nodded: false }),
  step(it, w, dt) {
    const h = w.hero
    it.shown = eased(it.shown, foggy(w), dt, 4)
    if (!foggy(w)) return void Object.assign(it, { sat: 0, bends: 0, nodded: false })
    const sat = sits(h) && near(h, it.x, 239, 130, 30)
    const known = w.kept(it)
    it.sat = sat ? it.sat + dt : 0
    // Known, she is greeted as soon as she is there.
    if (!it.nodded && (it.sat > 2 || (known && it.shown === 1 && near(h, it.x, 239, 90)))) {
      it.nodded = true
      it.at = w.time
      w.noise('creak', it.x, 130, { soft: true })
    }
    it.bends = it.nodded ? Math.min(1, (w.time - it.at) / 5) : 0
    if (it.bends > 0.5) done(w, it, { y: 190 })
  },
  paint(it, b, w) {
    if (!it.shown) return
    const { d, ctx, disk } = b
    ctx.globalAlpha = 0.62 * it.shown
    const u = it.bends
    const bow = w.reduced ? Number(u > 0 && u < 1) * 0.7 : Math.sin(u * Math.PI)
    trunk(d, it.x - 16, 266, R(16 * bow), 0)
    trunk(d, it.x + 18, 264, 0, 0)
    // The head comes down out of the fog to have a look at her.
    if (bow > 0.05) {
      const y = R(top - 40 + 74 * bow)
      const x = it.x + 2
      for (let v = top - 40; v < y; v += 1) d(plum, x + 4 + R(3 * Math.sin(v * 0.1)), v, 5)
      disk(ink, x, y, 11, 9)
      disk(plum, x, y, 10, 8)
      disk('#6a6884', x - 2, y - 2, 7, 4)
      for (let i = 0; i < 26; i++)
        d('#b98a62', x - 10 - i, y + 1 + (i >> 2), 1, Math.max(1, 5 - (i >> 3)))
      const shut = bow > 0.94 ? 1 : 3
      d(ink, x - 6, y - 3, 4, 4)
      d(peach, x - 5, y - 2, 2, shut === 1 ? 1 : 2)
      d(red, x + 5, y + 7, 7, 3)
    }
    ctx.globalAlpha = 1
  },
}

export const shoreFinds = [
  { kind: moonzero, id: 'moonzero', x: 100, y: at(100), w: 60, h: 40, reach: 40 },
  { kind: banner, id: 'banner', era: 'then', x: 78, y: at(78), w: 110, h: 60 },
  { kind: otters, id: 'otters', x: 312, y: 280, w: 62, h: 18 },
  { kind: knees, id: 'knees', x: 330, y: 262, w: 60, h: 200 },
]
