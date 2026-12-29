import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { clamp, lerp } from '@hermretro/hermatic-engine/core/math'
import { defaultMovement } from '@hermretro/hermatic-engine/physics/collision'
import { wayOf } from '../keys.js'
import { fits, footingAt, shiftX, shiftY, stature } from '../body.js'
import { sense } from '../sense.js'
import { hands } from '../stance.js'
import { equipped } from '../../../game/inventory.js'
import { windAt } from '../parts/currents/winds.js'
import { air, colOf, rowOf } from '../tiles.js'

// A black umbrella with stars on it. Open it slows her fall and gives the wind
// something to hold; upside down on the water it is a boat for one. Up opens it
// over her head where she stands.
//
// For whoever builds a place: a glide goes 2.3 squares for every square it falls,
// a leap over level ground 13 squares instead of 8. The boat makes 84 px a second.
// Open it needs 68 px above her feet, a little more than four squares.
const sinking = 70
// How fast she has to fall before a held Jump opens it: a jump that lands no lower than it began
// stays the jump it always was. Pressed again in the air it opens at once.
const opening = 350
// Just after letting go of something, she flies first.
const pause = 0.28
const inverted = 0.6
// Even then it holds her back a little.
const flapping = 240
// How high the handle is when it carries her, and the canopy above that.
const grip = 42
const tall = 26
const canopy = 46
const paddling = 84
// Air as fast as this bears most of her weight for her.
const bearing = 100
const light = 0.25
const colors = ['#a5f3ee', '#5fb7c6']
const R = Math.round

/**
 * What others ask of it:
 * `covers(x, y)` whether the open canopy keeps the rain off a place
 * `catches(x, y)` a drop at this point hits the canopy: it splashes there, the caller forgets it
 * `fill()` warm air under her: a held Jump opens it as soon as she falls
 * `flip(h)` a gale blows it inside out for a good half second
 * `open` how far it is open, from 0 to 1
 * @param {any} w
 */
