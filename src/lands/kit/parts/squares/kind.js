import { rose, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { speck } from '../../paint/raster.js'
import { colOf, rowOf } from '../../tiles.js'
import { tumble } from '../loads/tumble.js'
import { earthy, shining, viewOf } from './faces.js'
import { roll, hop, sound, travel } from './moves.js'
import { join, follow } from './followers.js'
import { work, works } from './habits.js'
import { cut, fill } from './hole.js'

const R = Math.round
const side = 16
const span = 26

const loud = new Set(['thud', 'crack', 'roar', 'bell', 'knock', 'splash', 'pop', 'whistle'])
const near = 92

const distance = (it, h) => Math.hypot(h.x - it.x, h.y - 10 - (it.y - 8))

// Is the floor under it made of what it is made of itself?
function matches(it, w) {
  const land = w.plane.landAt(it.x, it.y + 8)
  if (!land) return earthy.has(it.from)
  const { sheet, col0, row0, look } = land
  const under = sheet.stuff[(rowOf(it.y + 8) - row0) * sheet.cols + colOf(it.x) - col0]
  return look.materials[under]?.soft ? earthy.has(it.from) : it.from === 'brick'
}

function pause(it, from, more) {
  it.count++
  it.wait = from + more * speck(R(it.homeX), it.count, 81)
}

function enter(it, mode, wait = 0) {
  it.mode = mode
  it.wait = wait
  it.since = 0
}

// Something wide and tall enough to stand behind.
function coverFrom(it, w) {
  let best = null
  for (const one of w.awake) {
    if (one === it || !one.kind.paint || one.kind === kind || one.kind === cut || one.gone) continue
    if (one.w < 20 || one.h < 18 || one.w > 120 || Math.abs(one.y - it.y) > 24) continue
    if ((one.layer ?? one.kind.layer ?? 0) > 1) continue
    const far = Math.abs(one.x - it.x)
    // Not past her.
    if (far > 140 || (one.x - it.x) * (w.hero.x - it.x) > 0) continue
    if (!best || far < Math.abs(best.x - it.x)) best = one
  }
  return best
}

const moods = {
  /** Potters about near where it was found, and always bumps towards home. */
  wait(it, w) {
    const h = w.hero
    const far = distance(it, h)
    if (it.tame && far < near) return meet(it, w)
    if (!it.trusts && w.quiet < 0.5 && far < near && Math.abs(h.y - it.y) < 70) return enter(it, 'flee')
    if (w.quiet > 0.85 && far < 240 && (it.trusts || it.trust === undefined || w.meets(it, it.trust)))
      return enter(it, 'come', 0.3)
    if (it.wait > 0) return
    pause(it, 1.1, 2.6)
    if (w.reduced) return
    const chance = speck(R(it.homeX), it.count, 82)
    const out = it.x - it.homeX
    const way = Math.abs(out) > it.roam ? -Math.sign(out) : chance < 0.5 ? -1 : 1
    if (it.roam && speck(R(it.homeX), it.count, 83) < 0.75) roll(it, w, way, 0.42)
    else hop(it, it.x, it.y, 0.3, 5)
  },

  /** Away from her, behind something, or into the ground if it is made of that. */
  flee(it, w) {
    const h = w.hero
    it.cover = coverFrom(it, w)
    if (it.cover) {
      const gap = it.cover.x - it.x
      if (Math.abs(gap) <= side / 2) return enter(it, 'hide', 2)
      if (roll(it, w, Math.sign(gap), 0.13)) return
      it.cover = null
    }
    if (distance(it, h) > near + 46 || it.since > 2.4) return enter(it, 'hide', 1.6)
    const way = Math.sign(it.x - h.x) || 1
    if (!roll(it, w, way, 0.14)) enter(it, 'hide', 2)
  },

  hide(it, w) {
    if (!it.hidden) it.buried = matches(it, w)
    it.hidden = true
    const h = w.hero
    const far = distance(it, h)
    if (w.quiet > 0.6) {
      it.hidden = false
      return enter(it, 'wait', 0.7)
    }
    // Found out: she stands right on top of it.
    const seen = far < 20 && it.wait < 0 && it.depth === 0
    if (seen || (far > near * 1.6 && it.wait < 0)) {
      it.hidden = false
      it.cover = null
      enter(it, seen ? 'flee' : 'wait', 1)
    }
  },

  /** Flat and quite dead, hoping to be taken for a stone. */
  faint(it, w) {
    if (it.wait > 0) return
    if (it.trusts) join(it, w)
    else enter(it, 'flee')
  },

  /** She sits still. Nobody can resist that for long. */
  come(it, w) {
    const h = w.hero
    if (w.quiet < 0.4) return enter(it, 'wait', 0.6)
    const gap = h.x - it.x
    if (Math.abs(gap) < 25 && Math.abs(h.y - it.y) < 20) {
      it.trusting += 1
      if (it.trusting < 3) {
        // It leans on her, thinks about it, and leans again.
        it.wait = 0.55
        hop(it, it.x, it.y, 0.26, 3, Math.sign(gap) || 1)
        return
      }
      return meet(it, w)
    }
    if (it.wait > 0) return
    it.wait = 0.05 + 0.3 * speck(R(it.homeX), R(it.x), 84)
    if (Math.abs(gap) < side || !roll(it, w, Math.sign(gap), 0.3)) {
      hop(it, it.x, it.y, 0.3, 7)
      it.wait = 0.9
    }
  },

  /** Where she put it, it stays: a step, a lamp, a patch of night. */
  put(it, w) {
    if (w.quiet > 0.85 && distance(it, w.hero) < 160) join(it, w)
  },
}

function meet(it, w) {
  hop(it, it.x, it.y, 0.34, 15)
  sound(w, it, 'hop')
  if (!w.reduced) w.puff({ x: it.x, y: it.y - 14, vy: -30, count: 5, colors: [peach, cream], life: 0.7 })
  join(it, w)
}

function startle(it) {
  it.cover = null
  it.hidden = false
  it.move = null
  it.lift = 0
  enter(it, 'faint', 2.2)
}

const homeOf = (it) => (it.home.includes('/') ? it.home : it.land.id + '/' + it.home)

function findHole(it, w) {
  if (!it.home) return null
  const id = homeOf(it)
  return w.awake.find((one) => one.kind === cut && one.id === id && !one.filled) ?? null
}

function goHome(it, w, hole) {
  if (w.carried === it) {
    w.carried = null
    w.hero.carry = false
  }
  it.mode = 'leap'
  it.cover = null
  it.hidden = false
  it.hole = hole
  const far = Math.hypot(hole.x - it.x, hole.y - it.y)
  hop(it, hole.x, hole.y, 0.42 + far / 420, Math.max(16, 26 - (it.y - hole.y) / 5))
  // It has to come out the right way up.
  it.turn = (4 - it.move.way) % 4
  sound(w, it, 'hop')
}

function arrive(it, w) {
  const { hole } = it
  it.mode = 'home'
  w.keep(it)
  fill(hole, w, it.from)
  w.event ??= 'square'
}

function restHeld(it, holder) {
  ;[it.x, it.y] = holder.kind.seat(holder, it)
  it.mode = 'put'
}

export const kind = {
  returns: true,
  reach: 12,
  mark: (it, w) => (it.trusts || it.mode === 'home' || w.carried === it ? null : 'left'),
  // The key stands above her head, not before her face.
  sign: { y: -22 },

  start(it, w) {
    Object.assign(it, { turn: 0, count: 0, wait: 1, since: 0, depth: 0, lift: 0, travel: 0, way: 1 })
    Object.assign(it, { trusting: 0, trusts: false, hidden: false, cover: null, move: null, hole: null })
    Object.assign(it, { vx: 0, vy: 0, slipX: 0, slipY: 0, loose: 1, under: null, fall: 0, s: null })
    it.mode = w.kept(it) ? 'home' : 'wait'
  },

  step(it, w, dt) {
    if (it.mode === 'home') return
    const holder = it.land.state.holders?.get(it)
    if (holder) return restHeld(it, holder)
    it.loose += dt
    const ease = Math.max(0, 1 - dt * 16)
    it.slipX *= ease
    it.slipY *= ease
    work(it, w)
    if (it.mode === 'leap') {
      if (travel(it, w, dt)) arrive(it, w)
      return
    }
    if (it.trusts && it.home && w.ticks % 6 === 0) {
      const hole = findHole(it, w)
      if (hole && Math.hypot(hole.x - it.x, hole.y - it.y) < 104) return goHome(it, w, hole)
    }
    if (w.carried === it) {
      it.mode = 'put'
      it.move = null
      it.turn = 0
      return
    }
    it.wait -= dt
    it.since += dt
    it.depth += ((it.hidden && !it.cover && it.buried ? 11 : 0) - it.depth) * Math.min(1, dt * 9)
    if (it.depth < 0.3) it.depth = 0
    if (it.mode === 'follow') return follow(it, w, dt)
    if (it.mode === 'put') tumble(it, w, dt)
    if (it.move && !travel(it, w, dt)) return
    const h = w.hero
    // Somebody comes down right beside it.
    if (
      !it.trusts &&
      h.landing > 0.06 &&
      h.impact > 190 &&
      Math.abs(h.x - it.x) < 40 &&
      it.mode !== 'faint'
    )
      if (Math.abs(h.y - it.y) < 24 && h.ground !== it) return startle(it)
    moods[it.mode](it, w)
  },

  hear(it, w, { name, by }) {
    if (by === it || it.mode === 'home' || it.mode === 'leap' || w.carried === it) return
    if (loud.has(name) && it.mode !== 'put') {
      if (it.trusts) hop(it, it.x, it.y, 0.3, 9)
      else startle(it)
    } else if (name.startsWith('tune:') && !it.move && it.mode === 'wait') hop(it, it.x, it.y, 0.32, 9)
  },

  // Lying still it is as good as a stone: one square higher than the ground.
  box(it) {
    const still = !it.move && it.depth === 0 && (it.mode === 'put' || it.mode === 'wait')
    if (!still) return null
    return { left: R(it.x) - 8, right: R(it.x) + 8, top: R(it.y) - side, bottom: R(it.y), ledge: true }
  },

  // Those in line behind her do not ask to be lifted until she turns round to them.
  prompt(it, w) {
    if (!it.trusts || w.hero.sit || it.mode === 'home' || it.mode === 'leap') return null
    return it.mode === 'put' || (it.x - w.hero.x) * w.hero.dir > -10 ? 'Lift' : null
  },
  use: (it, w) => w.gear.tools.carry.lift(it),

  light(it) {
    const shine = shining[it.from]
    return shine && it.mode !== 'home'
      ? { x: it.x, y: it.y - 8, radius: shine.radius, hot: shine.hot }
      : null
  },

  paint(it, b, w, t) {
    if (it.mode === 'home') return
    const { x, y } = placeOf(it, w)
    works[it.from]?.under?.(it, b, w, t, x, y)
    show(it, b.ctx, x, y, w)
    works[it.from]?.over?.(it, b, w, t, x, y)
    const shine = shining[it.from]
    if (shine) emit(b.ctx, x, y - 8, shine.radius, shine.color, shine.power * (it.depth ? 0.4 : 1))
  },
}

function placeOf(it, w) {
  let x = R(it.x + it.slipX)
  const y = R(it.y + it.slipY)
  // Behind something it looks out now and then, on the side away from her.
  if (it.hidden && it.cover) {
    const out = it.cover.x < w.hero.x ? -1 : 1
    x = R(it.cover.x + out * (it.cover.w / 2 - (peeks(it, w) ? 2 : 9)))
  }
  return { x, y }
}
const peeks = (it, w) => (w.time + speck(R(it.homeX), 5) * 3) % 3.1 < 1

function show(it, ctx, x, y, w) {
  const { move } = it
  const half = span / 2
  if (it.depth > 0) {
    // Only the top of it, level with the ground, a pixel too high to be true.
    const deep = R(it.depth) - (peeks(it, w) ? 4 : 0)
    const image = viewOf(it.from, 0, 0)
    const cut = Math.max(2, side + 1 - deep)
    ctx.drawImage(image, 0, half - 9, span, cut, x - half, y - cut, span, cut)
    return
  }
  let turn = it.turn
  let tip = 0
  let dx = 0
  let dy = side / 2
  if (it.mode === 'follow' && !it.still) {
    const over = (it.travel / side) % 1
    tip = w.reduced ? 0 : Math.floor(over * 4)
    dy = side / 2 + [0, 2, 3, 2][tip]
    if (it.way < 0 && tip) {
      turn = (turn + 3) % 4
      tip = 4 - tip
    }
  } else if (move && !w.reduced && move.toX !== move.x) {
    const step = Math.min(3, Math.floor(move.u * 4))
    if (step) {
      const angle = (step / 4) * (Math.PI / 2)
      // The corner it turns over stays where it is on the ground.
      const c = Math.cos(angle) * 8
      const s = Math.sin(angle) * 8
      if (!move.high) dx = 8 - (c - s) - side * move.u
      dy = c + s
      tip = step
      if (!move.high) dx *= move.way
      if (move.way < 0) {
        turn = (turn + 3) % 4
        tip = 4 - step
      }
    }
  }
  const flat = it.mode === 'faint' ? 1 : 0
  ctx.drawImage(viewOf(it.from, turn, tip), R(x + dx) - half, R(y - dy) - half + flat)
  if (tip) return
  // The light catches its upper edge wherever it lies.
  ctx.fillStyle = rose
  ctx.fillRect(x - 7, y - side - 1 + flat, 13, 1)
}
