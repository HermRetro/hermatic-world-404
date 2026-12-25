import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { ink } from '../../art/brush.js'
import { emit } from '../../lighting/lights.js'
import { floorAt } from '../../trails/atlas.js'
import { halo } from '../kit/behind/marks.js'
import { sign } from '../kit/parts/notes/sign.js'
import { viewOf } from '../kit/parts/squares/faces.js'
import { signs } from './texts.js'

// Small things that are not quite as they should be, one to a screen where no hole is. And what the lands under
// the road let out of themselves: smoke, light, silk.
const R = Math.round
const S = Math.sin
const at = (x) => ({ x, y: R(floorAt(x)) })
const scene = (id, x, w, own) => ({ kind: { layer: -2, ...own }, id, ...at(x), w, h: 90 })
const within = (hour, from, to) => (from < to ? hour >= from && hour < to : hour >= from || hour < to)
const toward = (n, goal, step) => n + Math.max(-step, Math.min(step, goal - n))

// The lowest place of the road. Squares that nobody misses yet have rolled here and sleep on a heap: one fewer for
// every eight that are home.
const faces = ['grass', 'brick', 'night', 'wheat', 'snow', 'dusk', 'ground', 'window']
const places = [
  [-25, 0],
  [-8, 0],
  [9, 0],
  [26, 0],
  [-17, 1],
  [1, 1],
  [18, 1],
  [-7, 2],
]
/** How many of them still lie there. */
export const asleep = (w) =>
  Math.max(
    0,
    places.length - Math.floor([...w.found].filter((name) => name.startsWith('home:')).length / 8),
  )

const heap = scene('heap', 4850, 70, {
  start: (it) => (it.breath = 0),
  step(it, w, dt) {
    const sits = w.quiet >= 1 && Math.abs(w.hero.x - it.x) < 260
    it.breath = toward(it.breath, sits ? 1 : 0, dt * 2)
  },
  paint(it, { ctx }, w, t) {
    const lies = Math.min(...[-30, 0, 30].map((u) => R(floorAt(it.x + u)))) + 3
    for (let n = 0; n < asleep(w); n++) {
      const [u, row] = places[n]
      // The upper ones go up with those below them.
      const lift = it.breath < 0.5 ? 0 : w.reduced ? row : R((0.5 + 0.5 * S(t * 1.5 - row * 0.4)) * row)
      ctx.drawImage(viewOf(faces[n], null, (n * 3) % 4, 0), it.x + u - 13, lies - 21 - row * 16 - lift)
    }
  },
})

// Once every evening the shadows of a market go along the ruined wall. There has been none for a long time.
const market = scene('market', 3421, 118, {
  start: (it) => (it.gone = 0),
  step(it, w, dt) {
    const open = within(w.hour(), 18.4, 19.4)
    if (!open) it.gone = 0
    else if (Math.abs(w.hero.x - it.x) < 340) it.gone += dt
  },
  atop(it, { d, ctx }, w) {
    if (!it.gone || it.gone > 26) return
    // Along the ledge over the arch.
    const y = it.y - 66
    ctx.save()
    ctx.beginPath()
    ctx.rect(3363, y - 44, 112, 44)
    ctx.clip()
    ctx.globalAlpha = 0.42 * Math.min(1, it.gone / 2, (26 - it.gone) / 2)
    const gone = w.reduced ? 8 : it.gone
    for (let n = 0; n < 9; n++) {
      const way = n % 3 ? 1 : -1
      const x = R(it.x + way * (gone * (6 + (n % 4)) - 90 - n * 5))
      const tall = 17 + ((n * 7) % 9)
      const step = Math.floor(gone * 3 + n) % 2
      d(ink, x - 3, y - tall, 6, tall - 4)
      d(ink, x - 2, y - tall - 5, 4, 5)
      d(ink, x - 3 + step, y - 4, 2, 4)
      d(ink, x + 1 - step, y - 4, 2, 4)
      // A basket on a head, a hat, a goose under an arm.
      if (n % 4 === 0) d(ink, x - 6, y - tall - 9, 12, 4)
      if (n % 4 === 1) d(ink, x - 5, y - tall - 5, 10, 1)
      if (n % 4 === 2) {
        d(ink, x + 3, y - tall + 6, 7, 4)
        d(ink, x + 8, y - tall + 1, 2, 6)
      }
    }
    ctx.restore()
  },
})

