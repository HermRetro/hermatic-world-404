import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { warm, gold } from '@hermretro/hermatic-engine/rendering/batch'
import { brush, ink, plum, violet, rose, red, peach, cream } from '../../../brush.js'
import { emit } from '../../../lighting/lights.js'
import { speck } from '../paint/raster.js'
import { boxFits } from '../body.js'
import { colOf, rowOf } from '../tiles.js'
import { sizeOf } from '../text/write.js'
import { tumble } from './loads.js'
import { ride, board } from '../ride.js'

// Loose squares of the page. Each is a piece of some other place, goes on doing
// what it did there, is shy, and knows exactly where it belongs.
const side = 16
const R = Math.round

// What is on them. Fifteen drawings of sixteen by sixteen, kept as plain colours,
// so that a square can lie on any of its sides.
const faces = {
  ground(d) {
    d(ink, 0, 0, 16, 16)
    d('#3a3656', 0, 0, 16, 11)
    d(violet, 0, 0, 16, 6)
    d(rose, 0, 0, 16, 3)
    d(peach, 0, 0, 16, 1)
    d(peach, 2, 1, 5, 1)
    d(cream, 11, 0, 2, 1)
    d('#3a3656', 3, 3, 1, 5)
    d('#3a3656', 12, 3, 1, 4)
    d(ink, 0, 9, 4, 2)
    d(ink, 8, 10, 5, 1)
    d('#242644', 6, 12, 6, 3)
    d(violet, 6, 11, 5, 1)
  },
  grass(d) {
    d('#2b2a4d', 0, 0, 16, 16)
    d('#453b63', 0, 4, 16, 4)
    d(ink, 0, 13, 16, 3)
    d('#3a3656', 0, 11, 16, 3)
    d(rose, 0, 9, 16, 2)
    d(peach, 0, 8, 16, 1)
    for (const [x, h] of [
      [1, 4],
      [3, 6],
      [6, 3],
      [8, 5],
      [11, 7],
      [14, 4],
    ]) {
      d(red, x, 8 - h, 1, h)
      d(peach, x, 8 - h, 1, 1)
    }
    d(cream, 10, 1, 3, 2)
    d('#ed965b', 11, 2, 1, 1)
  },
  brick(d) {
    d('#463148', 0, 0, 16, 16)
    for (let j = 0; j < 4; j++) {
      const y = j * 4
      const cut = j % 2 ? 4 : 11
      d('#ad6059', 0, y, 16, 1)
      d('#714052', 0, y + 1, 16, 2)
      d('#191934', 0, y + 3, 16, 1)
      d('#191934', cut, y, 1, 4)
      d(peach, cut + 1, y, 3, 1)
    }
    d('#30243c', 12, 5, 4, 2)
  },
  water(d) {
    d('#2f7f97', 0, 0, 16, 16)
    d('#1f5a7d', 1, 0, 2, 16)
    d('#1f5a7d', 9, 0, 3, 16)
    for (const [x, y, h] of [
      [4, 0, 9],
      [6, 3, 13],
      [13, 0, 7],
      [14, 9, 7],
      [0, 6, 8],
    ])
      d('#5fb7c6', x, y, 1, h)
    d('#a5f3ee', 5, 0, 1, 5)
    d('#a5f3ee', 5, 9, 1, 6)
    d('#a5f3ee', 12, 4, 1, 6)
    d('#a5f3ee', 2, 11, 1, 4)
    d('#a5f3ee', 8, 1, 1, 3)
  },
  sea(d) {
    d('#1b3a63', 0, 0, 16, 16)
    d('#2f7f97', 0, 0, 16, 4)
    d('#a5f3ee', 0, 2, 5, 1)
    d('#a5f3ee', 9, 1, 4, 1)
    d('#5fb7c6', 6, 3, 3, 1)
    d('#2a5580', 2, 6, 5, 1)
    d('#2a5580', 10, 12, 4, 1)
    d('#ffb27e', 7, 9, 5, 2)
    d('#ffb27e', 8, 8, 3, 1)
    d('#d7774f', 5, 8, 1, 4)
    d('#d7774f', 6, 9, 1, 2)
    d(ink, 11, 9, 1, 1)
  },
  night(d) {
    d('#101537', 0, 0, 16, 16)
    d('#191f4b', 0, 9, 16, 7)
    d('#262a5e', 0, 13, 16, 3)
    for (let x = 0; x < 16; x += 2) {
      d('#191f4b', x, 8, 1, 1)
      d('#262a5e', x + 1, 12, 1, 1)
    }
    d(cream, 9, 2, 1, 5)
    d(cream, 7, 4, 5, 1)
    d('#93a7e0', 3, 9, 1, 1)
    d('#93a7e0', 13, 11, 1, 1)
    d(cream, 2, 2, 1, 1)
  },
  snow(d) {
    d('#3b4c7c', 0, 0, 16, 16)
    d('#54699c', 0, 7, 16, 5)
    d('#8ea6cf', 0, 11, 16, 5)
    d('#dbe8f6', 0, 12, 16, 3)
    d('#dbe8f6', 3, 11, 7, 1)
    d('#b4c7e4', 6, 14, 10, 2)
    for (const [x, y] of [
      [2, 2],
      [7, 4],
      [12, 1],
      [14, 6],
      [4, 8],
      [10, 8],
    ])
      d('#f5faff', x, y, x % 3 ? 1 : 2, 1)
  },
  window(d) {
    d('#6d3945', 0, 0, 16, 16)
    d(rose, 0, 0, 16, 2)
    d(peach, 0, 0, 16, 1)
    d(ink, 2, 3, 12, 11)
    d('#ffb45c', 3, 4, 10, 9)
    d('#ffe2a0', 3, 4, 4, 5)
    d('#ffcc87', 9, 4, 3, 4)
    d('#d7774f', 9, 10, 4, 3)
    d('#6d3945', 7, 4, 2, 9)
    d('#6d3945', 3, 8, 10, 1)
    d(rose, 1, 14, 14, 1)
  },
  fire(d) {
    d('#241a35', 0, 0, 16, 16)
    d('#3b2340', 2, 4, 12, 12)
    d(red, 3, 8, 10, 7)
    d(red, 5, 5, 3, 4)
    d(red, 10, 6, 2, 3)
    d('#ed965b', 4, 10, 8, 5)
    d('#ed965b', 6, 7, 2, 4)
    d(peach, 5, 11, 6, 4)
    d(cream, 7, 12, 3, 3)
    d(peach, 7, 9, 1, 3)
    d('#ed965b', 12, 3, 1, 1)
    d(peach, 3, 4, 1, 1)
    d('#6d3945', 2, 15, 12, 1)
  },
  coin(d) {
    d('#2d2447', 0, 0, 16, 16)
    d('#3a3056', 0, 0, 16, 5)
    d(ink, 5, 2, 6, 12)
    d(ink, 4, 4, 8, 8)
    d('#e9954c', 5, 4, 6, 8)
    d('#e9954c', 6, 3, 4, 10)
    d('#ffcf6d', 5, 4, 4, 7)
    d('#ffcf6d', 6, 3, 3, 9)
    d(cream, 6, 4, 1, 5)
    d('#a8554c', 8, 5, 1, 6)
  },
  wheat(d) {
    d('#5c3a52', 0, 0, 16, 16)
    d('#7c4a55', 0, 6, 16, 5)
    d('#3a2a44', 0, 14, 16, 2)
    for (const [x, y] of [
      [2, 3],
      [6, 1],
      [10, 4],
      [13, 2],
    ]) {
      d('#c37746', x, y, 1, 15 - y)
      d('#ffcc87', x - 1, y + 1, 1, 2)
      d('#ffcc87', x + 1, y, 1, 2)
      d('#e9a04f', x - 1, y + 4, 1, 2)
      d('#e9a04f', x + 1, y + 3, 1, 2)
      d(cream, x, y - 1, 1, 2)
    }
  },
  dusk(d) {
    d('#5a4069', 0, 0, 16, 16)
    d('#8d5270', 0, 4, 16, 4)
    d('#c96f6a', 0, 8, 16, 3)
    d('#f39a66', 0, 11, 16, 2)
    d('#ffdc94', 5, 7, 7, 6)
    d('#ffdc94', 6, 6, 5, 1)
    d('#c96f6a', 3, 10, 6, 1)
    d('#2b2a4d', 0, 13, 16, 3)
    d('#2b2a4d', 1, 11, 2, 2)
    d('#2b2a4d', 13, 10, 1, 3)
    d('#2b2a4d', 12, 12, 3, 1)
  },
  // A block of the big letters, like the one that is missing from the zero.
  gold(d) {
    d('#ffecad', 0, 0, 16, 16)
    d('#ffdc92', 1, 10, 14, 4)
    d('#fff9d6', 0, 0, 16, 1)
    d('#fff9d6', 0, 0, 1, 15)
    d('#fff9d6', 1, 1, 10, 1)
    d('#e9995c', 15, 1, 1, 14)
    d('#e9995c', 1, 14, 14, 1)
    d('#a8554c', 0, 15, 16, 1)
    d('#ffbf73', 7, 7, 4, 4)
    d('#fff9d6', 7, 11, 4, 1)
    d('#fff9d6', 3, 4, 2, 1)
    d('#ffbf73', 3, 12, 2, 1)
  },
  letter(d, sign) {
    d('#33304f', 0, 0, 16, 16)
    d(violet, 0, 0, 16, 1)
    d(violet, 0, 1, 1, 14)
    d('#242644', 0, 15, 16, 1)
    const { wide, rows } = sizeOf('bold').glyph(sign)
    const x = (16 - wide) >> 1
    const print = (tone, y) => {
      for (const [j, row] of rows.slice(0, 9).entries())
        for (const [i, one] of [...row].entries()) if (one === '#') d(tone, x + i, y + j, 1, 1)
    }
    print('#a8554c', 4)
    print('#ffdc92', 3)
  },
  // What a square is made of when its picture never arrived.
  blank(d) {
    d('#e9e4d4', 0, 0, 16, 16)
    d('#fffdf2', 0, 0, 16, 1)
    d('#fffdf2', 0, 0, 1, 16)
    d('#b9b4b0', 0, 15, 16, 1)
    d('#b9b4b0', 15, 1, 1, 15)
    d('#b06a6a', 4, 4, 1, 1)
    for (let i = 0; i < 7; i++) {
      d('#a45658', 4 + i, 4 + i, 2, 1)
      d('#a45658', 10 - i, 4 + i, 2, 1)
    }
  },
}
/** Every kind of place a square can come from; `letter:W` is a square with a W on it. */
export const kinds = Object.keys(faces)

