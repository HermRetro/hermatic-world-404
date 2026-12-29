import { ink, peach, cream } from '../../../../art/brush.js'
import { wayOf } from '../../keys.js'
import { sheet, shelf } from '../movers/machinery.js'
import { toward } from '../../numbers.js'
import { beam, turnBeam } from './beam.js'
import { degreesOf } from './ray.js'
import { follow, inHand, owns, takeOut } from './hand.js'
import { prompts } from '../../../words.js'

const R = Math.round
// Her own, or the one that somebody has lent her.
const hasLens = (it, w) => owns(w, it, ['item:lens', w.agreed.lens])
const sweep = 0.35
// Lamps reach a little farther than their radius says; so far a lens still gathers them.
const gathers = 1.125

const eyeOf = (it) => ({ x: R(it.x), y: R(it.y) - it.eye })
const settled = (it) => it.angle === it.aims[it.notch].degrees

// Any lamp whose light reaches the ring. Not another lens: two of them would keep each other alight.
function lampNear(it, w) {
  const { x, y } = eyeOf(it)
  return w.lights.some((l) => !l.beam && Math.hypot(l.x - x, l.y - y) <= l.radius * gathers)
}

function lit(it, w) {
  if (!it.glass || !w.meets(it)) return false
  if (it.light === 'sky' || lampNear(it, w)) it.fed = w.time
  // A lamp at the very edge of its reach must not make it flutter.
  return w.time - it.fed < 0.15
}

function signals(it, w, on) {
  for (const [n, { sets }] of it.aims.entries())
    if (sets) announce(it, w, sets, on && settled(it) && n === it.notch)
  if (it.sets) announce(it, w, it.sets, on)
}
function announce(it, w, name, on) {
  if (!!w.on(it.land, name) === on || (!on && it.keep)) return
  w.set(it.land, name, on, it.keep)
}

function turnTo(it, w, notch) {
  if (notch === it.notch || notch < 0 || notch >= it.aims.length) return
  it.notch = notch
  it.pace = Math.abs(it.aims[notch].degrees - it.angle) / sweep
  w.noise('lens-ratchet', it.x, it.y - it.eye)
}

// Held, Up and Down turn it from one notch to the next. A short press goes on by one, round and round.
function handle(it, w, h, input, dt) {
  const { hold } = h
  const side = wayOf(input)
  if (!side) hold.still = true
  hold.wait -= dt
  const way = Number(!!input.down) - Number(!!input.up)
  if (way && hold.wait <= 0 && settled(it)) {
    turnTo(it, w, it.notch + way)
    hold.wait = 0.25
    hold.used = true
  }
  hold.turn = it.angle / 90
  if (input.holdUse && !input.jump && !(side && hold.still) && (h.swimming || w.footing(h))) return
  h.hold = null
  if (!input.holdUse && !hold.used) turnTo(it, w, (it.notch + 1) % it.aims.length)
}

const lensRings = {
  touchedBy: { lens: true },
  always: true,
  stands: true,
  reach: 16,
  layer: -1,
  mark: (it) => (it.glass ? null : 'left'),
  start(it, w) {
    it.host = it.shows = null
    it.glass = !!it.keepGlass && w.kept(it)
    it.notch = it.first
    it.angle = it.aims[it.first].degrees
    it.pace = 0
    it.looked = it.fed = it.lately = -9
    it.shaft = w.add(it.land, beam({ ...it.shines, ...eyeOf(it), of: it, aim: it.angle }))
  },
  prompt(it, w) {
    if (!it.glass) return hasLens(it, w) ? prompts.setLens : prompts.look
    if (it.aims.length > 1) return prompts.turn
    return it.loose ? prompts.takeLens : null
  },
  use(it, w, h) {
    if (!it.glass) {
      if (!hasLens(it, w)) {
        it.looked = w.time
        w.noise('lens-tap', it.x, it.y - it.eye)
        return 'locked'
      }
      takeOut(it, w, 'lens', 0.5)
      it.glass = true
      it.lately = w.time
      if (it.keepGlass) w.keep(it)
      w.noise('lens-click', it.x, it.y - it.eye)
      return 'operate'
    }
    if (it.aims.length > 1) {
      h.vx = 0
      h.hold = {
        kind: 'lens',
        stance: 'crank',
        turn: 0,
        wait: 0,
        still: false,
        used: false,
        step: (her, input, dt) => handle(it, w, her, input, dt),
      }
      return 'operate'
    }
    takeOut(it, w, 'lens', 0.5)
    it.glass = false
    w.found.delete(it.id)
    w.noise('lens-click', it.x, it.y - it.eye)
    return 'operate'
  },
  step(it, w, dt) {
    follow(it, w)
    const goal = it.aims[it.notch].degrees
    if (it.angle !== goal) it.angle = w.reduced ? goal : toward(it.angle, goal, it.pace * dt)
    const { shaft } = it
    const { x, y } = eyeOf(it)
    turnBeam(shaft, x, y, it.angle, !settled(it))
    const on = lit(it, w)
    if (on && !shaft.on) w.noise('beam-chime', x, y)
    shaft.on = on
    signals(it, w, on)
  },
  paint(it, b, w) {
    if (it.look !== 'bare') stand(it.eye)(b.ctx, R(it.x) - 13, R(it.y) - it.eye - 13)
    const { x, y } = eyeOf(it)
    hoop(b, x, y, it, w)
  },
  near: inHand,
}
/** @type {any} */
const kind = { ...lensRings, wants: lensRings.prompt }

