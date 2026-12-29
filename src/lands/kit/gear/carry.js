import { fits, crouch, stature } from '../body.js'
import { sense } from '../sense.js'
import { footOf, shove } from '../boxes.js'
import { hands } from '../stance.js'
import { entrust, hand, release, replant, slideOff, steady, uproot } from '../parts/loads/holders.js'
import { split } from '../parts/loads/pile.js'
import { prompts } from '../../words.js'

// Tilted by a pixel or two a thing is cut into upright strips, each a pixel lower than the one before.
function slice(ctx, it, n, parts, tilt) {
  const wide = 40 / parts
  const [from, to] = [n ? n * wide - 20 : -200, n < parts - 1 ? (n + 1) * wide - 20 : 200]
  const [left, right] = [Math.round((from * it.w) / 40), Math.round((to * it.w) / 40)]
  ctx.beginPath()
  ctx.rect(Math.round(it.x) + left, it.y - 400, right - left, 800)
  ctx.clip()
  ctx.translate(0, tilt > 0 ? n - (parts >> 1) : (parts >> 1) - n)
}

// One thing at a time, on her headphones. E lifts it, E sets it down before her,
// E while running throws it, Up with E throws it high, Down with E lays it at her feet.
const running = 70
const deepest = 52

/** @param {any} w */
export function carry(w) {
  let keys = {}
  // Where the load was lifted, for when the tape is wound back.
  let from = null

  const crownOf = (h, it) => {
    const tall = (h.low ? crouch : stature) - 2
    return Math.round(h.y) - (sense(h) > 0 ? tall : -tall - it.h)
  }

  // On her hair where there is room, and pressed into it where there is not.
  function follow(h) {
    const it = w.carried
    const crown = crownOf(h, it)
    const x = Math.round(h.x)
    const s = sense(h)
    const over = (up) => (s > 0 ? crown - it.h - up - 1 : crown + up)
    let up = 0
    while (up < 3 && !w.plane.filled(x, over(up), over(up) + 1)) up++
    it.x = x
    it.y = crown - s * up
  }

  function letGo(h) {
    const it = w.carried
    w.carried = null
    h.carry = false
    it.loose = 0
    return it
  }

  // Slides from her head out to one side and down onto whatever is there.
  function spotAt(h, it, way) {
    const { w: wide, h: tall, turned, era } = it
    const spot = { w: wide, h: tall, x: Math.round(h.x), y: crownOf(h, it), under: null, turned, era }
    const goal = 9 + it.w / 2
    if (way) shove(w, spot, way * goal, 0)
    const far = Math.abs(spot.x - Math.round(h.x))
    const s = sense(spot)
    // What falls the other way than she does is only let go.
    if (s !== sense(h)) return { x: spot.x, y: spot.y, full: far === goal, held: true }
    const { hitY } = shove(w, spot, 0, h.y - footOf(spot) + s * deepest)
    const lowest = Math[s > 0 ? 'min' : 'max'](footOf(spot), Math.round(h.y))
    const wet = w.levelAt(spot.x, lowest - s, s) !== null
    return { x: spot.x, y: wet ? crownOf(h, it) : spot.y, full: far === goal, held: hitY || wet }
  }

  function setDown(h, way) {
    // Of a pile only the uppermost.
    const it = split(w.carried)
    const places = way ? [spotAt(h, it, way), spotAt(h, it, -way)] : []
    const spot =
      places.find((one) => one.full && one.held) ?? places.find((one) => one.held) ?? spotAt(h, it, 0)
    if (it === w.carried) letGo(h)
    it.loose = 0
    hand(w, it, spot.x, spot.y)
    if (!w.reduced) slideOff(it, h.dir)
    w.event = 'drop'
  }

  function toss(h, high) {
    const it = letGo(h)
    hand(w, it, it.x, Math.round(it.y))
    const weight = it.weight ?? 1
    const heavy = Math.max(1, weight * 0.8)
    // The heavier it is, the less it takes along of her run.
    const run = h.vx * Math.max(0.5, 1 - 0.12 * weight)
    it.vx = high ? run * 0.6 : run + (h.dir * 150) / heavy
    const s = sense(h)
    it.vy = s * ((high ? -470 : -215) / Math.sqrt(heavy) + Math.min(0, h.vy * s) * 0.4)
    w.event = 'throw'
  }

  function putBack(it) {
    const { x, y, holder, turned, rooted } = from
    if (rooted) replant(it)
    if (!!it.turned !== turned) w.turn(it, turned)
    if (holder && !holder.has) entrust(w, it, holder)
    else hand(w, it, x, y)
  }

  return {
    name: 'carry',
    w,

    // A gust carries only very light things directly off the headphones.
    fan(h) {
      if(!w.carried || w.carried.weight>0.25) return false
      const it=letGo(h)
      hand(w,it,it.x,it.y)
      it.vx=h.dir*98
      it.vy=-50*sense(it)
      w.event='throw'
      return true
    },

    /** Puts a thing on her head, whether it stood somewhere or came flying. */
    lift(it) {
      if (w.carried) return 'locked'
      const h = w.hero
      const at = { x: it.x, y: it.y }
      const boxes = w.boxes
      w.carried = it
      w.boxes = boxes.filter((box) => box.thing !== it)
      if (!fits(w, h, Math.round(h.x), Math.round(h.y))) {
        // No room above her: it only knocks against the roof.
        w.carried = null
        w.boxes = boxes
        it.slipY = -3
        w.call('knock', it.x, it.y - it.h, it, 140)
        return 'locked'
      }
      if (h.ground === it) h.ground = null
      w.gear.tools.stick.plant(h)
      from = { ...at, turned: !!it.turned, rooted: !it.roots, holder: release(w, it) }
      h.carry = true
      it.fetched = at
      w.lifted.add(it)
      follow(h)
      steady(it)
      it.slipX = it.slipY = 0
      w.event = 'lift'
      return 'lift'
    },

    /** Sets it down where she is, before she goes where it cannot come along. */
    lay(h) {
      if (w.carried) setDown(h, 0)
    },

    press(h, input) {
      keys = input
      h.carry = !!w.carried
      if (!w.carried) return false
      if (!w.here(w.carried)) uproot(w.carried)
      follow(h)
      // Where only she fits, it falls off behind her.
      const x = Math.round(h.x)
      const y = Math.round(h.y)
      if (!h.ride && !fits(w, h, x, y) && fits(w, h, x, y, h.low ? crouch : stature)) {
        const it = letGo(h)
        hand(w, it, x - h.dir * 6, sense(h) > 0 ? y : y + it.h)
        w.event = 'drop'
      }
      return false
    },

    use(h) {
      if (!w.carried || h.ride) return false
      const high = keys.up || keys.upTap
      if (keys.down || keys.drop) setDown(h, 0)
      else if (high) toss(h, true)
      else if (!h.swimming && (Math.abs(h.vx) > running || !h.ground)) toss(h, false)
      else setDown(h, h.dir)
      return true
    },

    full: () => !!w.carried,

    prompt(h) {
      if (!w.carried || h.ride) return null
      if (h.downFor > 0) return prompts.setDown
      return !h.swimming && (Math.abs(h.vx) > running || !h.ground) ? prompts.throw : prompts.setDown
    },

    // A heavy thing takes her to the bottom, a floating one will not let her dive.
    forces(h, input, dt) {
      const it = w.carried
      if (!it || !h.swimming) return
      const s = sense(it)
      const diving = h.vy * s
      if (it.kind.floats) h.vy -= s * 900 * Math.min(1, it.weight) * dt * (diving > 0 ? 1 : 0)
      else if (it.weight > 1) h.vy = s * Math.min(150, diving + 1250 * dt)
    },

    after(h) {
      if (w.carried) follow(h)
    },

    // Wherever the picture of her has it: hopping up before her, or on her hair.
    paint(b, t) {
      const it = w.carried
      if (!it) return
      const { load, tilt } = hands(w.hero)
      const down = sense(w.hero) > 0 ? 0 : it.h
      const [dx, dy] = [load.x - it.x, load.y + down - it.y]
      const parts = Math.abs(tilt) + 1
      for (let n = 0; n < parts; n++) {
        b.ctx.save()
        b.ctx.translate(dx, dy)
        if (parts > 1) slice(b.ctx, it, n, parts, tilt * w.hero.dir * sense(w.hero))
        it.kind.paint(it, b, w, t)
        b.ctx.restore()
      }
    },

    drop(h) {
      if (!w.carried) return
      putBack(letGo(h))
    },
  }
}