const shining = {
  fire: { radius: 66, color: warm, hot: true, power: 0.9 },
  window: { radius: 52, color: gold, power: 0.75 },
  gold: { radius: 34, color: gold, power: 0.6 },
  coin: { radius: 24, color: gold, power: 0.35 },
  dusk: { radius: 30, color: warm, power: 0.4 },
}
// These are ground when they lie in ground of their own kind: only their top edge shows.
const earthy = new Set(['ground', 'grass', 'snow', 'wheat'])

const grids = new Map()
function gridOf(from) {
  let grid = grids.get(from)
  if (grid) return grid
  const [name, sign = '?'] = from.split(':')
  if (!faces[name]) throw Error('No square comes from ' + from + '. Try ' + kinds.join(', '))
  grid = new Array(side * side).fill(null)
  faces[name]((color, x, y, w, h) => {
    for (let j = Math.max(0, y); j < Math.min(side, y + h); j++)
      for (let i = Math.max(0, x); i < Math.min(side, x + w); i++) grid[j * side + i] = color
  }, sign)
  grids.set(from, grid)
  return grid
}

// Every position it can be seen in: four sides down, and between two of them
// three corners of the way over. `span` leaves room for a corner.
const span = 26
const views = new Map()
function viewOf(from, turn, tip, outlined = true) {
  const key = from + '/' + turn + '/' + tip + outlined
  let image = views.get(key)
  if (image) return image
  const grid = gridOf(from)
  image = canvas(span, span)
  const ctx = image.getContext('2d')
  const angle = (turn + tip / 4) * (Math.PI / 2)
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const edge = outlined ? 1 : 0
  for (let y = 0; y < span; y++)
    for (let x = 0; x < span; x++) {
      const px = x + 0.5 - span / 2
      const py = y + 0.5 - span / 2
      const u = Math.floor(px * c + py * s + side / 2 + 1e-6)
      const v = Math.floor(py * c - px * s + side / 2 + 1e-6)
      if (u < -edge || v < -edge || u >= side + edge || v >= side + edge) continue
      ctx.fillStyle = u < 0 || v < 0 || u >= side || v >= side ? ink : grid[v * side + u]
      ctx.fillRect(x, y, 1, 1)
    }
  views.set(key, image)
  return image
}

