// The eighteen windows behind the page, one for each other land. Where she has never been, the shutters stay
// closed and somebody knocks back. Where she has been, they open to her once and stay open: a small lit piece
// of that land. If she saw the lantern there, she herself sits where she sat, nine pixels tall, and looks up
// when a light is lifted before the window. Held to the side where that lantern pointed, it sends her there.
import { emit } from '../../../../lighting/lights.js'
import { done } from '../../../kit/parts/finds/done.js'
import { frames } from '../../look/frames.js'
import { across, down, fold } from '../../look/places.js'
import { evening, homeward, keeper } from './homeward.js'
import { left as lamp, small } from './figure.js'
import { shown, vista } from './vista.js'
import { paintFrame, paintRim, paintShutters, sign, tall, wide } from './shutters.js'
import { views } from './views/index.js'

/** So far beside a window she stands when it opens, and so near when the small one takes notice of her. */
const comes = { x: 48, y: 76 }
const before = { x: 52, y: 76 }
/** A latch, a moment, and then as slowly as old hinges want it. */
const opening = { latch: 0.45, swing: 2.4 }
const waits = { up: 0.4, tell: 1.6, go: 0.9, no: 1 }
const pace = 11

const near = (it, h, { x, y }) =>
  Math.abs(h.x - it.x) < x + 40 && Math.abs(h.y - 17 - (it.y - tall / 2)) < y
const bitOf = (it) => 1 << it.order
const been = (it, w) => w.visits(it.of) > 0
/** Whether she sits in there. */
const sits = (it, w) => w.found.has('lantern:' + it.of) && !w.kept(it)

function unlatch(it, w) {
  it.since = 0
  w.noise('settle', it.x, it.y - 20)
}

function swing(it, w, dt) {
  const was = it.since
  it.since += dt
  const at = (moment) => was < moment && it.since >= moment
  if (at(opening.latch)) w.noise('creak', it.x, it.y - 20, { volume: 0.7 })
  if (at(opening.latch + opening.swing * 0.5)) w.noise(it.view.sound, it.x, it.y - 20, { volume: 0.8 })
  it.open = Math.max(0, Math.min(1, (it.since - opening.latch) / opening.swing))
  if (it.open < 1) return
  it.nextBreath = w.time + 30
  it.land.kept.open |= bitOf(it)
  w.noise('shut', it.x, it.y - 20, { volume: 0.3 })
}

// She looks up at the light, and for a moment to where she would like to go. Held there it takes her along.
function heed(it, w, h, dt) {
  const { cloak } = it.land.state
  const lifted = cloak?.on && cloak.held > waits.up && near(it, h, before)
  if (!lifted) return void Object.assign(it, { heeds: 0, right: 0, wrong: 0 })
  it.heeds += dt
  it.right = cloak.way === it.view.side ? it.right + dt : 0
  it.wrong = cloak.way === -it.view.side ? it.wrong + dt : 0
  if (it.right < waits.go) return
  Object.assign(it, { leaving: 0, heeds: 0 })
  w.noise('footfall', it.x, it.y - 12, { volume: 0.4, size: 0.6 })
}

function leave(it, w, dt) {
  it.leaving += dt
  const [seat] = it.view.seat
  if (seat + it.view.side * pace * it.leaving > -6 && seat + it.view.side * pace * it.leaving < wide + 6)
    return
  it.leaving = null
  done(w, it, { y: it.y - tall / 2 })
}

// A tiny movement on the far side of a closed shutter. Only an
// unfamiliar window noticed at rest volunteers a knock, and only once.
function listen(it, w, h) {
  if (it.noticed || it.asked || it.answer !== null || !near(it, h, { x: 4, y: 76 })) return
  if (it.land.state.idle < 0.8) return
  it.noticed = w.time
  w.noise('knock-back', it.x, it.y - 18, { volume: 0.42 })
}

