import { fits, sense, crouch, stature } from '../body.js'
import { shove } from '../boxes.js'
import { hands } from '../../stance.js'
import { entrust, hand, release } from '../parts/loads/load.js'

// One thing at a time, on her headphones. E lifts it, E sets it down before her,
// E while running throws it, Up with E throws it high, Down with E lays it at her feet.
const running = 70
const deepest = 52

/** @param {any} w */
export function carry(w) {
  let keys = {}
  // Where the load was lifted, for when the tape is wound back.
  let from = null

  const crownOf = (h) => {
    const tall = (h.low ? crouch : stature) - 2
    return Math.round(h.y) - (sense(h) > 0 ? tall : -tall - w.carried.h)
  }

  // On her hair where there is room, and pressed into it where there is not.
  function follow(h) {
    const it = w.carried
    const crown = crownOf(h)
    const x = Math.round(h.x)
    let up = 0
    while (up < 3 && !w.plane.filled(x, crown - it.h - up - 1, crown - it.h - up)) up++
    it.x = x
    it.y = crown - up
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
    const spot = { w: it.w, h: it.h, x: Math.round(h.x), y: crownOf(h), under: null }
    const goal = 9 + it.w / 2
    if (way) shove(w, spot, way * goal, 0)
    const far = Math.abs(spot.x - Math.round(h.x))
    const { hitY } = shove(w, spot, 0, h.y - spot.y + deepest)
    const wet = w.levelAt(spot.x, Math.min(spot.y, Math.round(h.y)) - 1) !== null
    return { x: spot.x, y: wet ? crownOf(h) : spot.y, full: far === goal, held: hitY || wet }
  }

  function setDown(h, way) {
    const it = w.carried
    const places = way ? [spotAt(h, it, way), spotAt(h, it, -way)] : []
    const spot =
      places.find((one) => one.full && one.held) ?? places.find((one) => one.held) ?? spotAt(h, it, 0)
    letGo(h)
    hand(w, it, spot.x, spot.y)
    w.event = 'drop'
  }

  function toss(h, high) {
    const it = letGo(h)
    hand(w, it, it.x, Math.round(it.y))
    const heavy = Math.max(1, (it.weight ?? 1) * 0.8)
    it.vx = high ? h.vx * 0.6 : h.vx + (h.dir * 150) / heavy
    it.vy = (high ? -470 : -215) / Math.sqrt(heavy) + Math.min(0, h.vy) * 0.4
    w.event = 'throw'
  }

  function putBack(it) {
    const { x, y, holder } = from
    if (holder && !holder.has) entrust(w, it, holder)
    else hand(w, it, x, y)
  }

  return {
    name: 'carry',
    w,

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
      from = { ...at, holder: release(w, it) }
      h.carry = true
      w.strays.add(it)
      follow(h)
      Object.assign(it, {
        under: null,
        vx: 0,
        vy: 0,
        leanA: 0,
        leanB: 0,
        slipX: 0,
        slipY: 0,
        wet: false,
      })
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
      follow(h)
      // Where only she fits, it falls off behind her.
      const x = Math.round(h.x)
      const y = Math.round(h.y)
      if (!h.ride && !fits(w, h, x, y) && fits(w, h, x, y, h.low ? crouch : stature)) {
        const it = letGo(h)
        hand(w, it, x - h.dir * 6, y)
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
      if (h.downFor > 0) return 'Set down'
      return !h.swimming && (Math.abs(h.vx) > running || !h.ground) ? 'Throw' : 'Set down'
    },

    // A heavy thing takes her to the bottom, a floating one will not let her dive.
    forces(h, input, dt) {
      const it = w.carried
      if (!it || !h.swimming) return
      if (it.kind.floats) h.vy -= sense(h) * 900 * Math.min(1, it.weight) * dt * (h.vy > 0 ? 1 : 0)
      else if (it.weight > 1) h.vy = Math.min(150, h.vy + sense(h) * 1250 * dt)
    },

    after(h) {
      if (w.carried) follow(h)
    },

    // Wherever her drawn hands have it: before her knees, past her ears or on her hair.
    paint(b, t) {
      const it = w.carried
      if (!it) return
      const { load } = hands(w.hero)
      const down = sense(w.hero) > 0 ? 0 : it.h
      b.ctx.save()
      b.ctx.translate(load.x - it.x, load.y + down - it.y)
      it.kind.paint(it, b, w, t)
      b.ctx.restore()
    },

    drop(h) {
      if (!w.carried) return
      putBack(letGo(h))
    },
  }
}
