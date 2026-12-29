import { ink } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { fits } from '../../../kit/body.js'
import { done } from '../../../kit/parts/finds/done.js'
import { toward } from '../../../kit/numbers.js'
import { size } from '../../../kit/tiles.js'
import { backAt, house, long, pane, put } from './body.js'
import { begin, away, whiteness } from './way.js'
import * as passing from './passing.js'

// The one without a flag. It comes when everything is called but one thing, lies down beside the Crown and waits
// there until the words are taken down and nobody is on its back. Its picture behind the towers is painted with the
// sky (`farSwimmer`); beside the Crown it lies in front of them as a thing with a floor.
const R = Math.round
const [near, leaving] = [9, 7]
// It comes from far behind, in three sizes one after the other: `[size, from, until, x, y, X, Y]`, parts of the way.
const comes = [
  [0.25, 0, 0.4, 420, -30, 250, 20],
  [0.5, 0.33, 0.72, 240, 30, 90, 54],
  [1, 0.65, 1, 120, 46, 0, 0],
]
const home = ({ land }) => [land.left + 203 * size - long, land.top + 12 * size]
const on = (it, h) => h.x > it.sx - 4 && h.x < it.sx + long + 6 && h.y > it.sy - 120 && h.y < it.sy + 70
const smooth = (k) => k * k * (3 - 2 * k)

function turnTo(it, w, phase) {
  it.phase = phase
  it.since = w.time
}

const does = {
  away() {},
  comes(it, w) {
    const age = w.time - it.since - it.waits
    if (age < 0) return
    if (!it.heard) {
      it.heard = true
      w.call('hush', it.x, it.y, it, 700)
    }
    if (age < near) return
    turnTo(it, w, 'rests')
    w.set(it.land, 'gathered', true, true)
    // Where there is nobody a wave of air goes over the grass.
    w.puff({ x: it.sx + 200, y: it.sy, wide: 150, count: 16, vy: -14, colors: ['#8fc3a0', '#ead9b4'] })
    w.noise('sigh', it.x - 160, it.y)
  },
  rests(it, w, dt) {
    const h = w.hero
    it.blind = toward(it.blind, 1, dt / 1.6)
    if (it.wanted || on(it, h) || w.time - it.since < 6) return
    turnTo(it, w, 'goes')
  },
  goes(it, w) {
    if (it.wanted) return void turnTo(it, w, 'comes')
    if (w.time - it.since > leaving) turnTo(it, w, 'away')
  },
  rides(it, w, dt) {
    if (it.way.step(it, w, dt)) turnTo(it, w, 'rests')
  },
}

const kind = {
  always: true,
  layer: -6,
  start(it) {
    ;[it.sx, it.sy] = home(it)
    it.phase = 'away'
    it.since = it.waits = it.blind = it.show = 0
    it.wanted = it.heard = false
    it.way = null
    it.land.state.swimmer = it
    passing.start(it)
  },
  // Only what is called by what it is not. There is no other word for it.
  obey(it, w, { except, act, turned }) {
    if (!except || act !== 'come') return null
    it.wanted = !turned
    if (turned || it.phase !== 'away') return true
    it.waits = w.on(it.land, 'gathered') ? 1 : 7
    it.heard = false
    it.blind = 0
    turnTo(it, w, 'comes')
    return true
  },
  unsaid(it) {
    it.wanted = false
  },
  hear: passing.hear,
  step(it, w, dt) {
    passing.step(it, w, dt)
    does[it.phase](it, w, dt)
    const h = w.hero
    const inside = h.x > it.sx + house.left + 6 && h.x < it.sx + house.right - 6 && on(it, h)
    it.show = toward(it.show, inside && it.phase === 'rests' ? 1 : 0, dt * 4)
  },
  floor(it, x) {
    if (it.phase !== 'rests') return null
    const u = x - it.sx
    return u < 6 || u >= long + 2 ? null : it.sy + backAt(u)
  },
  paint(it, b, w, t) {
    if (it.phase !== 'rests') return
    const { ctx } = b
    ctx.save()
    // Behind the needle goes what is behind it: its tail is painted with the sky.
    ctx.beginPath()
    ctx.rect(it.sx - 12, it.sy - 130, long + 12, 300)
    ctx.clip()
    put(ctx, 'body', it.sx, it.sy)
    if (it.show < 1) {
      ctx.globalAlpha *= 1 - it.show
      put(ctx, 'front', it.sx, it.sy)
    }
    ctx.restore()
    lookout(b, it, it.sx, it.sy, 1, w, t)
  },
}

