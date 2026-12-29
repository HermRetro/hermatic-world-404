import { fits } from '../body.js'
import { sense } from '../sense.js'
import { act, hands } from '../stance.js'
import { cartridges, callOf, colorOf, eighth, lengthOf } from '../tunes.js'
import { oldPage, screen } from '../paint/oldpage.js'
import { casing, handset, button, ring, rising, label } from '../paint/handset.js'
import { prompts } from '../../words.js'

// A small grey games console. Held to her face it shows this place before the
// page was deleted, and as long as it does, that is the place she is in. A
// short tap plays the cartridge that is in it. Sitting down, it listens.
const tap = 0.2
// Something small has answered E. Whoever goes on holding it wants to look.
const insists = 0.3
const raise = 0.1
const unfold = 0.12
const carries = 260
const listening = 1.3
const patience = 2.6
// A pixel or two of difference between the pages lifts her instead of stopping her.
const ease = 10
const recorded = 'recorded:'

/** @param {any} w */
export function handheld(w) {
  const page = oldPage()
  // '' in her pocket, 'look', 'close' while it wants to shut, 'record', 'done'
  let mode = ''
  let held = 0
  let open = 0
  let lean = 0
  let refused = false
  let since = 0
  let chosen = 0
  let fromPocket = false
  let cases = []
  let playing = null
  let own = null
  let heard = null
  let meter = 0

  const owned = () => w.gear.has('handheld')

  // Which calls she can play: the old cartridges, tapes she found, and her own recording.
  function labels() {
    const all = cartridges.filter((_, i) => w.carts.has(i)).map(callOf)
    let last = null
    for (const name of w.found) {
      if (name.startsWith('tape:')) all.push(callOf(name.slice(5)))
      if (name.startsWith(recorded)) last = name.slice(recorded.length)
    }
    if (last) all.push(last)
    return all
  }
  function sort() {
    const now = cases[chosen]
    cases = labels()
    chosen = Math.max(0, cases.indexOf(now))
  }

  function room(h, old, lift = 0, low = h.low) {
    const was = [h.old, h.low]
    h.old = old
    h.low = low
    const free = fits(w, h, Math.round(h.x), Math.round(h.y) - sense(h) * lift)
    ;[h.old, h.low] = was
    return free
  }

  // From one page to the other. Where the ground differs by a little she is
  // eased up a pixel a step, and where only two rows are open she goes down on
  // her knees; where she is in the middle of rock she has to wait.
  function turn(h, old) {
    refused = false
    const knees = !old && h.ground && !h.low
    for (const low of knees ? [false, true] : [h.low]) {
      if (room(h, old, 0, low)) {
        h.old = old
        h.low = low
        loosen(h)
        return true
      }
      for (let n = 1; n <= ease; n++) {
        if (!room(h, old, n, low)) continue
        if (room(h, !!h.old, 1, low)) {
          h.low = low
          h.y = Math.round(h.y) - sense(h)
        }
        return false
      }
    }
    refused = true
    return false
  }

  // A rope of the other page is no longer in her hands.
  function loosen(h) {
    if (h.hold?.kind !== 'rope') return
    const s = sense(h)
    const x = Math.round(h.x)
    if (!w.plane.rope(x, h.y - s * 18, h.old) && !w.plane.rope(x, h.y - s * 2, h.old)) h.hold = null
  }

  function stow(h) {
    mode = ''
    refused = false
    h.looking = h.recording = false
  }

  function play(h) {
    sort()
    const call = cases[chosen] ?? 'click'
    own = w.call(call, h.x, h.y - 24, h, carries, { shown: true })
    playing = { call, x: Math.round(h.x), y: Math.round(h.y) - 30, at: w.time, nods: 0 }
    w.event = 'play'
  }

  // As long as a tune lasts she nods along with it.
  function listenTo(h) {
    const age = w.time - playing.at
    const long = lengthOf(playing.call)
    if (age > playing.nods * 2 * eighth && age < long) {
      playing.nods++
      if (playing.call.startsWith('tune:')) act(h, 'nod')
    }
    if (age > long + 1) playing = null
  }

  const answer = (it) => {
    const found = it.kind.hum ? it.kind.hum(it, w) : (it.sound ?? it.kind.sound)
    return typeof found === 'string' ? { name: found, loud: 1 } : found
  }

  // The loudest thing near her: what hums, and what has just been called out.
  function loudest(h) {
    let best = null
    let power = 0
    const weigh = (name, x, y, range) => {
      const strength = 1 - Math.hypot(x - h.x, y - h.y + 14) / range
      if (strength <= power) return
      power = strength
      best = { name, x, y, power }
    }
    for (const it of w.awake) {
      if (!w.here(it) || w.covered(it)) continue
      const sound = answer(it)
      if (sound) weigh(sound.name, it.x, it.y - it.h / 2, 190 * (sound.loud ?? 1))
    }
    for (const one of w.rings) if (one !== own) weigh(one.name, one.x, one.y, one.range)
    return best
  }

  function record(h, dt) {
    const before = heard?.name
    heard = loudest(h)
    meter = heard?.name === before ? meter + dt : 0
    if (meter < (heard ? listening : patience)) return
    const name = heard?.name ?? 'silence'
    for (const one of w.found) if (one.startsWith(recorded)) w.found.delete(one)
    w.found.add(recorded + name)
    cases = labels()
    chosen = cases.length - 1
    mode = 'done'
    since = w.time
    w.noise('recorded', h.x, h.y)
    w.event = 'record'
  }

  function change(h, input) {
    const way = Number(!!input.upTap) - Number(!!input.drop)
    if (!way || cases.length < 2 || h.hold || h.swimming) return
    // A rope of the old page wants her hands first.
    if (way > 0 && w.plane.rope(Math.round(h.x), h.y - sense(h) * 18, h.old)) return
    chosen = (chosen + way + cases.length) % cases.length
    since = w.time
    w.noise('cartridge', h.x, h.y)
  }

  function look(h, input, dt) {
    h.looking = held > raise
    if (held > raise) open = w.reduced ? 1 : Math.min(1, open + dt / unfold)
    if (open === 1 && !h.old && held > tap && turn(h, true)) w.noise('screen', h.x, h.y)
    change(h, input)
    if (!fromPocket && input.tool && !input.jump) w.gear.tools.pocket.through(h,input)
    if (!input.jump) return
    const found = w.target(h)
    if (found) w.operate(found.it)
  }

  function close(h) {
    const was = refused
    if (h.old && !turn(h, false)) {
      if (refused && !was) {
        since = w.time
        w.noise('screen-stuck', h.x, h.y)
      }
      return
    }
    stow(h)
    w.noise('screen-off', h.x, h.y)
  }

  function letGo(h) {
    if (mode === 'look' && held >= tap) return (mode = 'close')
    if (held < tap) play(h)
    stow(h)
  }

  // Where the window is, with a little more room on the side she walks to.
  const at = { x: 0, y: 0, w: screen.w, h: screen.h }
  function frame(h) {
    const tall = Math.max(2, Math.round((screen.h * open) / 2) * 2)
    at.x = Math.round(h.x) + Math.round(lean) - screen.w / 2
    at.y = Math.round(h.y) - sense(h) * 22 - tall / 2
    at.h = tall
    return at
  }

  // The picture tugs at her once in a while when it cannot close.
  const tug = () => {
    if (!refused || mode !== 'close' || w.reduced) return 0
    const u = (w.time - since) % 1.5
    return u < 0.36 ? Math.round(7 * Math.sin((u / 0.36) * Math.PI)) : 0
  }

  return {
    name: 'handheld',
    /** Whether a place lies in the window now, and she really is on the old page. */
    sees(x, y) {
      const h = w.hero
      if (!h?.old || open < 1) return false
      const view = frame(h)
      return x >= view.x && x < view.x + view.w && y >= view.y && y < view.y + view.h
    },
    /** What is in the slot, as it would be called out. */
    chosen: () => cases[chosen],

    press(h, input, dt) {
      if (playing) listenTo(h)
      if (!mode) {
        open = w.reduced ? 0 : Math.max(0, open - dt / unfold)
        if (!input.holdUse || input.use) w.passed = null
        else if (w.passed && w.time - w.passed.at > insists) {
          w.passed = null
          if (this.use(h)) held = tap
        }
        return !!mode
      }
      if (h.ride) {
        this.drop(h)
        return false
      }
      held += dt
      if (mode === 'close') {
        if (input.use) {
          mode = 'look'
          held = tap
        } else close(h)
      } else if (!(fromPocket ? input.holdTool : input.holdUse)) letGo(h)
      else if (mode === 'record' && !h.sit) {
        mode = 'look'
        h.recording = false
        held = tap
      } else if (mode === 'record') record(h, dt)
      else if (mode === 'look') look(h, input, dt)
      return !!mode
    },
    use(h, tool = false) {
      if (!owned() || (h.hold && h.hold.kind !== 'rope') || h.ride) return false
      sort()
      fromPocket = tool
      mode = h.sit > 0 ? 'record' : 'look'
      h.recording = mode === 'record'
      held = meter = 0
      heard = null
      since = w.time
      return true
    },
    prompt: (h) => (owned() ? (h.sit > 0.4 ? prompts.record : prompts.look) : null),
    after(h, input, dt) {
      if (h.looking) h.buffer = 0
      const way = Math.abs(h.vx) > 20 ? h.dir * 14 : 0
      lean += Math.max(-dt * 34, Math.min(dt * 34, way - lean))
    },
    drop(h) {
      stow(h)
      open = 0
      h.old = false
      loosen(h)
    },
    shift(dx) {
      if (playing) playing.x += dx
    },
    // A dim grey light. It wakes nobody.
    lights: () => (open === 1 ? [{ x: w.hero.x, y: w.hero.y - 22, radius: 60, hot: false }] : []),

    shine(b, t, ctx) {
      const h = w.hero
      if (!h || !owned()) return
      page.ready(w, h.x, h.y - 22)
      if (!open) return
      const view = frame(h)
      const pull = Math.min(tug(), (view.h >> 1) - 1)
      ctx.save()
      ctx.beginPath()
      ctx.rect(view.x, view.y + pull, view.w, view.h - 2 * pull)
      ctx.clip()
      // As long as old stone stands where she is, it is only a picture.
      if (!h.old && mode === 'look' && refused) ctx.globalAlpha = 0.5
      page.paint(ctx, w, view, t)
      ctx.restore()
      const stuck = refused && (w.reduced || (w.time - since) % 1.5 < 0.75)
      casing(
        b,
        { ...view, y: view.y + pull, h: view.h - 2 * pull },
        { lamp: stuck ? '#ff7b62' : refused ? '#6d3945' : '#a8f4cb', labels: cases, chosen },
      )
    },
    front(b, t) {
      const h = w.hero
      if (!h) return
      if (mode || playing || open) inHand(b, h)
      if (playing) sing(b)
    },
    glass(b, t, ctx) {
      const h = w.hero
      if (!h || !open) return
      // Rain, leaves and fog of today end at the edge of the picture.
      const view = frame(h)
      ctx.clearRect(view.x, view.y, view.w, view.h)
      inHand(b, h)
      const found = h.looking && h.old && w.target(h)
      if (found) button(b, found.it.x, found.it.y - found.it.h - 10, w.reduced ? 0 : t)
    },
  }

  function inHand(b, h) {
    const s = sense(h)
    if (mode === 'record' || mode === 'done') {
      // Between her hands, on her knees.
      const { front, back } = hands(h)
      const x = Math.round((front.x + back.x) / 2)
      handset(b, x, Math.max(front.y, back.y) + 3, true)
      return needle(b, x + h.dir * 14, Math.round(h.y) - s * 30)
    }
    // Out of her pocket and up between her hands. On her knees and on a rope one of them has to do.
    const up = mode === 'look' || mode === 'close' ? Math.min(1, held / raise) : open
    const { front, back } = hands(h)
    const between = h.hold || h.low ? front : { x: (front.x + back.x) / 2, y: Math.max(front.y, back.y) }
    const pocket = { x: h.x + h.dir * 6, y: h.y - s * 9 }
    const x = Math.round(pocket.x + (between.x + h.dir * 2 - pocket.x) * up)
    const y = Math.round(pocket.y + (between.y + s * 6 - pocket.y) * up)
    handset(b, x, y, open > 0)
    if (up < 1) return
    // Her fingers around its edges.
    for (const u of h.hold || h.low ? [-h.dir * 5] : [-5, 4]) b.d('#ffffff', x + u, y - 7, 2, 3)
  }

  // Dots come to her from whatever is heard, and five bars fill up.
  function needle(b, x, y) {
    const { d } = b
    if (mode === 'done') return label(b, cases[chosen], x, y - (w.time - since < 0.25 ? 2 : 0))
    const color = heard ? colorOf(heard.name) : '#857d96'
    const full = meter / (heard ? listening : patience)
    d('#11172f', x - 9, y - 10, 18, 10)
    for (let i = 0; i < 5; i++) {
      const tall = 2 + i
      d(i < full * 5 ? color : '#403c58', x - 7 + i * 3, y - 2 - tall, 2, tall)
    }
    if (!heard) return
    for (let i = 0; i < 5; i++) {
      const u = w.reduced ? (i + 0.5) / 5 : (i / 5 + ((w.time * 0.7) % 0.2)) % 1
      const wave = Math.round(3 * Math.sin(u * 9))
      d(color, heard.x + (x - heard.x) * u, heard.y + (y - heard.y) * u + wave, 2, 1)
    }
  }

  function spread(b, age, x, y, color) {
    if (w.reduced) {
      if (age < 0.8) ring(b, x, y, 48, color)
      return
    }
    for (const late of [0, 0.22]) {
      const u = (age - late) / 0.9
      if (u > 0 && u < 1) ring(b, x, y, carries * u, color)
    }
  }

  function sing(b) {
    const age = w.time - playing.at
    const { call, x, y } = playing
    const color = colorOf(call)
    // Where sound is slow, the land itself shows how far it has come.
    if (own?.wave === undefined) spread(b, age, x, y, color)
    if (call !== 'silence') rising(b, call, x, y, age, w.reduced)
  }
}