export function umbrella(w) {
  let open = 0
  let spread = false
  let inside = 0
  let wait = 0
  // How far it has been turned over, from 0 overhead to 1 as a boat.
  let turned = 0
  let billow = 0
  let filled = false
  let lifted = false
  let paddled = 0

  const has = () => w.gear.has('umbrella')
  const busy = (h) => w.carried || h.low || h.looking || h.hold || h.ride || h.swimming
  const afloat = (h) => h?.hold?.kind === 'boat'
  const top = (h) => h.y - sense(h) * (grip + tall)
  // Is there a roof where the canopy wants to be?
  function roofed(h) {
    const s = sense(h)
    const [a, b] = [R(top(h)), R(h.y - s * stature)]
    return w.plane.filled(R(h.x), Math.min(a, b), Math.max(a, b), h.old)
  }

  function forces(h, input, dt) {
    const s = sense(h)
    wait = h.hold ? pause : Math.max(0, wait - dt)
    inside = Math.max(0, inside - dt)
    const fall = h.vy * s
    const held = input.holdTool && equipped(w) === 'umbrella'
    if (!has() || busy(h)) spread = false
    else if (held) spread = !roofed(h)
    else if (h.ground) spread = !!input.up && !roofed(h)
    else if (!input.held) spread = false
    else if (!spread && wait === 0) spread = fall > (filled || input.jump ? 0 : opening)
    lifted = filled
    filled = false
    const was = open
    open = clamp(open + (spread ? dt / 0.13 : -dt / 0.16), 0, 1)
    if (open === 1 && was < 1) {
      billow = 0.16
      w.call('rustle', h.x, top(h), null, 90)
    }
    billow = Math.max(0, billow - dt)
    const gliding = spread && !h.ground && inside === 0
    // Shut in mid air she keeps the speed the wind gave her.
    if (h.gliding && !gliding && !h.ground) h.aloft = true
    h.gliding = gliding
    if (spread && inside > 0) h.vy = Math.min(fall, flapping) * s
    if (!gliding) return
    let v = fall - defaultMovement.gravity * 0.7 * open * dt
    if (v > sinking) v -= Math.min(v - sinking, 2600 * open * dt)
    if (v < 0 && roofed(h)) v = 0
    h.vy = v * s
  }

  function after(h) {
    if (h.gliding) h.lastFloor = h.y
    // Shut again before she can jump, or it would carry her up as well.
    if (h.ground) h.gliding = spread = false
    if (!spread || open < 0.4 || h.ground || h.hold || sense(h) < 0) return
    const level = w.surface(h)
    if (level === null || h.y < level) return
    // In a puddle she would only sit down hard.
    if (w.plane.filled(R(h.x), level, level + 12)) return
    board(h, level)
  }

  function board(h, level) {
    h.hold = { kind: 'boat', stance: 'sit', step: sail }
    h.gliding = h.swimming = h.aloft = false
    h.low = true
    h.y = level
    h.vy = 0
    h.sit = 0
    spread = false
    turned = 0
    w.noise('splash', h.x, h.y)
    w.puff({
      x: h.x,
      y: level,
      vy: -50,
      wide: 16,
      count: 12,
      spread: 40,
      colors: ['#a5f3ee', '#5fb7c6'],
    })
  }

  function ashore(h) {
    h.hold = null
    h.sit = 0
    open = 0
  }

  function sail(h, input, dt) {
    const direction = wayOf(input)
    turned = Math.min(1, turned + dt / 0.22)
    open = 1
    if (input.jump && fits(w, h, R(h.x), R(h.y) - 2, stature)) {
      ashore(h)
      h.low = false
      h.vy = -300
      h.buffer = h.coyote = 0
      h.flung = true
      wait = pause
      w.noise('splash', h.x, h.y)
      return
    }
    if (input.drop) {
      ashore(h)
      h.low = !fits(w, h, R(h.x), R(h.y), stature)
      h.vy = 90
      return
    }
    if (direction) h.dir = direction
    const pull = (direction ? 150 : 34) * dt
    if (!direction || h.vx * direction < paddling)
      h.vx += clamp(direction * paddling - h.vx, -pull, pull)
    w.forces(h, input, dt)
    // Drifting without a sound is as good as sitting still.
    h.sit = direction || Math.abs(h.vx) > 60 ? 0 : (h.sit ?? 0) + dt
    if (direction && w.time - paddled > 0.6) {
      paddled = w.time
      w.noise('paddle', h.x, h.y)
      w.puff({ x: h.x - direction * 15, y: h.y + 1, vx: -direction * 30, count: 3, life: 0.4, colors })
    }
    if (!shiftX(w, h, h.vx * dt)) h.vx = Math.abs(h.vx) > 30 ? -h.vx * 0.3 : 0
    const level = w.levelAt(R(h.x), R(h.y) + 5)
    const support = footingAt(w, h, R(h.x), R(h.y))
    if (level === null || (support && level > h.y + 2)) {
      ashore(h)
      h.ground = support
      return
    }
    // It bobs a little, and she with it.
    const float = level + (w.reduced ? 0 : 1.2 * Math.sin(w.time * 2.4))
    const rise = clamp(float - h.y, -150 * dt, 260 * dt)
    const y = h.y + rise
    shiftY(w, h, rise)
    // A roof keeps the boat from rising, and then the water comes in.
    if (h.y - y > 1.5) ashore(h)
    h.vy = 0
  }

  function splash(x, y) {
    w.puff({ x, y, vx: (x - w.hero.x) * 3, vy: -26, spread: 14, wide: 1, count: 3, life: 0.3, colors })
  }

  // Rain only falls where there is sky over her.
  function rain(h) {
    if (open < 1 || afloat(h) || w.reduced || w.ticks % 6) return
    if (!(w.sky.at(h.x).rain > 0.3)) return
    if (w.plane.bitsAt(colOf(h.x), rowOf(top(h))) & air)
      splash(h.x + ((w.ticks * 7) % 34) - 17, top(h) + 8)
  }

  // The canopy leans into the way she drifts.
  const slant = (h) => clamp(R(h.vx / 62), -3, 3) / 9

  return {
    name: 'umbrella',
    w,
    get open() {
      return open
    },
    weight(h) {
      if (open < 1 || afloat(h)) return 1
      const rising = lifted || (h.gliding && h.vy * sense(h) < sinking * 0.8)
      return rising || Math.abs(windAt(w, h.x, h.y - 8)) >= bearing ? light : 1
    },
    forces,
    after(h) {
      after(h)
      rain(h)
    },
    fill() {
      filled = true
    },
    flip(h) {
      if (!h.gliding || inside > 0) return
      inside = inverted
      h.gliding = false
      h.aloft = true
      w.noise('flap', h.x, top(h))
    },
    covers(x, y) {
      const h = w.hero
      return !!h && open > 0.5 && !afloat(h) && Math.abs(x - h.x) < 18 && (y - top(h)) * sense(h) > -4
    },
    catches(x, y) {
      const h = w.hero
      if (!h || open < 0.5 || afloat(h) || Math.abs(x - h.x - h.dir * 3) > 18) return false
      if (Math.abs(y - top(h) - 8) > 9) return false
      splash(x, y - 3)
      return true
    },
    drop() {
      spread = false
      open = turned = inside = 0
    },
    paint(b) {
      const h = w.hero
      if (!h || !has()) return
      if (afloat(h)) return shaft(b, h)
      if (open === 0) return slung(b, h)
      show(b, h)
    },
    front(b) {
      const h = w.hero
      if (h && afloat(h)) hull(b, h)
    },
  }

  function show(b, h) {
    const { x, y } = hands(h).front
    // Turned out by a gale it flaps between two shapes, slowly enough to see.
    const shape =
      inside > 0 ? (w.reduced || inside % 0.36 > 0.18 ? 5 : 6) : billow > 0 ? 4 : Math.ceil(open * 3)
    // On her feet she leans it back over her head, or the wind leans it.
    const air = h.ground ? windAt(w, h.x, h.y - 40) : 0
    const angle = h.ground
      ? (Math.abs(air) < 90 ? -h.dir : Math.sign(air)) * 0.33
      : slant(h) - h.dir / 4.5
    draw(b.ctx, x, y, shape, 'all', angle, sense(h), Math.ceil(open * 3) * 5)
  }

  // Shut, it hangs across her back with the handle up.
  function slung(b, h) {
    if (h.swimming || h.ride) return
    const s = sense(h)
    const x = R(h.x) - h.dir * (h.low ? 9 : 7)
    const y = R(h.y) - s * (h.low ? 19 : 31)
    draw(b.ctx, x, y, 0, 'all', Math.PI + h.dir * (h.low ? 0.9 : 0.33), s)
  }

  function shaft(b, h) {
    const u = turned
    const x = R(h.x)
    const y = R(lerp(h.y - grip, h.y - 17, u))
    if (u < 1) return draw(b.ctx, x + R(h.dir * 9 * Math.sin(u * Math.PI)), y, 3, 'all', u * Math.PI, 1)
    draw(b.ctx, x - h.dir * 7, y, 3, 'stick', Math.PI + slant(h) * 0.4, 1)
  }

  function hull(b, h) {
    if (turned < 1) return
    draw(b.ctx, R(h.x), R(h.y) - 17, 7, 'cloth', Math.PI + slant(h) * 0.3, 1)
  }
}