// Behind the bars there has been no line for years. The 22:40 stops there all the same, for as long as it takes to
// read one page.
const barred = scene('late-train', 2585, 60, {
  start: (it) => (it.here = 0),
  step(it, w, dt) {
    it.here = toward(it.here, within(w.hour(), 22.6, 23.1) ? 1 : 0, dt / 2)
  },
  atop(it, { d, ctx }) {
    if (!it.here) return
    const y = it.y - 9
    ctx.save()
    ctx.beginPath()
    ctx.rect(it.x - 25, y - 46, 50, 46)
    ctx.clip()
    ctx.globalAlpha = it.here
    const slide = R((1 - it.here) * 40)
    for (let n = -1; n < 2; n++) {
      const x = it.x + n * 24 + slide
      d('#4a3657', x - 13, y - 26, 26, 20)
      d(ink, x - 7, y - 23, 13, 11)
      d('#ffcc87', x - 6, y - 22, 11, 9)
      d('#fff3bb', x - 6, y - 22, 11, 2)
      if (n === 0) {
        d('#5b3142', x - 2, y - 18, 4, 5)
        d('#e7dcc0', x + 2, y - 16, 3, 3)
      }
    }
    // The bars stand before it.
    for (let u = -21; u < 25; u += 7) d(ink, it.x + u, y - 46, 2, 46)
    ctx.restore()
    emit(ctx, it.x, y - 18, 34, gold, 0.5 * it.here)
  },
})

// Somebody down there cooks. The smoke comes up through a crack, before every meal.
const smoke = scene('smoke', 3480, 16, {
  paint(it, { d, disk }, w, t) {
    const { x, y } = it
    d(ink, x - 5, y - 1, 11, 2)
    d('#30223f', x - 2, y, 6, 2)
    if (![7, 12, 18].some((from) => within(w.hour(), from, from + 1.6))) return
    for (let n = 0; n < 7; n++) {
      const age = w.reduced ? (n + 0.5) / 7 : (t * 0.14 + n / 7) % 1
      const side = 4 * S(age * 7 + n) * age
      disk(age < 0.4 ? '#a9a3c4bb' : '#a9a3c466', R(x + side), R(y - 3 - age * 46), 1 + R(age * 4))
    }
  },
})

// At night there is light in the tops of the molehills.
const hills = [-1210, -1040, -668, -352]
const molehills = scene('molehills', -780, 900, {
  paint(it, { d, ctx }, w) {
    const lit = within(w.hour(), 19, 5)
    for (const x of hills) {
      const y = R(floorAt(x)) + 1
      for (let n = 0; n < 8; n++) {
        d(ink, x - 9 + n, y - n - 1, 18 - 2 * n)
        d(n > 5 ? '#6d4a52' : '#4a3348', x - 8 + n, y - n, 16 - 2 * n)
      }
      d(ink, x - 2, y - 9, 4, 3)
      if (!lit) continue
      d('#ffcc87', x - 1, y - 8, 2, 2)
      halo(ctx, x, y - 8, 8, '#ffcc87')
      emit(ctx, x, y - 9, 22, gold, 0.4)
    }
  },
})

// Scraps of orange silk from the workshop on the tower come along the road when there is any wind.
const silk = scene('silk', 2300, 500, {
  paint(it, { d }, w, t) {
    if (w.dark > 0.9) return
    const wind = w.reduced ? 0 : t * 17
    for (let n = 0; n < 3; n++) {
      const x = R(it.x - 230 + ((wind + n * 171) % 460))
      const hop = w.reduced ? 0 : Math.abs(S(wind * 0.05 + n * 2)) * 15
      const y = R(floorAt(x) - 2 - hop)
      const fold = R(S(wind * 0.14 + n))
      d(ink, x - 4, y - 3, 9, 4)
      d('#e17c50', x - 3, y - 2 + fold, 4, 2)
      d('#efa855', x + 1, y - 2 - fold, 3, 2)
    }
  },
})

// The road goes on into the fog, and somebody goes before with a lamp.
const beyond = scene('beyond', -2640, 40, {
  paint(it, { d, ctx }, w, t) {
    if (w.dark < 0.4) return
    const swing = w.reduced ? 0 : R(4 * S(t * 1.1))
    const x = it.x - 34 + swing
    const y = it.y - 30 + (Math.abs(swing) > 2 ? -1 : 0)
    halo(ctx, x, y, 15, '#ffc46f')
    d('#ffc46f', x - 1, y - 2, 3, 4)
    d('#fff3bb', x, y - 1, 1, 2)
    emit(ctx, x, y, 42, gold, 0.7)
  },
})

const fair = sign({
  id: 'fair',
  text: signs.fair,
  look: 'board',
  points: -1,
  ...at(-2615),
})

export const oddities = [heap, market, barred, smoke, molehills, silk, beyond, fair]
