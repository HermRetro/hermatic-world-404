import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, cream, ink, peach } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { size } from '../../tiles.js'
import { act } from '../../stance.js'
import { depart, giveUp, uprightness } from './flight.js'
import { faceOf, within } from './great-hole.js'
import { fill, outlook, seam } from './hole.js'
import { complete, listed } from './listed.js'
import { moonrise } from './moonrise.js'
import { prompts } from '../../../words.js'

const R = Math.round
const large = 80
// A hand above its place.
const hover = 10

function pictureOf(it) {
  if (it.image) return it.image
  if (!it.face) return (it.image = faceOf(it))
  it.image = canvas(large, large)
  it.face(brush(it.image.getContext('2d')), large, large)
  return it.image
}

// The corner that stayed behind in the landmark. Out of the dark in it an eye follows her.
function corner(it, b, w, x, y, t) {
  const [col, row] = it.gap
  const [u, v] = [x + col * size, y + row * size]
  outlook(
    b,
    'eye',
    u,
    v,
    size,
    size,
    Math.max(-4, Math.min(4, R((w.hero.x - it.x) / 30))),
    w.reduced ? 0 : t,
  )
  b.d(ink, u, v, size, 2)
  b.d(ink, u, v, 2, size)
}

function piece(it, b, w, x, y, t) {
  const { ctx } = b
  ctx.drawImage(pictureOf(it), x, y)
  b.d(ink, x, y, large, 2)
  b.d(ink, x, y + large - 2, large, 2)
  b.d(ink, x, y, 2, large)
  b.d(ink, x + large - 2, y, 2, large)
  // The light comes from above, also when it hangs head down.
  const rim = it.turned && uprightness(it) < 0 ? large - 3 : 2
  b.d(peach, x + 2, y + rim, large - 4, 1)
  b.d(cream, x + 8, y + rim, 14, 1)
  corner(it, b, w, x, y, t)
}

// Its way home, a stitch at a time, for as far as anybody can see.
function stitches(it, b, w) {
  const { line } = it
  for (let s = Math.ceil(it.s / 24) * 24 + 48; s < Math.min(line.length, it.s + 440); s += 24) {
    const { x, y } = line.at(s)
    const lit = !w.reduced && Math.floor(w.time * 2 - s / 24) % 6 === 0
    b.d(lit ? cream : '#d9a24e', R(x) - 2, R(y), 5, 1)
  }
}

const heavy = {
  always: true,
  layer: -5,
  reach: 14,

  start(it, w) {
    if (it.art) {
      const { home, to, speed, off, gap, sets, picture } = listed(w, 'great', it.art)
      complete(it, { home, to, speed, off, gap, sets, picture })
    }
    giveUp(it, w, w.hero ?? {})
    it.done = w.kept(it)
    it.at = -99
    it.jolt = it.over = 0
    it.trip = it.rise = null
    it.x = it.homeX
    it.y = it.homeY - hover
    if (it.done && it.home) Object.assign(it, { x: it.home.x, y: it.home.y })
    it.arrive = (world) => arrive(it, world)
  },

  step(it, w, dt) {
    it.jolt = Math.max(0, it.jolt - dt)
    if (it.rise) moonrise(it, w, dt)
    // Taken away from it by something else, she finds it where it lay.
    else if (it.trip && w.hero.ride !== it.trip) giveUp(it, w, w.hero)
  },

  box(it) {
    if (it.trip || it.done) return null
    return { left: R(it.x) - 40, right: R(it.x) + 40, top: R(it.y) - large, bottom: R(it.y) }
  },

  mark: (it) => (it.trip || it.done ? null : 'left'),
  prompt: (it) => (it.trip || it.done ? null : prompts.sitOnIt),
  wants: (it, w) => heavy.prompt(it),
  use(it, w, h) {
    if (w.meets(it)) return depart(it, w, h)
    it.jolt = 0.3
    act(h, 'startle')
    w.noise('knock', it.x, it.y)
    return 'locked'
  },

  light: (it) => (it.done && !it.rise ? null : { x: it.x, y: it.y - 40, radius: 64, hot: false }),

  paint(it, b, w, t) {
    if (it.done && !it.rise) return resting(it, b, w)
    if (it.rise?.up > 0) return moonrise.paint(it, b, w)
    const still = w.reduced || it.trip || w.hero.ground === it
    const shake = it.jolt > 0 && !w.reduced ? (Math.floor(it.jolt * 20) % 2 ? 1 : -1) : 0
    const x = R(it.x) - 40 + shake
    const y = R(it.y) - large + (still ? 0 : R(1.4 * Math.sin(t * 1.3)))
    const { ctx } = b
    if (!it.trip) shadow(it, b)
    else if (it.line) stitches(it, b, w)
    const up = it.turned ? uprightness(it) : 1
    if (up > 0.98) piece(it, b, w, x, y, t)
    else {
      // Turning over it is seen from its edge for a moment.
      ctx.save()
      ctx.translate(x, y + 40)
      ctx.scale(1, Math.abs(up) < 0.05 ? 0.05 : up)
      piece(it, b, w, 0, -40, t)
      ctx.restore()
    }
    emit(ctx, it.x, it.y - 40, 64, gold, 0.4)
  },
}