// ---- the drawing ----

// Every stage is a dome: half its width, its height, and how high its hem sits
// above the handle. The fifth and sixth are blown inside out, the last is a hull.
/** @type {{ wide: number, tall: number, hem: number, out?: boolean }[]} */
const stages = [
  { wide: 2.6, tall: 17, hem: 8 },
  { wide: 7, tall: 15, hem: 11 },
  { wide: 13, tall: 12, hem: 14 },
  { wide: 18, tall: 12, hem: 14 },
  { wide: 16.5, tall: 15, hem: 13 },
  { wide: 14, tall: 11, hem: 15, out: true },
  { wide: 11, tall: 13, hem: 15, out: true },
  { wide: 19, tall: 11, hem: 14 },
]
// Where the ribs lie across the canopy, and the stars between them.
const ribs = [-1, -0.62, 0, 0.62, 1]
const stars = [
  [-0.8, 0.3],
  [-0.34, 0.24],
  [-0.24, 0.62],
  [0.3, 0.42],
  [0.42, 0.12],
  [0.8, 0.22],
  [0.2, 0.78],
]
const size = 2 * canopy + 1
const drawings = new Map()

// What is at a point of an upright umbrella? `u` to the right of the handle, `v` up from it.
function cloth({ wide, tall, hem, out = false }, u, v) {
  const height = out ? hem + tall - v : v - hem
  const f = height / tall
  if (f > 1 || f < -0.3) return null
  const across = wide * Math.sqrt(Math.max(0.02, 1 - Math.max(0, f) ** 2))
  const k = u / across
  if (Math.abs(k) > 1) return null
  // The hem hangs lowest at the ribs and is cut in arcs between them.
  const panel = ribs.findIndex((rib, n) => k >= rib && k <= ribs[n + 1])
  const part = (k - ribs[panel]) / (ribs[panel + 1] - ribs[panel])
  const arc = wide > 5 ? 2.6 * Math.sin(part * Math.PI) - 0.6 : 0
  if (height < arc) return height > arc - 1.6 && wide > 5 && Math.abs(k) < 0.9 ? 'in' : null
  if (wide < 5) return Math.abs(u - (v - hem) * 0.12 + 1) < 0.5 ? 'white' : 'black'
  for (const rib of ribs.slice(1, -1)) if (Math.abs(u - rib * across) < 0.55) return 'white'
  if (wide > 10 && height - arc < 1.1 && !out) return 'white'
  if (wide > 10)
    for (const [a, g] of stars)
      if (Math.abs(u - a * across) < 0.6 && Math.abs(height - 2 - g * (tall - 3)) < 0.6) return 'white'
  return 'black'
}