// Her window: a blind that goes up, and a lamp on the sill that is turned up once when it has come.
function lookout(b, it, x, y, scale, w, t) {
  const at = (n) => Math.floor(n * scale)
  const [u, v] = [R(x) + at(pane.x), R(y) + at(pane.y)]
  const [wide, tall] = [Math.max(3, at(pane.w)), Math.max(3, at(pane.h))]
  // From far away it is only a light, and it grows.
  const open = scale < 1 ? 1 : it.blind
  const sill = open * tall
  b.d('#ffcc87', u, v + tall - sill, wide, sill)
  b.d('#fff3bb', u, v + tall - sill, wide, Math.min(sill, Math.max(1, at(4))))
  if (scale === 1) {
    for (let n = 0; n < tall - sill; n += 3) b.d(n % 2 ? '#c5b6b1' : '#ead9b4', u, v + n, wide, 2)
    b.d(ink, u, v + tall - sill - 1, wide, 1)
    if (it.phase === 'rides') sitting(b, u + 4, v + tall)
    else {
      b.d(ink, u + 3, v + tall - 8, 6, 8)
      b.d('#fff3bb', u + 4, v + tall - 7, 4, 5)
    }
  }
  const age = w.time - it.since
  const turned =
    it.phase === 'rests' && age > 1.6 && age < 4.6 ? Math.sin(((age - 1.6) / 3) * Math.PI) : 0
  emit(
    b.ctx,
    u + wide / 2,
    v + tall / 2,
    (30 + 46 * turned) * (0.4 + 0.6 * scale),
    '#ffcc87',
    0.5 + 0.35 * turned,
  )
  // Somebody has a fire in there, or something has.
  if (w.reduced) return
  for (let n = 0; n < 4; n++) {
    const age = (t * 0.22 + n / 4) % 1
    const wideness = Math.max(1, at(3 + age * 5))
    b.d(
      age < 0.5 ? '#c5b6b188' : '#c5b6b144',
      x + at(house.right - 36) + age * 26 * scale,
      y + at(-house.high - 38) - age * 34 * scale,
      wideness,
      wideness,
    )
  }
}

/** She herself, seen through the glass from outside. */
function sitting(b, x, y) {
  b.d(ink, x, y - 15, 13, 15)
  b.d('#fff3bb', x + 2, y - 11, 8, 7)
  b.d(ink, x + 3, y - 9, 1, 2)
  b.d(ink, x + 7, y - 9, 1, 2)
  b.d(ink, x + 1, y - 13, 10, 3)
  b.d('#ead9b4', x + 2, y - 3, 8, 3)
}