/**
 * Draws the piece itself, for a picture of what has come home, a shelf or a map.
 * `(x, y)` is its upper left corner.
 */
export function drawSquare(ctx, from, x, y) {
  ctx.drawImage(viewOf(from, 0, 0, false), R(x) - (span - side) / 2, R(y) - (span - side) / 2)
}

// ---- how it gets about ----

const fits = (w, it, x, y) => boxFits(w, it, x - 7, y - side, x + 7, y)
const onBoards = (w, x, y) => {
  for (let u = -7; u < 7; u += 3) if (w.plane.boards(x + u, y)) return true
  return w.boxes.some((b) => b.ledge && b.top === y && b.left < x + 7 && b.right > x - 7)
}

// Where it would come to rest near a height: up a step, down a small drop, or nowhere.
function groundAt(w, it, x, y, up = 20, down = 52) {
  // Beside an old trail there are no squares to ask.
  if (it.floor && !w.plane.landAt(x, y - 8)) return R(it.floor(x))
  for (let v = R(y) - up; v <= y + down; v++)
    if (fits(w, it, x, v) && (!fits(w, it, x, v + 1) || onBoards(w, x, v))) return v
  return null
}

function sound(w, it, name = 'roll', loud = 1) {
  w.noise(name, it.x, it.y - 8, { note: it.note, volume: loud })
}

/** Over one corner onto its next side, or up and over when there is a step. */
function roll(it, w, way, time) {
  const x = it.x + way * side
  const y = groundAt(w, it, x, it.y)
  if (y === null) return false
  const steep = Math.abs(y - it.y) > 7
  it.move = {
    x: it.x,
    y: it.y,
    toX: x,
    toY: y,
    u: 0,
    time: steep ? 0.34 : time,
    way,
    high: steep ? 13 : 0,
  }
  return true
}

function hop(it, toX, toY, time, high, way = Math.sign(toX - it.x) || 1) {
  it.move = { x: it.x, y: it.y, toX, toY, u: 0, time, way, high }
}

function travel(it, w, dt) {
  const { move } = it
  move.u = Math.min(1, move.u + dt / move.time)
  const { u } = move
  it.x = move.x + (move.toX - move.x) * u
  it.y = move.y + (move.toY - move.y) * u - move.high * 4 * u * (1 - u)
  if (u < 1) return false
  it.x = R(move.toX)
  it.y = R(move.toY)
  if (move.toX !== move.x) it.turn = (it.turn + move.way + 4) % 4
  it.move = null
  sound(w, it, move.high ? 'hop' : 'roll', move.high ? 0.8 : 0.5)
  if (move.high && !w.reduced) w.puff({ x: it.x, y: it.y - 1, vy: -10, spread: 14, count: 2, life: 0.4 })
  return true
}

// ---- those who follow her ----