function stick({ hem, tall, out = false }, u, v) {
  const end = out ? hem + 3 : hem + tall + 3
  if (Math.abs(u) < 0.6 && v > -3.5 && v < end) return 'black'
  // The crook.
  const bend = Math.hypot(u - 2.5, v + 3.5)
  return v <= -3 && bend > 1.7 && bend < 3.2 ? 'black' : null
}

const inks = { black: '#000000', white: '#ffffff', in: '#3a3656' }

function plot(shape, part, angle, up) {
  const image = canvas(size, size)
  const ctx = image.getContext('2d')
  // In her hand it is pushed up: its handle is before her chest and the canopy over her hair.
  const stage = { ...stages[shape], hem: stages[shape].hem + up }
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const cells = new Array(size * size).fill(null)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const dx = x - canopy
      const dy = canopy - y
      const u = dx * cos - dy * sin
      const v = dx * sin + dy * cos
      cells[y * size + x] =
        (part !== 'stick' && cloth(stage, u, v)) || (part !== 'cloth' && stick(stage, u, v)) || null
    }
  const filled = (x, y) => x >= 0 && y >= 0 && x < size && y < size && cells[y * size + x] !== null
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const cell = cells[y * size + x]
      // White all round, the way she is drawn herself.
      const rim = filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)
      if (!cell && !rim) continue
      ctx.fillStyle = cell ? inks[cell] : '#ffffff'
      ctx.fillRect(x, y, 1, 1)
    }
  return image
}

function draw(ctx, x, y, shape, part, angle, s, up = 0) {
  const step = R(angle * 9)
  const key = [shape, part, step, up].join()
  let image = drawings.get(key)
  if (!image) drawings.set(key, (image = plot(shape, part, step / 9, up)))
  if (s > 0) return ctx.drawImage(image, x - canopy, y - canopy)
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(1, -1)
  ctx.drawImage(image, -canopy, -canopy)
  ctx.restore()
}