function shadow(it, b) {
  const { ctx } = b
  // Head down it throws its shadow on the ceiling it hangs from.
  const floor = R(it.homeY) - (it.turned ? large + 2 * hover + 2 : 0)
  if (Math.abs(it.y + hover - floor) > 2 || Math.abs(it.x - it.homeX) > 2) return
  ctx.save()
  ctx.globalAlpha = 0.4
  b.d(ink, R(it.x) - 34, floor, 68, 2)
  b.d(ink, R(it.x) - 26, floor + 2, 52, 1)
  ctx.restore()
}

// One that knows a place of its own closes it itself. The eight leave that to their holes.
function resting(it, b, w) {
  if (!it.own) return
  const [x, y] = [R(it.x) - 40, R(it.y) - large]
  if (it.face) b.ctx.drawImage(pictureOf(it), x, y)
  else within(b.ctx, it.gap, x, y, () => b.ctx.drawImage(pictureOf(it), x, y))
  if (w.time - it.at < 2.4) seam(it, b, w, x, y, large)
}

const near = (one, it) => Math.abs(one.x - it.x) < 8 && Math.abs(one.y - it.y) < 8

function arrive(it, w) {
  if (it.rounds) {
    Object.assign(it, it.rest)
    it.jolt = 0.3
    w.noise('settle', it.x, it.y)
    return
  }
  it.done = true
  it.at = w.time
  if (it.home) Object.assign(it, it.home)
  w.keep(it)
  if (it.sets) w.set(it.land, it.sets, true, true)
  // The hole its land has cut for it is closed now.
  const hole = it.own && w.awake.find((one) => one.kind.hole && one.size === large && near(one, it))
  if (hole && !hole.filled) fill(hole, w, 'big')
  w.event ??= 'square'
  w.shake = w.reduced ? 0 : 0.25
  w.noise('great-home', it.x, it.y - 40)
  w.call('thud', it.x, it.y, it, 420)
  if (!it.home) it.rise = { up: 0, spent: 0 }
  if (w.reduced) return
  const dust = { wide: 40, tall: 40, vy: -10, spread: 40, gravity: 30, life: 1.2 }
  w.puff({ x: it.x, y: it.y - 40, ...dust, count: 26, colors: [peach, cream, '#ffd36e'] })
}

/**
 * One of the eight great squares, five by five, cut out of a landmark of the old road. It floats a hand
 * above its place and an eye in its missing corner follows her. With E she sits down on it and it goes
 * home along its line, behind the furniture of every room, seen by whoever is near, who hears 'square'.
 * After a second E takes her to the last stretch at once. Once home it stays there: event 'square'.
 *
 *   b: big({ art: 'seam' })
 *
 * - `art` which of the eight, by its land. That gives its picture, its way, its speed, its hole and its
 *   signal, see `w.squares`. Every one of the following replaces what the list says
 * - `to` the way, as `[x, y]` in world pixels of its middle; `home` `{ x, y }` the middle of the lower edge of
 *   the hole; `speed` in open sky or rock, past rooms it is never faster than 620; `sets` a signal for good
 * - `off` `{ x, y }` or `{ x, trail }`, where she steps down; otherwise the first ground below
 * - `face(b, w, h)` paints 80 by 80 pixels, `gap` `[column, row]` of the corner that is missing
 * - `when` signals it waits for: until then it only jolts under her hand
 * - `round` `{ until, to }`: until those signals are on it flies this round and brings her back
 * - `turned` it hangs upside down, she below it, and turns over at the last corner but one
 *
 * A land may move it before the ride by writing `it.x` and `it.y`. It sets off from wherever it is.
 */
export function big({ art = null, ...own }) {
  if (!art && !own.face) throw Error('A great square without a name needs a face')
  const plain = art ? {} : { gap: [4, 0], speed: 900 }
  return { kind: heavy, w: large, h: large, id: 'big', art, own: !!own.home, ...plain, ...own }
}