const kind = {
  layer: -8,
  touchedBy: { bobbin: true },
  reach: 4,
  sign: { x: 0, y: 14 },
  start(it, w) {
    const open = (it.land.kept.open & bitOf(it)) > 0
    Object.assign(it, {
      open: open ? 1 : 0,
      since: null,
      nextBreath: 0,
      leaving: null,
      answer: null,
      asked: 0,
      noticed: null,
    })
    Object.assign(it, { heeds: 0, right: 0, wrong: 0 })
    ;(it.land.state.panes ??= new Map()).set(it.of, it)
  },
  // If she has dropped a light right here, leave the thread to it.
  acceptsTool(it) {
    const { round, cloak } = it.land.state
    return !(cloak?.on && round?.ember)
  },
  // Only somebody right before closed shutters can knock. An open window leaves E to her handheld.
  prompt: (it, w) =>
    !it.open && !been(it, w) && it.answer === null && Math.abs(w.hero.x - it.x) < 26 ? 'Knock' : null,
  use(it, w) {
    w.call('knock', it.x, it.y - 20, it, 180)
    Object.assign(it, { answer: 0, asked: it.asked + 1 })
    return 'operate'
  },
  step(it, w, dt) {
    const h = w.hero
    if (it.answer !== null) reply(it, w, dt)
    if (it.open < 1) {
      if (it.since !== null) swing(it, w, dt)
      else if (h && !h.old && h.x < fold && near(it, h, comes)) {
        if (been(it, w)) unlatch(it, w)
        else listen(it, w, h)
      }
      return
    }
    if (it.leaving !== null) return leave(it, w, dt)
    if (h && !h.old && h.x < fold && w.time >= it.nextBreath) {
      const dx = Math.max(0, Math.abs(h.x - it.x) - wide / 2)
      const dy = Math.max(0, Math.abs(h.y - 17 - it.y + tall / 2) - tall / 2)
      if (Math.hypot(dx, dy) < 48) {
        w.noise(it.view.sound, it.x, it.y - tall / 2, { volume: 0.32, range: 180 })
        it.nextBreath = w.time + 30 + it.order
      }
    }
    if (h && sits(it, w) && !evening(it.land, w)) heed(it, w, h, dt)
  },
  hear(it, w, call) {
    if (call.name === 'tune:homeward' && it.open === 1 && sits(it, w)) homeward(it, w)
  },
  light(it, w) {
    const bright = brightAt(it, w)
    if (!it.open && !bright) return null
    return { x: it.x, y: it.y - tall / 2, radius: bright ? 96 : 40 + 30 * it.open }
  },
}

// After a while somebody inside knocks as often as she has been asked, no more than three times.
const thinks = 1.5
const between = 0.42
function reply(it, w, dt) {
  const was = it.answer
  it.answer += dt
  const count = Math.min(3, it.asked)
  for (let n = 0; n < count; n++) {
    const at = thinks + n * between
    if (was < at && it.answer >= at) w.call('knock-back', it.x, it.y - 20, it, 220)
  }
  if (it.answer > thinks + count * between + 0.6) it.answer = null
}

/** Whether a tall flame has left its light here: on this round, or for good. */
export const brightAt = (it, w) => !!(w.on(it.land, 'round') || it.land.state.round?.seen.has(it.of))

// She sits, looks up, shows where, is not understood, or goes.
function figure(it, w) {
  const [u, v] = it.view.seat
  const { side } = it.view
  const walked = it.leaving ?? homewardWalk(it, w)
  if (walked !== null) {
    const x = u + side * pace * Math.max(0, walked - 0.5)
    const step = !w.reduced && Math.floor(walked * 5) % 2 ? 'walk1' : 'walk2'
    return x > -6 && x < wide + 6 ? [walked < 0.5 ? 'stand' : step, x, v, side] : null
  }
  if (it.right) return ['stand', u, v, side]
  if (it.wrong > waits.no) return ['side', u, v, Math.floor(it.wrong * 2.5) % 2 ? side : -side]
  if (it.wrong) return ['side', u, v, -side]
  const tells = it.heeds > waits.tell && (it.heeds - waits.tell) % 2.4 < 0.8
  if (tells) return ['side', u, v, side]
  return [it.heeds ? 'up' : 'sit', u, v, side]
}
const homewardWalk = (it, w) => {
  const { home } = it.land.state
  const since = home?.starts.has(it.of) ? w.time - home.starts.get(it.of) : -1
  return since >= 0 && w.time < home.until ? since : null
}

function through(it, b, x, y, scene) {
  const { w, t } = scene
  const late = evening(it.land, w)
  shown(b, late ? 'evening' : it.of, x, y)
  const p = vista(b, x, y)
  ;(late ? vista.evening : it.view).live(p, t, w)
  if (late) return
  if (w.kept(it)) lamp(p, ...it.view.seat, !w.reduced && Math.sin(t * 2 + it.order) > 0)
  else if (sits(it, w)) {
    const pose = figure(it, w)
    if (pose) small(p, pose[0], Math.round(pose[1]), pose[2], pose[3])
  }
}