/** Paints it behind everything the land is built of, as long as it is anywhere at all. */
export function farSwimmer(ctx, scene, b) {
  const { w, t, land } = scene
  const it = land?.state.swimmer
  if (!it || (it.phase === 'away' && !it.pass)) return
  const draw = (scale, x, y, alpha) => {
    if (alpha <= 0) return
    ctx.save()
    ctx.globalAlpha *= Math.min(1, alpha)
    // The farther away, the more of the night is between it and her.
    put(ctx, 'whole', x, y, scale)
    lookout(b, it, x, y, scale, w, t)
    ctx.restore()
  }
  if (it.pass) {
    const [x, y, scale, alpha] = passing.placeOf(it, scene)
    const wave = w.reduced ? 0 : 5 * Math.sin(t * 0.45)
    return draw(scale, R(x), R(y + wave), alpha)
  }
  const [X, Y] = home(it)
  const age = w.time - it.since
  const bob = w.reduced ? 0 : R(2 * Math.sin(t * 0.9))
  if (it.phase === 'rests') return draw(1, X, Y, 1)
  if (it.phase === 'rides') return draw(1, it.sx, it.sy + bob, 1)
  if (it.phase === 'goes') {
    const k = smooth(Math.min(1, age / leaving))
    return draw(1, X - (w.reduced ? 0 : 150 * k), Y + (w.reduced ? 0 : 120 * k), 2 * (1 - k))
  }
  const k = (age - it.waits) / near
  if (k < 0) return
  for (const [scale, from, until, x, y, x1, y1] of comes) {
    if (k < from || k > until) continue
    const part = w.reduced ? 1 : smooth((k - from) / (until - from))
    const fade = Math.min((k - from) / 0.07, until === 1 ? 1 : (until - k) / 0.07)
    // What is small is measured from where it will lie, so that its window comes straight on.
    const middle = (1 - scale) * pane.x
    draw(scale, X + middle + x + (x1 - x) * part, Y + y + (y1 - y) * part + bob, fade)
  }
}

/** The white of the clouds, as thick as it is on her way through them. */
export function swimmersWhite(ctx, { ox, oy, W, H, land }) {
  const it = land?.state.swimmer
  const thick = it?.phase === 'rides' ? whiteness(it.way) : 0
  if (thick <= 0) return
  ctx.save()
  ctx.globalAlpha = thick
  ctx.fillStyle = '#aab6cd'
  ctx.fillRect(ox, oy, W, H)
  ctx.restore()
}

export const swimmer = (options) => ({ kind, obeys: 'swimmer', w: long, h: 120, free: true, ...options })

// ---- the chair by the window
const chairKind = {
  // At the very edge of the Crown the empty spot beside the chair looks
  // out to sea. Answer the passing window with a light of the same size.
  acceptsTool: (it,w) => it.whale.phase === 'away' &&
    (w.on(it.land,'gathered') || (it.whale.pass && !it.whale.pass.fright)),
  touchedBy: {
    lens(it,w) {
      const {whale} = it
      whale.kind.obey(whale,w,{except:true,act:'come',turned:false})
      whale.wanted=false
      w.noise('lens-click',it.x,it.y)
    },
  },
  layer: 1,
  reach: 12,
  start(it) {
    it.whale = it.land.things.find((one) => one.id === it.land.id + '/swimmer')
  },
  prompt: (it) => (it.whale.phase === 'rests' ? 'Sit' : null),
  use(it, w, h) {
    const { whale } = it
    whale.way = begin()
    turnTo(whale, w, 'rides')
    done(w, it, { x: it.x, y: it.y - 40 })
    h.vx = h.vy = 0
    h.ground = null
    h.ride = {
      land: it.land,
      stance: 'sit',
      safe: true,
      hidden: true,
      prompt: () => 'Get off',
      step(hero, input) {
        if (whale.phase !== 'rides') return void setDown(hero, whale)
        hero.x = whale.sx + pane.x + 10
        hero.y = whale.sy - 6
        hero.vx = hero.vy = 0
        if (input.jump && whiteness(whale.way) < 0.2 && fits(w, hero, R(hero.x), R(hero.y)))
          leap(hero, whale)
      },
    }
    return 'operate'
  },
}
// It is home again: she stands up beside the chair.
function setDown(h, whale) {
  h.ride = null
  h.x = whale.sx + pane.x + 10
  h.y = whale.sy + backAt(pane.x + 10)
  h.vx = h.vy = 0
}
function leap(h, whale) {
  h.ride = null
  h.vy = -190
  h.aloft = true
  away(whale.way)
}
/** Sitting there takes her once round the harbour. `sets` is on from the first time. */
export const windowChair = (options) => ({ kind: chairKind, w: 16, h: 30, free: true, ...options })
