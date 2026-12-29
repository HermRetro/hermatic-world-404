// N, O and T. In a row with ten others they look like letters, but they are loose squares that ended up in a
// sentence. No strut holds them. When she lands on one it keeps very still, and after two seconds it moves by
// one pixel. Any tune makes them hold their breath. To Homeward they knock twice, tip out of the row and are
// gone: on the side of the evening along the planks and over their end, on the other straight down.
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { size } from '../../kit/tiles.js'
import { across, down } from '../look/places.js'
import { blockOf, letter } from '../look/nought.js'

/** So near a tune reaches them, in pixels to both sides. */
const listens = 12 * size
const [holdsStill, twitch, breath] = [2, 0.22, 3]
/** Seconds: the two knocks, when the first tips, how long after it the next, a quarter turn at first. */
const goes = { knocks: [0.5, 0.85], first: 1.5, apart: 1.1, quarter: 0.34, quickest: 0.17 }
const looksBack = 0.9
const gravity = 620
const [words, planks, deck] = [38, 40, 57]
/** The planks end here in the west. */
const brink = 4
const steps = 6
const radius = (size / 2) * Math.SQRT2

// A block in one of the places of a turn: `steps` of them to a quarter.
const turned = new Map()
function sprite(sign, back, turn) {
  const all = 4 * steps
  const n = ((Math.round(turn) % all) + all) % all
  const key = sign + back + n
  if (turned.has(key)) return turned.get(key)
  const image = canvas(28, 28)
  const b = brush(image.getContext('2d'))
  const tones = blockOf(sign, back)
  const a = (n / all) * Math.PI * 2
  const [c, s] = [Math.cos(a), Math.sin(a)]
  const at = (x, y) => {
    const [u, v] = [Math.floor(x * c - y * s + size / 2), Math.floor(x * s + y * c + size / 2)]
    return u < -1 || v < -1 || u > size || v > size ? null : (tones[v]?.[u] ?? '#1b1836')
  }
  for (let y = 0; y < 28; y++)
    for (let x = 0; x < 28; x++) {
      const tone = at(x - 13.5, y - 13.5)
      if (tone) b.d(tone, x, y, 1, 1)
    }
  turned.set(key, image)
  return image
}

// Where the middle of a block is after `turns` quarters to the left along a floor, from its middle `x`.
function rolled(x, floor, turns) {
  const whole = Math.floor(turns)
  const a = ((turns - whole) * Math.PI) / 2
  const pivot = x - whole * size - size / 2
  return [pivot + radius * Math.cos(Math.PI / 4 + a), floor - radius * Math.sin(Math.PI / 4 + a)]
}

// Quarters done after `t` seconds: slowly at first, then quicker, as downhill.
const reached = (t) => {
  const gain = 0.8
  const [slow, fast] = [1 / goes.quarter, 1 / goes.quickest]
  const until = (fast - slow) / gain / 2
  return t < until ? slow * t + gain * t * t : slow * until + gain * until * until + fast * (t - until)
}

/** Where a letter is `t` seconds after it began to tip: `[x, y, turn]`, its middle, or null once it is gone. */
function place(it, one, t) {
  const x = across(one.col) + size / 2
  if (t <= 0) return [x, down(words) + size / 2, 0]
  if (!it.rolls) {
    // Behind there is nothing to roll along.
    const y = down(words) + size / 2 + (gravity / 2) * t * t
    return y > down(deck) + size ? null : [x, y, Math.min(t * 7, 40)]
  }
  const drop = Math.sqrt((2 * size) / gravity)
  if (t < drop) return [x, down(words) + size / 2 + (gravity / 2) * t * t, 0]
  // To the last quarter before the planks end. The last of them stops there and looks back.
  const quarters = one.col - brink
  let turns = reached(t - drop)
  const [far, rest] = [one.reaches, one.last ? looksBack : 0]
  if (t - drop > far)
    turns = t - drop < far + rest ? quarters : quarters + (t - drop - far - rest) / goes.quickest
  if (turns <= quarters + 0.75) {
    const [u, v] = rolled(x, down(planks), Math.max(0, turns))
    return [u, v, -turns * steps]
  }
  const s = t - drop - far - rest - 0.75 * goes.quickest
  const [u, v] = rolled(x, down(planks), quarters + 0.75)
  const y = v + 90 * s + (gravity / 2) * s * s
  return y > down(deck) + size
    ? null
    : [u - Math.min(18, 60 * s), y, -(quarters + 0.75) * steps - s * 30]
}

const when = (n) => goes.first + n * goes.apart
const upon = (h, one) =>
  h.ground &&
  Math.abs(h.y - down(words)) < 3 &&
  Math.abs(h.x - across(one.col) - size / 2) < size / 2 + 5

/** The boards the three stood for: once they have gone, there is nothing to stand on. */
export function loosen(land, w) {
  for (const left of [21, 176]) w.plane.put(land, { at: [left, words], map: ':::' })
}

// A struck block will come loose for a moment. The thumb-sized
// keyholes of light under the three close up again unless she pulls
// on a corner or catches them with a gust.
function tip(it, w) {
  if (it.ringing <= 0) {
    w.noise('creak', it.x, it.y - 20, { volume: 0.36 })
    return 'locked'
  }
  Object.assign(it, { since: 0, held: 0, ringing: 0 })
}