function inside(it, b, scene) {
  const { w } = scene
  const [x, y] = [across(it.frame.back), down(it.frame.row)]
  const bright = brightAt(it, w)
  const late = evening(it.land, w)
  paintFrame(b, it.frame, x, y)
  if (it.open) {
    through(it, b, x, y, scene)
    // Eyes and light need a moment to get used to each other.
    const veil = Math.ceil((1 - it.open) * 4)
    if (veil) b.d('#05070f' + ['', '40', '80', 'b0', 'e0'][veil], x, y, wide, tall)
  }
  const curious = it.noticed !== null && !it.open
  const crack = curious && (w.reduced || w.time - it.noticed < 2) ? 0.18 : 0
  const nearBy = near(it, w.hero, comes)
  paintShutters(b, it.frame, x, y, it.open || crack, bright || late, !bright && !nearBy)
  if (crack) {
    b.d('#22152d', x + wide / 2 - 3, y + 2, 6, tall - 4)
    for (const u of [-2, 1]) b.d('#ffde91', x + wide / 2 + u, y + 20, 1, 2)
  }
  if (it.answer > thinks - 0.4) {
    // Somebody stands between the light and the gap.
    const count = Math.min(3, it.asked)
    const beat = (it.answer - thinks) / between
    if (beat < count + 0.4) b.d('#22152d', x + wide / 2 - 1, y + 12, 2, beat % 1 < 0.3 ? 22 : 16)
  }
  if (bright) paintRim(b, x, y)
  const power = (it.open ? 0.35 + 0.3 * it.open : 0) + (bright || late ? 0.5 : 0)
  if (power) emit(b.ctx, x + wide / 2, y + tall / 2, bright || late ? 92 : 64, '#ffcc87', power)
}

// The other side of the same place. The sign is only paler paper; once the shutters are open, the light in
// there comes through, and whoever sits in it is a small shadow, the other way round.
function outside(it, b, scene) {
  const { w } = scene
  const { cut, front, row } = it.frame
  const [x, y] = [across(front), down(row)]
  const lit = it.open > 0.5
  const bright = brightAt(it, w)
  b.d(bright ? '#ffe9b8' : '#f0ead8', x, y, wide, tall)
  b.d(lit ? '#fff6d2' : bright ? '#fdf3d6' : '#f8f3e4', x + 2, y + 2, wide - 4, tall - 4)
  // Against the glass the hidden picture comes through the paper
  // backwards. The shutter itself still has to be opened on the back.
  const { impression } = it.land.state
  const studied = impression?.of === it.of && impression.until > w.time
  const close = Math.abs(w.hero.x - x - wide / 2) < 52 && Math.abs(w.hero.y - 17 - y - tall / 2) < 74
  if (been(it, w) && (studied || (close && it.land.state.idle > 0.5))) {
    const ctx = b.ctx
    ctx.save()
    ctx.translate(2 * x + wide, 0)
    ctx.scale(-1, 1)
    ctx.globalAlpha = studied ? 0.84 : 0.36
    through(it, b, x, y, scene)
    ctx.restore()
    return
  }
  if (!lit) {
    b.d('#f0ead8', x + wide / 2 - 1, y + 2, 2, tall - 4)
    for (const half of [0, 1]) sign(b, '#fffdf2', cut, x + 13 + half * 40, y + 10, 2, !half)
    return
  }
  for (const u of [x - 13, x + wide]) b.d('#f4efdf', u, y + 1, 13, tall - 2)
  b.d('#ffefbd', x + 8, y + 7, wide - 16, tall - 14)
  if (!sits(it, w)) return
  const [u, v] = it.view.seat
  const p = vista(b, x, y, true)
  for (const [dx, dy, a, c] of [
    [-2, 8, 5, 4],
    [-1, 5, 3, 1],
    [-2, 4, 5, 4],
  ])
    p.d('#d3cdc2', u + dx, v - dy, a, c)
}

/** All windows in sight, on both sides of the paper, before any line is drawn over them. */
export function paintWindows(b, scene) {
  const { ox, oy, W, H, land } = scene
  const holds = (col, row) => {
    const [x, y] = [across(col), down(row)]
    return x + wide + 24 > ox && x - 24 < ox + W && y + tall + 12 > oy && y - 40 < oy + H
  }
  for (const it of land.state.panes?.values() ?? []) {
    if (holds(it.frame.front, it.frame.row)) outside(it, b, scene)
    if (holds(it.frame.back, it.frame.row)) inside(it, b, scene)
  }
}

/** The windows as things, each behind at its own place. */
export const windows = [
  keeper,
  ...frames.map((frame, order) => ({
    kind,
    id: 'lit-' + frame.name,
    of: frame.name,
    view: views[frame.name],
    frame,
    order,
    x: across(frame.back) + wide / 2,
    y: down(frame.row) + tall,
    w: wide,
    h: tall,
  })),
]