// Three feet and a stem.
const stand = shelf((eye) =>
  sheet(27, eye + 13, (b) => {
    const foot = eye + 13
    b.d(ink, 11, 22, 5, foot - 27)
    b.d('#9b4c40', 12, 22, 3, foot - 27)
    b.d('#ef9954', 12, 22, 1, foot - 27)
    b.d(ink, 9, foot - 9, 9, 4)
    b.d('#c9744c', 10, foot - 8, 7, 2)
    b.d(peach, 10, foot - 8, 5, 1)
    for (const side of [-1, 1]) {
      b.line(ink, 13 + side * 3, foot - 7, 13 + side * 10, foot - 3, 3)
      b.line('#c9744c', 13 + side * 3, foot - 6, 13 + side * 10, foot - 2, 1)
      b.d(ink, 12 + side * 10, foot - 2, 4, 2)
    }
    b.d(ink, 12, foot - 5, 3, 5)
    b.d('#9b4c40', 13, foot - 5, 1, 4)
  }),
)

// The ring, 18 px wide, seen from the front. A pointer on its rim says where its light would go.
function hoop(b, x, y, it, w) {
  const a = (it.angle * Math.PI) / 180
  const [dx, dy] = [Math.cos(a), Math.sin(a)]
  b.d(ink, x + R(dx * 11) - 2, y + R(dy * 11) - 2, 5, 5)
  b.d(peach, x + R(dx * 11) - 1, y + R(dy * 11) - 1, 3, 3)
  b.d(ink, x + R(dx * 14) - 1, y + R(dy * 14) - 1, 3, 3)
  b.d(cream, x + R(dx * 14), y + R(dy * 14))
  for (const [u, v, tone] of rim) b.d(tone, x + u, y + v)
  if (it.glass) {
    const shining = it.shaft?.level > 0.5
    b.disk(shining ? '#ffdf85' : '#3d6a86', x, y, 6)
    b.disk(shining ? '#fff3bb' : '#4c7691', x - 1, y - 1, 4)
    b.d(shining ? '#ffffff' : '#97f5e7', x - 4, y - 3, 1, 4)
    b.d(shining ? '#ffffff' : '#97f5e7', x - 3, y - 5, 3, 1)
    return
  }
  // Nothing in it but a dull gleam on its inner edge. Looked through, the gleam runs once round, just
  // where the glass would sit.
  const age = w.time - it.looked
  b.d('#ef9954', x - 5, y - 4, 1, 3)
  if (age > 0.9) return
  const seen = w.reduced ? 16 : R((age / 0.9) * 16)
  for (let n = 0; n < seen; n++) {
    const q = -2.4 + (n / 16) * Math.PI * 2
    b.d('#97f5e7', x + R(5 * Math.cos(q)), y + R(5 * Math.sin(q)))
  }
}
const rim = []
for (let v = -10; v <= 10; v++)
  for (let u = -10; u <= 10; u++) {
    const far = Math.hypot(u, v)
    if (far > 9.6 || far < 6) continue
    const edge = far > 8.6 || far < 6.6
    rim.push([u, v, edge ? ink : u + v < -5 ? cream : u + v < 5 ? '#ef9954' : '#9b4c40'])
  }

/**
 * An empty brass ring on three feet. With `item:lens`, or a glass that was lent to her, she sets a
 * lens in it: the light that reaches it goes on as a beam. She keeps hers, the ring keeps its own.
 *
 * - `aim` where to: 'left', 'right', 'up', 'down', degrees (0 right, 90 down) or `[dx, dy]` in squares.
 *   Or `turns`, a list of these from top to bottom: holding E she turns it with Up and Down, a short
 *   press goes on by one. An entry may be `{ aim, sets }`, a signal for just that notch
 * - `first` the notch it stands at in the beginning
 * - `light` 'lamp' (the default): some lamp or fire must reach the ring; 'sky': the evening itself, then
 *   say with `when` at what hour or weather
 * - `wide` of the beam in pixels, `long` in squares, `stops`, `rock`, `tone` as for `beam`
 * - `sets` on while a beam comes out of it; `keep` once is enough for good
 * - `keepGlass` false: forgets the lens with the save. `loose`: she may take the lens out again
 * - `eye` how high its middle is over its foot. 32 is the line of a square two rows up
 * - `look` 'stand', or 'bare' for the end of an arm (`eye` is 0 then); `on`, `at` as for `keyhole`
 *
 * @param {Record<string, any>} [options]
 */
export function lensRing({
  aim = 'right',
  turns = [aim],
  first = 0,
  light = 'lamp',
  sets,
  keep = false,
  keepGlass = true,
  look = 'stand',
  eye = look === 'bare' ? 0 : 32,
  wide = 24,
  long = 100,
  stops,
  rock,
  tone = light === 'sky' ? 'evening' : 'lamp',
  ...more
} = {}) {
  const aims = turns.map((one) => (one?.aim === undefined ? { aim: one } : one))
  return {
    kind,
    aims: aims.map(({ aim: to, sets: tells }) => ({ degrees: degreesOf(to), sets: tells })),
    first,
    light,
    sets,
    keep,
    keepGlass,
    eye,
    look,
    shines: { wide, long, stops, rock, tone },
    w: 20,
    h: eye + 10,
    ...(look === 'bare' && { free: true }),
    ...more,
  }
}
