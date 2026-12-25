// The Cloak and the lantern. On a post behind the fold they hang on a hook at the height of her shoulder. In
// them she is the figure that walked behind every other land. They stay in the dark: whoever goes out over
// the fold hangs them up in passing.
//
// `land.state.cloak` is the thing itself, for whoever wants to know:
//   on      she wears it
//   held    for how many seconds she has been lifting the lantern, 0 while she does not
//   way     where she holds it: -1 left, 1 right, 0 straight up
//   steady  the flame stands tall. It does when she puts the cloak on; `round.js` says when it no longer does
import { ease } from '@hermretro/hermatic-engine/core/math'
import { emit } from '../../../lighting/lights.js'
import { patience } from '../../kit/walk.js'
import { hands } from '../../kit/stance.js'
import { cloak as cloth, deep, drop, hooks, lantern, post } from '../look/post.js'
import { across, fold } from '../look/places.js'

/** So far the lantern shines, hanging and lifted. */
const shines = { low: 100, high: 160 }
const dressing = 0.8
const nowhere = { on: false, held: 0, way: 0 }

// Over the planks before the evening she sits down as everywhere, with the lantern beside her.
const inTheDark = (h) => h.x >= across(30)

function takeOff(it, w, h) {
  if (h) h.wears = h.holds = undefined
  Object.assign(it, nowhere, { lifting: false, hungAt: w.time, raised: 0 })
}

function hangUp(it, w, h) {
  takeOff(it, w, h)
  it.steady = true
  w.noise('cloth', h.x, h.y - 20)
  w.noise('settle', it.x, it.y - 30)
}

// Both hands are free for whatever needs them: then the lantern hangs at her belt.
const full = (w, h) =>
  !!(w.carried || h.looking || w.paper || h.hold || w.gear.tools.stick.lit) ||
  w.gear.tools.umbrella.open > 0.5
const busy = (w, h) => !!h.sit || full(w, h)

// Lifted it stands on her hand, over her head, a little to where she looks.
const lifts = 27
/** From the ring of the lantern to its foot. */
const high = 19
function place(it, w, h) {
  return { x: h.x + h.dir * (busy(w, h) ? 9 : 13), y: h.y - 21 - lifts * ease(it.raised) }
}

const kind = {
  always: true,
  layer: -1,
  reach: 14,
  // Beside the board on the post, not over its words.
  sign: { x: 26, y: 12 },
  start(it, w) {
    Object.assign(it, nowhere, { steady: true, lifting: false, raised: 0, hungAt: -9, donned: -9 })
    it.land.state.cloak = it
    if (w.hero?.wears === 'cloak') takeOff(it, w, w.hero)
  },
  prompt: (it) => (it.on ? 'Hang up' : 'Put on'),
  use(it, w, h) {
    if (it.on) {
      hangUp(it, w, h)
      return 'operate'
    }
    Object.assign(it, { on: true, steady: true, donned: w.time })
    w.noise('cloth', it.x, it.y - 30)
    w.noise('flare', it.x, it.y - 30, { volume: 0.4 })
    return 'operate'
  },
  step(it, w, dt) {
    const h = w.hero
    if (!it.on || !h) return
    const { left, right, top, bottom } = it.land
    if (h.ride || h.x < left || h.x > right || h.y < top || h.y > bottom) return takeOff(it, w, h)
    if (h.x >= fold - 6) return hangUp(it, w, h)
    h.wears = 'cloak'
    h.holds = busy(w, h) ? undefined : it.lifting ? 'umbrella' : 'stick'
    // A tap of Down lifts the lantern and lets go of no line.
    if (h.downFor > 0 && inTheDark(h)) h.downFor = Math.max(h.downFor, patience)
    if (!it.lifting) it.held = it.way = 0
    const goal = it.lifting ? 1 : 0
    it.raised = w.reduced ? goal : it.raised + Math.max(-dt * 4, Math.min(dt * 4, goal - it.raised))
  },
  // Down does not sit her down here: it lifts the lantern, and left and right hold it out to a side. On the
  // way Down still chooses the lower line, so only somebody who stands lifts it.
  push(it, w, h, input, dt) {
    if (!it.on) return
    const down = input.down || input.drop
    const way = Number(!!input.right) - Number(!!input.left)
    const stands = !!h.ground && !h.sliding && !full(w, h) && inTheDark(h)
    if (!down || !stands) return void (it.lifting = false)
    if (!it.lifting) {
      if (way || Math.abs(h.vx) > 1 || h.downFor < patience) return
      it.lifting = true
      it.held = 0
      w.noise('creak', h.x, h.y - 34, { volume: 0.25, pitch: 1.6 })
    }
    h.low = false
    h.sit = 0
    h.vx = 0
    it.way = way
    if (way) h.dir = way
    it.held += dt
  },
  light(it, w) {
    if (it.on) return null
    return { x: it.x + hooks.lantern[0], y: it.y + hooks.lantern[1] + drop, radius: shines.low }
  },
  paint(it, b, w, t) {
    post(b.ctx, it.x, it.y + deep)
    if (it.on) return
    // Just hung up, both swing a little.
    const since = w.time - it.hungAt
    const swing = w.reduced || since > 1.6 ? 0 : Math.round(3 * Math.sin(since * 9) * (1 - since / 1.6))
    cloth(b.ctx, it.x + hooks.cloak[0] + swing, it.y + hooks.cloak[1] + 27)
    const [x, y] = [it.x + hooks.lantern[0], it.y + hooks.lantern[1]]
    lantern(b, x - swing, y, 1, flicker(w, t))
    glow(b, x, y + drop, shines.low, 0.9)
  },
}

// What she carries is a thing of its own that goes with her: far from the post nobody would paint it there.
const held = {
  always: true,
  layer: -1,
  step(it, w) {
    const { on } = it.land.state.cloak
    it.x = on ? Math.round(w.hero.x) : it.homeX
    it.y = on ? Math.round(w.hero.y) : it.homeY
  },
  light({ land }, w) {
    const it = land.state.cloak
    return it.on ? { ...place(it, w, w.hero), radius: reach(it) } : null
  },
  paint({ land }, b, w) {
    const it = land.state.cloak
    if (!it.on) return
    // Its light lies on the paper behind her, the lantern itself is in her hand.
    const { x, y } = place(it, w, w.hero)
    glow(b, x, y + drop, reach(it), 0.9 + 0.4 * ease(it.raised))
  },
  near({ land }, b, w, t) {
    const it = land.state.cloak
    const h = w.hero
    if (!it.on || w.time - it.donned < dressing / 4) return
    const { x, y } = place(it, w, h)
    const { front } = hands(h)
    const u = ease(it.raised)
    // It hangs from her hand, and lifted it stands on it.
    const [a, c] = busy(w, h) ? [x, y] : [front.x, front.y - high * u]
    lantern(b, a, c - 1, it.steady ? 1 : 0.5, flicker(w, t))
  },
}
const reach = (it) => shines.low + (shines.high - shines.low) * ease(it.raised)
const flicker = (w, t) => (w.reduced ? 0 : Math.sin(t * 5) > 0.3 ? 1 : 0)
const glow = (b, x, y, radius, power) => emit(b.ctx, x, y, radius, '#ffcc87', power)

export const cloak = (more) => ({ kind, w: 20, h: 46, free: true, ...more })
/** Goes beside the cloak in the list of things, after it. */
export const inHand = (more) => ({ kind: held, w: 16, h: 16, free: true, ...more })