// Every world has one line of them. They walk where she walked, so wherever she
// can go they can go too.
const lines = new WeakMap()
const lineOf = (w) => {
  if (!lines.has(w)) lines.set(w, { path: [], list: [], ticks: -1 })
  return lines.get(w)
}

function record(w) {
  const line = lineOf(w)
  if (line.ticks === w.ticks) return line
  line.ticks = w.ticks
  line.list = line.list.filter((it) => it.mode === 'follow' && !it.gone && it.asleep < 2)
  const { path } = line
  const h = w.hero
  const last = path.at(-1)
  const gone = last ? Math.hypot(h.x - last.x, h.y - last.y) : 0
  // Taken somewhere else at once: the line starts again where she is.
  if (gone > 160) path.length = 0
  if (last && gone < 2 && path.length) {
    last.steady = steady(h)
    return line
  }
  path.push({ x: h.x, y: h.y, s: (path.at(-1)?.s ?? 0) + gone, steady: steady(h) })
  if (path.length > 700) path.splice(0, 200)
  return line
}
// Ground that stays where it is. On a lift they would be left hanging.
const steady = (h) => !!h.ground && !h.ground.land && !h.ride && !h.swimming

function pointAt(path, s) {
  let a = 0
  let b = path.length - 1
  while (a < b) {
    const m = (a + b) >> 1
    if (path[m].s < s) a = m + 1
    else b = m
  }
  return a
}

function restOf(path, s) {
  const i = pointAt(path, s)
  for (let n = 0; n < path.length; n++) {
    if (path[i + n]?.steady) return path[i + n]
    if (path[i - n]?.steady) return path[i - n]
  }
  return null
}

// She has turned round to it. It waits to be lifted instead of slipping past her.
const faced = (it, h) =>
  it.still &&
  !it.perched &&
  (it.x - h.x) * h.dir > -10 &&
  Math.abs(it.x - h.x) < 70 &&
  Math.abs(it.y - h.y) < 20

const apart = 19
function follow(it, w, dt) {
  const { path, list } = record(w)
  const h = w.hero
  if (!path.length) return
  const place = list.indexOf(it)
  const end = path.at(-1).s
  const rest = restOf(path, end - apart * (place + 1))
  // Nowhere to wait: they ride on her head until there is ground again.
  const aboard = !rest || end - rest.s > 150 + apart * place
  it.s = Math.max(path[0].s, Math.min(end, it.s ?? end))
  const goal = faced(it, h) ? it.s : aboard ? end : rest.s
  const gap = goal - it.s
  const speed = Math.min(420, Math.max(60, Math.abs(gap) * 7))
  const step = Math.sign(gap) * Math.min(Math.abs(gap), speed * dt)
  it.s += step
  it.travel += Math.abs(step)
  const waiting = Math.abs(goal - it.s) < 0.5
  const at = path[pointAt(path, it.s)]
  if (Math.abs(step) > 0.05) it.way = at.x < it.x ? -1 : at.x > it.x ? 1 : it.way
  it.perched = aboard && waiting
  const before = list.slice(0, place)
  let lift = 0
  if (it.perched) lift = (h.low ? 19 : 33) + side * before.filter((one) => one.perched).length
  else if (waiting)
    lift = side * before.filter((one) => !one.perched && one.still && Math.abs(one.x - at.x) < 13).length
  it.still = waiting
  it.lift += (lift - it.lift) * Math.min(1, dt * 14)
  if (waiting && Math.abs(it.lift - lift) < 0.6) it.lift = lift
  const x = R(at.x)
  // A slope holds it by its upper corner.
  if (waiting && !aboard && (it.x !== x || it.floorY === undefined))
    it.floorY = groundAt(w, it, x, at.y, 6, 8) ?? at.y
  if (!waiting) it.floorY = undefined
  it.x = at.x
  it.y = (it.floorY ?? at.y) - it.lift
}

function join(it, w) {
  const line = record(w)
  it.mode = 'follow'
  it.trusts = true
  it.move = null
  // It goes to where she is and takes its place from there.
  it.s = line.path.at(-1).s
  it.lift = 0
  it.still = it.perched = false
  line.list.push(it)
}

// ---- what is on its mind ----

const loud = new Set(['thud', 'crack', 'roar', 'bell', 'knock', 'splash', 'pop', 'whistle'])
const near = 92

const distance = (it, h) => Math.hypot(h.x - it.x, h.y - 10 - (it.y - 8))