const kind = {
  always: true,
  layer: -2,
  acceptsTool: (it, w) => it.since === null && !w.hero.old && !w.on(it.land, 'not'),
  toolPoint: (it, w) => ({ x: Math.max(it.x - 19, Math.min(it.x + 19, w.hero.x)), y: down(words) + 6 }),
  touchedBy: {
    fork(it, w) {
      it.ringing = it.held = breath * 2
      w.noise('loosen', it.x, it.y - 24, { volume: 0.5 })
    },
    umbrella: tip,
    bobbin: tip,
  },
  start(it, w) {
    const list = it.rolls ? ['T', 'O', 'N'] : ['N', 'O', 'T']
    it.all = list.map((sign, n) => {
      const col = it.rolls ? { N: 21, O: 22, T: 23 }[sign] : { N: 178, O: 177, T: 176 }[sign]
      const quarters = col - brink
      let reaches = 0
      while (it.rolls && reached(reaches) < quarters) reaches += 1 / 60
      return { sign, col, n, last: n === list.length - 1, reaches, still: 0, moved: 0 }
    })
    Object.assign(it, { since: null, held: 0, open: false, ringing: 0 })
  },
  // Whatever is played, they notice. Only one tune is theirs.
  hear(it, w, call) {
    if (it.since !== null || w.on(it.land, 'not') || !call.name.startsWith('tune:')) return
    const from = call.by === w.hero || !call.by?.x ? w.hero.x : call.x
    if (Math.abs(from - it.x) > listens) return
    if (call.name === 'tune:homeward') Object.assign(it, { since: 0, held: 0, ringing: 0 })
    else it.held = breath
  },
  step(it, w, dt) {
    if (it.since === null) return idle(it, w, dt)
    const was = it.since
    it.since += dt
    const at = (moment) => was < moment && it.since >= moment
    for (const knock of goes.knocks) if (at(knock)) w.call('knock', it.x, it.y - 20, it, 200)
    if (at(goes.first) && !it.open) {
      it.open = true
      loosen(it.land, w)
    }
    let left = false
    for (const one of it.all)
      left = tumble(it, w, one, was - when(one.n), it.since - when(one.n)) || left
    if (left) return
    it.since = null
    done(w, it)
  },
  paint(it, b, w) {
    if (it.since === null && w.on(it.land, 'not')) return
    for (const one of it.all) {
      const t = it.since === null ? 0 : it.since - when(one.n)
      const x = across(one.col) + size / 2
      if (t <= 0) {
        const knocks = goes.knocks.some(
          (at) => it.since !== null && it.since >= at && it.since < at + 0.1,
        )
        const sunk = it.held > 0 || knocks ? 1 : 0
        const aside = one.moved > 0 && !w.reduced ? 1 : 0
        still(it, one)(b.ctx, x + aside, down(planks) + sunk)
        if (it.ringing > 0) {
          const pad = w.reduced ? 1 : Math.round(3 + 2 * Math.sin(it.ringing * 6 - one.n))
          b.d('#c57351', x - 7, down(words + 1) + sunk, 14, 2)
          b.d('#fff3bb', x - 7 + pad, down(words + 1) + sunk, 14 - 2 * pad, 1)
          const glint =
            down(words + 1) + (w.reduced ? 7 : 4 + Math.round(((6 - it.ringing + 0.25 * one.n) % 1) * 8))
          b.d('#683749', x - 2, glint, 5, 2)
          b.d('#ffd780', x - 1, glint - 2, 3, 5)
          b.d('#fff7ce', x - 2, glint, 5, 1)
        }
        continue
      }
      const spot = place(it, one, t)
      if (!spot) continue
      b.ctx.save()
      b.ctx.beginPath()
      // They fall behind the deck.
      b.ctx.rect(x - 640, down(0), 1280, down(deck) - down(0))
      b.ctx.clip()
      b.ctx.drawImage(
        sprite(one.sign, !it.rolls, spot[2]),
        Math.round(spot[0]) - 14,
        Math.round(spot[1]) - 14,
      )
      b.ctx.restore()
    }
  },
}
const blocks = new Map()
function still(it, one) {
  const key = one.sign + it.rolls
  if (!blocks.has(key)) blocks.set(key, letter(one.sign, !it.rolls, false))
  return blocks.get(key)
}

function idle(it, w, dt) {
  const h = w.hero
  it.held = Math.max(0, it.held - dt)
  it.ringing = Math.max(0, it.ringing - dt)
  if (!h || w.on(it.land, 'not')) return
  for (const one of it.all) {
    one.moved = Math.max(0, one.moved - dt)
    // On it, or quietly beside it: after a while it has to move a little.
    const near = h.sit > 1 && Math.abs(h.x - it.x) < 7 * size && Math.abs(h.y - it.y) < 5 * size
    const on = upon(h, one)
    if ((!on && !near) || it.held) {
      one.still = 0
      continue
    }
    one.still += dt
    if (one.still < (on ? holdsStill : 3 + one.n * 1.7)) continue
    Object.assign(one, { still: near && !on ? -2.5 : 0, moved: twitch })
    w.noise('creak', across(one.col) + 8, down(words), { volume: 0.25, pitch: 1.5 })
  }
}

// The sounds on its way. Says whether it is still to be seen.
function tumble(it, w, one, was, now) {
  if (now <= 0) return true
  const spot = place(it, one, now)
  if (was <= 0) w.noise('loosen', across(one.col) + 8, down(words), { volume: 0.7 })
  if (!spot) {
    if (place(it, one, was)) w.noise('drop', across(one.col), down(deck) - 20, { volume: 0.4 })
    return false
  }
  if (it.rolls) {
    const quarters = (t) => Math.floor(-(place(it, one, t)?.[2] ?? 0) / steps)
    const n = quarters(now)
    if (n > quarters(was) && n <= one.col - brink)
      w.noise('knock', spot[0], spot[1], { volume: 0.45, pitch: 1.15 - one.n * 0.12 + (n % 2) * 0.06 })
  }
  return true
}

export const letters = (more) => ({ kind, w: 48, h: 32, sets: 'not', ...more })
