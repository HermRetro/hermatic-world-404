import { equipped } from '../../../game/inventory.js'
import { sense } from '../sense.js'
import { aim, aimAt, fromHand, ready, strike } from './aim.js'
import { imprint } from './imprint.js'
import { cast, clock, focus, breeze, tine } from './stitches.js'

// These are experiments she can make wherever she happens to be. A specific part may
// also answer one, but these rules don't know which land it stands in or what it opens.
export function pocket(w) {
  const ink = imprint(w)
  let light = null
  let wind = null
  let spring = null
  let last = null
  let pitch = null

  function clear() {
    ink.clear()
    light = wind = spring = pitch = last = null
  }

  function tick(h) {
    ink.step(h)
    const left = (p) => w.time >= p.until || Math.hypot(h.x - p.x, h.y - p.y) > 420
    if (light && left(light)) light = null
    if (wind && left(wind)) wind = null
    if (last && left(last)) last = null
    if (pitch && w.time >= pitch.until) pitch = null
    if (!spring) return
    const { it, until } = spring
    // A winding key moves with its socket, even on a ferry.
    if (it && !it.gone) {
      const point = aimAt(it, 'key', w)
      if (point) Object.assign(spring, { x: point.x, y: point.y })
    }
    const { x, y } = spring
    if (Math.hypot(h.x - x, h.y - y) > 420 || (it && (!w.here(it) || it.gone))) {
      spring = null
      return
    }
    if (w.time < until) {
      const tooth = Math.ceil((until - w.time) * 2)
      if (spring.tooth !== tooth) w.noise('key-tick', x, y)
      spring.tooth = tooth
      return
    }
    spring = null
    w.noise('key-tock', x, y)
    if (it && ready(w, it, 'key')) w.event = strike(w, it, 'key')
    else w.call('knock', x, y, h, 170)
  }

  function play(h, input, tool, through = false) {
    if (tool === 'handheld') return w.gear.tools.handheld.use(h, true)
    const hit = aim(w, h, input, tool)
    const { x, y, it } = hit
    if (through && (!it || !w.gear.tools.handheld.sees(x, y))) return false
    const from = fromHand(h)
    last = { x, y, tool, at: w.time, until: w.time + 0.46, hit: !!it }
    if (tool === 'key') {
      // Wind an ordinary control and walk away before it trips. Bare stone works as a decoy.
      if (it?.kind.winds) w.event = strike(w, it, tool, input)
      else {
        spring = { it, x: it ? x : h.x, y: it ? y : h.y - 5 * sense(h), until: w.time + 3, tooth: 6 }
        w.noise('key-ratchet', spring.x, spring.y)
        w.event = 'operate'
      }
      return true
    }
    if (tool === 'umbrella') {
      wind = { ...from, dir: h.dir, until: w.time + 1.1 }
      w.call('gust', from.x, from.y, h, 128)
      if (w.gear.tools.carry.fan(h)) return true
    } else if (tool === 'fork' && !it?.kind.tunes) {
      if (pitch) {
        // The sound starts here, even if she runs away before it reaches a listener.
        ring(from)
        if (it) w.event = strike(w, it, tool, input)
        w.event ??= 'operate'
        return true
      }
      // It keeps the pitch it just heard. On its own it is the middle voice.
      const note = w.notes.findLast((n) => w.time - n.at < 2 && Math.hypot(n.x - h.x, n.y - h.y) < 180)
      w.play(h, note?.note ?? 2, {
        name: 'fork-hum',
        up: 24 * sense(h),
        range: 180,
        voice: note?.by?.name,
      })
    } else if (tool === 'flag') {
      w.call('whistle', from.x, from.y, h, 300)
    } else if (tool === 'lens' && !it) {
      // Leave a little pool of cold light on this side of the first wall.
      const off = light && Math.hypot(light.x - x, light.y - y) < 14
      light = off
        ? null
        : {
            x: x + (from.x - x) * 0.04,
            y: y + (from.y - y) * 0.04,
            radius: 76,
            hot: false,
            until: w.time + 9,
          }
      w.noise('lens-click', x, y)
    }
    if (it) w.event = strike(w, it, tool, input)
    else if (tool === 'ink') w.event = ink.place(h)
    else if (tool === 'cable') w.gear.tools.cable.recall(h)
    else if (tool === 'bobbin') w.call('knock', x, y, h, 115)
    w.event ??= 'operate'
    return true
  }

  function ring({ x, y }) {
    const { note, sound } = pitch
    pitch = null
    w.play({ x, y, h: 0 }, note, { name: 'fork-hum', range: 256, over: 28, ...sound })
  }

  return {
    // Tap a crystal to take its pitch. A second tap releases it there, in
    // unison with the new note. A free stroke lets it go from her hand.
    tune(x, y, note, sound) {
      if (pitch) ring({ x, y })
      else pitch = { note, sound, until: w.time + 12 }
    },
    get pitch() {
      return pitch
    },
    name: 'pocket',
    // Springs and impressions run on even while another tool has the controls.
    tick(h) {
      if (!w.stopped && (ink.print || light || wind || spring || last || pitch)) tick(h)
    },
    through(h, input) {
      if (w.stopped || !h.old || h.ride || w.carried) return false
      const tool = equipped(w)
      if (tool !== 'bobbin' && tool !== 'flag') return false
      return play(h, input, tool, true)
    },
    press(h, input) {
      if (!input.tool || input.use || h.ride || h.climbing || h.looking || h.recording || w.stopped)
        return false
      if (h.hold && h.hold.kind !== 'rope') return false
      const tool = equipped(w)
      if (w.carried && (tool === 'handheld' || tool === 'cable' || tool === 'key')) return false
      if (h.hold && tool !== 'handheld' && tool !== 'bobbin') return false
      return play(h, input, tool)
    },
    drop: clear,
    shift: clear,
    lights: () => (light ? [light] : []),
    printOn: ink.place,
    weightOn: ink.weight,
    wind(x, y) {
      if (!wind) return 0
      const at = (x - wind.x) * wind.dir
      if (at < -5 || at > 125 || Math.abs(y - wind.y) > 32) return 0
      return 190 * wind.dir * Math.min(1, (wind.until - w.time) * 3)
    },
    get print() {
      return ink.print
    },
    get last() {
      return last
    },
    paint(b) {
      if (light) focus(b, light)
      ink.paint(b)
      if (spring) clock(b, spring, w.time)
    },
    front(b) {
      if (pitch) tine(b, w, pitch)
      if (last) cast(b, w, last)
      if (wind) breeze(b, w, wind)
    },
  }
}