// Is the floor under it made of what it is made of itself?
function matches(it, w) {
  const land = w.plane.landAt(it.x, it.y + 8)
  if (!land) return !!it.floor && earthy.has(it.from)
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

// ---- home ----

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

const kind = {
  returns: true,
  reach: 12,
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
    // On an old trail there is no ground to set it down on.
    if (!w.plane.landAt(w.hero.x, w.hero.y - 8)) return null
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

// ---- what it goes on doing where it does not belong ----

// How far below it the ground is, looked up now and then.
function work(it, w) {
  if (it.from !== 'water' || w.ticks % 8 !== it.count % 8) return
  it.fall = 0
  if (it.move || it.floor || it.mode === 'follow') return
  while (it.fall < 160 && !w.plane.filled(R(it.x) - 5, R(it.y) + it.fall, R(it.y) + it.fall + 1))
    it.fall++
}

const works = {
  // It pours from its lower edge and makes a puddle, never a flood.
  water: {
    under(it, b, w, t, x, y) {
      if (it.move || it.mode === 'follow') return
      const foot = y + it.fall
      if (it.fall > 2) {
        b.d('#2f7f97', x - 7, y, 14, it.fall)
        b.d('#1f5a7d', x - 7, y, 2, it.fall)
        b.d('#1f5a7d', x + 1, y, 2, it.fall)
        for (const [n, u] of [-5, -3, -1, 4, 6].entries())
          for (let v = (R(t * 90) + n * 11) % 27; v < it.fall - 3; v += 27)
            b.d(n % 2 ? '#a5f3ee' : '#5fb7c6', x + u, y + v, 1, Math.min(9 + n * 2, it.fall - v))
        for (let n = 0; n < 7; n++)
          b.d(n % 3 ? '#a5f3ee' : cream, x - 9 + n * 3, foot - 3 - (R(t * 8 + n * 5) % 4), 2, 1)
      }
      const wide = 15 + R(1.5 * Math.sin(t * 1.4))
      b.d('#2f7f97', x - wide, foot - 1, 2 * wide, 2)
      b.d('#a5f3ee', x - wide + 3, foot - 1, 7, 1)
      b.d('#a5f3ee', x + 5 + R(2 * Math.sin(t)), foot - 1, 6, 1)
    },
  },
  // Around it, it is always midnight.
  night: {
    under(it, b, w, t, x, y) {
      const { ctx } = b
      for (const [r, alpha] of [
        [40, 0.22],
        [30, 0.3],
        [21, 0.4],
      ]) {
        ctx.globalAlpha = alpha
        b.disk('#0a0f2c', x, y - 8, r)
      }
      ctx.globalAlpha = 1
      for (let i = 0; i < 6; i++) {
        const u = R((speck(i, 1, 85) - 0.5) * 58)
        const v = R((speck(i, 2, 85) - 0.5) * 50)
        const bright = Math.sin(t * 0.9 + i * 2) > 0
        b.d(bright ? cream : '#93a7e0', x + u, y - 8 + v, 1, 1)
      }
    },
  },
  // Its flakes never leave the square; what falls out of it stays below in a heap.
  snow: {
    under(it, b, w, t, x, y) {
      if (it.move || it.mode === 'follow' || it.depth) return
      b.d('#8ea6cf', x - 13, y - 2, 26, 2)
      b.d('#dbe8f6', x - 11, y - 3, 22, 2)
    },
    over(it, b, w, t, x, y) {
      if (it.move || it.mode === 'follow' || it.depth) return
      for (let i = 0; i < 4; i++) {
        const v = (speck(i, 3, 86) + t * 0.16) % 1
        b.d('#f5faff', x - 7 + R(speck(i, 4, 86) * 13), y - 15 + R(v * 11), 1, 1)
      }
    },
  },
  fire: {
    over(it, b, w, t, x, y) {
      if (it.move || it.turn || it.depth) return
      const lean = Math.floor(t * 2.6) % 3
      b.d('#ed965b', x - 2 + lean, y - 11, 2, 3)
      b.d(peach, x - 2 + lean, y - 9, 2, 3)
      for (let i = 0; i < 3; i++) {
        const v = (speck(i, 6, 87) + t * 0.5) % 1
        b.d(v < 0.5 ? peach : '#ed965b', x - 5 + i * 5, y - 16 - R(v * 16), 1, 1)
      }
    },
  },
  // Somebody is still at home there.
  window: {
    over(it, b, w, t, x, y) {
      if (it.move || it.turn || it.depth) return
      const u = R(18 * Math.sin(t * 0.21))
      if (Math.abs(u) < 5) {
        b.d('#7a3a4c', x + u - 1, y - 9, 3, 3)
        b.d('#7a3a4c', x + u - 2, y - 6, 4, 3)
      }
    },
  },
}

const noteOf = (id = '') => Math.floor(speck(id.length, id.charCodeAt(id.length - 1) || 0, 88) * 5)

/**
 * A loose square of the page. It keeps away from whoever runs, hides behind things or in the
 * ground, plays dead when somebody lands beside it or something bangs, and comes to her when she
 * sits still (Down). From then on it follows her in a line, can be lifted with E and set down, and
 * leaps into its hole as soon as it comes near it: event 'square', kept in the save.
 *
 *   s: square({ id: 'moss-3', from: 'grass', home: 'gap-3' })
 *
 * - `id` is needed, `home` is the `id` of its `hole` (`'land/id'` in another land)
 * - `from` ground, grass, brick, water, sea, night, snow, window, fire, coin, wheat, dusk, gold, blank
 *   or `letter:W`. It goes on doing its work: water pours, night is dark, snow heaps up, fire and
 *   windows shine (fire is hot for `w.lit`), and any of them set down is a step of one square
 * - `roam` how far it potters about by itself, in pixels; with 0 it only hops where it is
 * - `tame` comes at once, without her sitting down
 * - `trust` signals or `(w, it) => bool`: until then it never comes, however still she sits
 * - `floor` `(x) => y` for a square beside an old trail, where there are no rooms
 * - `note` 0 to 4, its own note of the five
 */
export const square = (own) => ({
  kind,
  w: side,
  h: side,
  weight: 0.5,
  from: 'grass',
  roam: 40,
  note: noteOf(own.id),
  ...own,
  what: 'square:' + (own.from ?? 'grass'),
})

/** The loose square of a kind lying, waiting or carried near a place, or null: `squareAt(w, x, y, 'snow')`. */
export const squareAt = (w, x, y, from, reach = 26) =>
  w.awake.find(
    (it) =>
      it.kind === kind &&
      it.from === from &&
      it.mode !== 'home' &&
      Math.hypot(it.x - x, it.y - 8 - y) < reach,
  ) ?? null

// ---- holes ----

// What is behind the page. `u` and `v` are a pixel's place in a much wider picture.
const behind = {
  dusk(b, x, y, n, shift) {
    const { d, disk } = b
    d('#453b63', x, y, n, n)
    d('#8d5270', x, y + R(n * 0.3), n, n)
    d('#c96f6a', x, y + R(n * 0.52), n, n)
    d('#f39a66', x, y + R(n * 0.7), n, n)
    disk('#ffdc94', x + R(n * 0.55) + shift, y + R(n * 0.62), n * 0.27)
    d('#c96f6a', x + R(n * 0.2) + shift, y + R(n * 0.7), R(n * 0.45), 1)
    d('#2b2a4d', x, y + n - R(n * 0.16), n, n)
    d('#2b2a4d', x + R(n * 0.1) + R(shift * 1.6), y + n - R(n * 0.34), R(n * 0.16), n)
    d(cream, x + R(n * 0.16), y + 2, 1, 1)
  },
  stars(b, x, y, n, shift, t) {
    const { d } = b
    d('#0b1030', x, y, n, n)
    d('#161c48', x, y + (n >> 1), n, n)
    for (let i = 0; i < n * 0.6; i++) {
      const u = x + ((((R(speck(i, 1, 91) * 3 * n) + shift * (1 + (i % 2))) % n) + n) % n)
      const v = y + R(speck(i, 2, 91) * n)
      d(Math.sin(t * 0.8 + i * 2) > -0.4 ? cream : '#5b6cb0', u, v, 1, 1)
      if (i % 7 === 3) d(cream, u - 1, v, 3, 1)
      if (i % 7 === 3) d(cream, u, v - 1, 1, 3)
    }
  },
  sea(b, x, y, n, shift, t) {
    const { d } = b
    d('#8d5270', x, y, n, n)
    d('#f39a66', x, y + R(n * 0.24), n, n)
    d('#2f7f97', x, y + R(n * 0.42), n, n)
    d('#1b3a63', x, y + R(n * 0.66), n, n)
    for (let j = 0; j < n * 0.4; j += 2) {
      const u = R(speck(j, 1, 92) * n + shift + 2 * Math.sin(t * 0.8 + j))
      d(j % 4 ? '#5fb7c6' : '#a5f3ee', x + (((u % n) + n) % n), y + R(n * 0.46) + j, R(n * 0.22), 1)
    }
  },
  snow(b, x, y, n, shift, t) {
    const { d } = b
    d('#3b4c7c', x, y, n, n)
    d('#54699c', x, y + R(n * 0.4), n, n)
    d('#dbe8f6', x, y + R(n * 0.78), n, n)
    d('#1f2a50', x + R(n * 0.2) + shift, y + R(n * 0.4), R(n * 0.12), R(n * 0.42))
    d('#1f2a50', x + R(n * 0.14) + shift, y + R(n * 0.54), R(n * 0.26), R(n * 0.16))
    for (let i = 0; i < n * 0.4; i++) {
      const v = (speck(i, 5, 93) + t * 0.09) % 1
      d('#f5faff', x + R(speck(i, 6, 93) * (n - 1)), y + R(v * n * 0.8), 1, 1)
    }
  },
  // The bare page.
  page(b, x, y, n) {
    const { d } = b
    d('#e9e4d4', x, y, n, n)
    for (let j = 3; j < n - 2; j += 4)
      d('#b9b4b0', x + 2, y + j, R((n - 4) * (0.5 + speck(j, 7) / 2)), 1)
  },
  // A lit room nobody has found the door to.
  room(b, x, y, n, shift) {
    const { d } = b
    d('#5a2f3a', x, y, n, n)
    d('#8a4a45', x, y + 1, n, R(n * 0.66))
    for (let u = 0; u < n + 8; u += 5) d('#7a3f42', x + u + (shift % 5), y + 1, 1, R(n * 0.66))
    d('#3a2338', x, y + R(n * 0.76), n, n)
    d(rose, x, y + R(n * 0.76), n, 1)
    d(ink, x + R(n * 0.5) + shift, y, 1, R(n * 0.28))
    d('#ffcc87', x + R(n * 0.5) + shift - 2, y + R(n * 0.28), 5, 3)
    d(cream, x + R(n * 0.5) + shift - 1, y + R(n * 0.28) + 2, 3, 1)
  },
  // Something on the other side has found the hole too.
  eye(b, x, y, n, shift, t) {
    const { d } = b
    d('#0b1030', x, y, n, n)
    const wide = R(n * 0.36)
    const open = t % 5.3 < 0.22 ? 0 : R(n * 0.22)
    const [mx, my] = [x + (n >> 1), y + (n >> 1)]
    for (let v = -open; v <= open; v++) {
      const u = R(wide * Math.sqrt(1 - (v / (open + 1)) ** 2))
      d('#f3e6bf', mx - u, my + v, 2 * u, 1)
    }
    if (!open) return d('#5b6cb0', mx - wide, my, 2 * wide, 1)
    const look = Math.max(-1, Math.min(1, -shift / 2)) * R(wide * 0.45)
    d('#e9954c', mx + look - R(n * 0.1), my - R(n * 0.16), R(n * 0.2), R(n * 0.34))
    d(ink, mx + look - 1, my - R(n * 0.16), 2, R(n * 0.34))
  },
}
/** What can be seen through a hole. */
export const outlooks = Object.keys(behind)

/**
 * Paints the world behind the page into a window of `w` by `h` pixels: `outlook(b, 'dusk', x, y, 16)`.
 * `shift` moves it sideways as the eye does, `t` lets it live.
 */
export function outlook(b, view, x, y, w, h = w, shift = 0, t = 0) {
  const { ctx } = b
  const n = Math.max(w, h)
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  behind[view](b, x - ((n - w) >> 1), y - ((n - h) >> 1), n, shift, t)
  ctx.restore()
}
/** How far the picture behind a hole at `x` has moved, seen from where she stands. */
export const parallax = (w, x, n = side) => Math.max(-n / 3, Math.min(n / 3, R((x - w.hero.x) / 24)))

function fill(it, w, from) {
  it.filled = from
  it.at = w.time
  if (from) w.found.add('fits:' + it.id + ':' + from)
  if (it.keep) w.set(it.land, it.keep, true, true)
  w.call('square', it.x, it.y - it.size / 2, it, 200)
  if (w.reduced) return
  w.puff({
    x: it.x,
    y: it.y - it.size / 2,
    wide: it.size / 2,
    tall: it.size / 2,
    vy: -8,
    spread: 26,
    gravity: 20,
    count: 6 + it.size / 4,
    life: 0.9,
    colors: [peach, cream, '#ffd36e'],
  })
}

const cut = {
  layer: -4,
  start(it, w) {
    const prefix = 'fits:' + it.id + ':'
    const own = [...w.found].find((one) => one.startsWith(prefix))
    it.filled = own ? own.slice(prefix.length) : null
    it.at = -99
  },
  paint(it, b, w, t) {
    const { ctx } = b
    const n = it.size
    const x = R(it.x) - n / 2
    const y = R(it.y) - n
    if (it.filled && n === side) {
      drawSquare(ctx, it.filled, x, y)
      return seam(it, b, w, x, y, n)
    }
    if (it.filled) return seam(it, b, w, x, y, n)
    outlook(b, it.view, x, y, n, n, parallax(w, it.x, n), t)
    // The page is a pixel or two thick: dark above and to the left, lit below.
    b.d(ink, x, y, n, 2)
    b.d(ink, x, y, 2, n)
    b.d('#3a3656', x + 1, y + 1, n - 1, 1)
    b.d(rose, x + 1, y + n - 1, n - 1, 1)
    b.d(violet, x + n - 1, y + 2, 1, n - 3)
    if (it.view === 'dusk' || it.view === 'room' || it.view === 'page')
      emit(ctx, it.x, it.y - n / 2, n * 1.6, it.view === 'page' ? gold : warm, 0.4)
  },
}

// A thin line of gold runs once round it, and a little of it stays.
function seam(it, b, w, x, y, n) {
  const age = w.time - it.at
  b.d('#d9a24e', x + 1, y + n - 1, n - 2, 1)
  if (age > 2.4) return
  const total = 4 * n
  const end = Math.min(1, age / 0.9) * total
  const at = (i) =>
    i < n
      ? [x + i, y]
      : i < 2 * n
        ? [x + n - 1, y + i - n]
        : i < 3 * n
          ? [x + 3 * n - 1 - i, y + n - 1]
          : [x, y + 4 * n - 1 - i]
  for (let i = 0; i < end; i++) {
    if (age > 1.6 && i % 3 === 0) continue
    const [u, v] = at(i)
    b.d(end < total && i > end - 7 ? cream : '#ffd36e', u, v, 1, 1)
  }
  emit(
    b.ctx,
    x + n / 2,
    y + n / 2,
    n + 34 * Math.max(0, 1 - age / 2.4),
    gold,
    Math.max(0, 1 - age / 2.4),
  )
}

/**
 * The place a square is missing from: a clean cut through ground, wall or trunk with something
 * else behind it. It lies exactly on its square of the grid, so put its letter where the square
 * should be, or beside it and move it with `dx` and `dy` (16 is one square).
 *
 * - `id` what its square calls `home`
 * - `keep` a signal that is set for good once the square is back, to open or start something
 * - `view` dusk, stars, sea, snow, page, room or eye
 * - `size` in pixels, 16; a big square needs 80
 */
export const hole = ({ size = side, view = 'dusk', ...own }) => ({
  kind: cut,
  free: true,
  w: size,
  h: size,
  size,
  view,
  ...own,
})

// ---- the big ones ----

const large = 80

// A piece of a landmark nobody has painted yet: a wall with a lit window.
function wall(b) {
  const { d } = b
  d('#463148', 0, 0, large, large)
  for (let j = 0; j < 10; j++) {
    const y = j * 8
    d('#191934', 0, y + 7, large, 1)
    for (let i = 0; i < 6; i++) {
      const x = i * 16 - (j % 2 ? 8 : 0)
      const chance = speck(i, j, 95)
      if (chance < 0.2) d('#30243c', x, y, 15, 7)
      d(chance > 0.45 ? '#ad6059' : '#714052', x, y, 15, 1)
      d('#191934', x + 15, y, 1, 8)
    }
  }
  d(ink, 24, 20, 32, 42)
  d(rose, 25, 21, 30, 40)
  d(ink, 28, 24, 24, 34)
  d('#ffb45c', 29, 25, 22, 32)
  d('#ffe2a0', 29, 25, 9, 14)
  d('#ffcc87', 42, 25, 8, 12)
  d(rose, 39, 25, 2, 32)
  d(rose, 29, 40, 22, 2)
  d(peach, 22, 61, 36, 2)
  d(ink, 22, 63, 36, 1)
}

const bigArt = {
  w: large,
  h: large,
  seat: { y: large },
  stance: 'stand',
  oneway: true,
  clings: true,
  bore: null,
  word: 'Ride',
  layer: -1,
  run: 'tile-slide',
  stride: 48,
  arrive: (it) => (it.closing = 0),
  // Its way home, a stitch at a time.
  live(it, b, w) {
    if (it.done) return
    const { line } = it
    const from = Math.max(0, it.s - 260)
    for (let s = Math.ceil(from / 24) * 24; s < Math.min(line.length, it.s + 420); s += 24) {
      const { x, y } = line.at(s)
      if (Math.abs(x - it.x) < 40 && Math.abs(y - 40 - (it.y - 40)) < 40) continue
      const lit = !w.reduced && Math.floor(w.time * 2 - s / 24) % 6 === 0
      b.d(lit ? cream : '#d9a24e', x - 2, y - large / 2, 5, 1)
    }
  },
}
const rides = ride(bigArt)({}).kind

const heavy = {
  ...rides,
  always: true,
  start(it, w) {
    rides.start(it, w)
    it.closing = null
    it.done = w.kept(it)
    if (it.done) settleIn(it, w)
  },
  step(it, w, dt) {
    if (it.done) {
      ;[it.x, it.y] = [it.home.x, it.home.y]
      return
    }
    if (it.closing === null || it.trip?.phase === 'go') return rides.step(it, w, dt)
    // The last bit it does alone, once she has stepped off.
    const { x, y } = it.line.at(it.line.length)
    it.closing = Math.min(1, it.closing + dt / 0.8)
    const u = it.closing * it.closing
    it.x = x + (it.home.x - x) * u
    it.y = y + (it.home.y - y) * u
    if (it.closing < 1) return
    it.done = true
    w.keep(it)
    if (it.sets) w.set(it.land, it.sets, true, true)
    settleIn(it, w)
    w.shake = w.reduced ? 0 : 0.25
    w.call('thud', it.x, it.y, it, 320)
    fill(it, w, null)
    w.event ??= 'square'
  },
  box(it) {
    if (it.trip || it.done || it.closing !== null) return null
    return { left: R(it.x) - 40, right: R(it.x) + 40, top: R(it.y) - large, bottom: R(it.y) }
  },
  prompt: (it, w) => (!it.trip && !it.done && w.hero.ground === it ? 'Ride' : null),
  use: (it, w, h) => board(it, w, h, 0),
  paint(it, b, w) {
    const x = R(it.x) - 40
    const y = R(it.y) - large
    if (!it.image) {
      it.image = canvas(large, large)
      ;(it.face ?? wall)(brush(it.image.getContext('2d')), large, large)
    }
    if (!it.done) b.d(ink, x - 2, y - 2, large + 4, large + 4)
    b.ctx.drawImage(it.image, x, y)
    if (it.done) return seam(it, b, w, x, y, large)
    b.d(peach, x, y, large, 1)
    b.d(cream, x + 6, y, 14, 1)
    // Cut clean on every side: the page itself shows along the edge.
    b.d('#e9e4d4', x - 1, y + 3, 1, large - 4)
    b.d('#b9b4b0', x + large, y + 3, 1, large - 4)
    emit(b.ctx, it.x, it.y - 40, 64, gold, 0.45)
  },
}

function settleIn(it, w) {
  for (const part of it.parts) w.remove(part)
  it.at ??= -99
  it.x = it.home.x
  it.y = it.home.y
}

/**
 * One of the big squares, five by five, cut out of a landmark. It stands heavily where it fell and
 * can be climbed or stood on. With E she rides on it, and it slides back to where it was cut from,
 * straight through everything between, for good.
 *
 *   b: big({ id: 'lighthouse', to: { trail: '', x: 9310 }, home: { x: 9344, y: 180 } })
 *
 * - `to` how it travels, written as for every ride (see ride.js): the last place is where she steps off
 * - `home` `{ x, y }`, the middle of the lower edge of the hole in the landmark, in world pixels
 * - `face(b, w, h)` paints its 80 by 80 pixels; `(0, 0)` is the upper left corner
 * - `sets` a signal kept once it is home
 */
export const big = (own) => ({ kind: heavy, w: large, h: large, size: large, ...own })
