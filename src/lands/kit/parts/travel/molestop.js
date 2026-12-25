import { ink, plum, violet, rose, red, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { widen } from '../rides/ride.js'
import * as art from '../rides/art.js'
import { brass, iron, wood } from '../rides/art.js'
import { openAt, track } from '../rides/path.js'
import { boardsOf, lay, standOn } from './deck.js'
import { rails } from '../rides/rails.js'
import { lined } from '../rides/way.js'
import { foresee } from './burrow.js'
import { attend, entry, send } from './car.js'
import { pinned } from './choose.js'
import { choices } from './stops.js'
import { moleCart } from './molecart.js'
import { prompts } from '../../../words.js'

const R = Math.round
// Where the parts stand, in pixels from the middle of the platform towards the hole.
const seat = 12
const post = -20
const lantern = -42
const buffer = -56
const [left, right] = [-66, 48]
const hole = 88
// So long after the bell the cart can be heard, and so long until it comes.
const answer = 1.1

const stub = { bore: { w: 60, h: 62, open: true }, bare: false, track: rails }

/** From the seat through the hole and on through real earth: level into a rock face, or down under open ground. */
function tunnel(it, w) {
  const { side } = it
  const [x, y] = [it.x + side * seat, it.y]
  const at = (dx, dy, bend) => ({ x: x + side * dx, y: y + dy, bend })
  const wall = [130, 180, 230].every((dx) => !openAt(w, x + side * dx, y - 20))
  const down = wall ? 0 : 76
  // Water or a cave behind the hill: the dug part ends with a square of earth before it.
  // Neither may it lie in a narrow shaft and end only beyond that.
  const buried = (dx) =>
    [0, 16, 32, 48].every((more) => !openAt(w, x + side * (dx + more), y + down - 20))
  const end = [350, 330, 310, 290].find(buried) ?? 270
  if (wall) return [at(0, 0), at(end, 0)]
  return [at(0, 0), at(96, 0, 40), at(226, 76, 50), at(end, 76)]
}

const kind = {
  net: 'moles',
  mark: () => 'stop',
  layer: -2,
  shaded: true,
  reach: 30,
  sign: { x: 0, y: -14 },
  box: boardsOf,
  start(it, w) {
    lay(it, w, left, right)
    for (const part of it.parts ?? []) w.remove(part)
    Object.assign(it, { car: null, known: false, rung: -9, due: null })
    it.points = tunnel(it, w)
    // The dug part is drawn like that of any ride, only that nothing but the cart ever runs on it.
    Object.assign(it, { art: stub, line: track(it.points), halts: [], trip: null, bound: null, s: 0 })
    widen(it.land, it.line)
    const { line } = it
    const area = { w: line.right - line.left + 200, h: line.bottom - line.top + 200, free: true }
    const { back } = lined(stub, it, w)
    it.parts = [w.add(it.land, { kind: back, x: (line.left + line.right) / 2, y: line.bottom, ...area })]
  },
  prompt: (it) => (it.car || it.due !== null ? null : prompts.ring),
  wants: (it) => kind.prompt(it),
  use(it, w) {
    entry(it, w)
    it.rung = w.time
    it.due = answer
    w.call('bell', it.x + it.side * post, it.y - 40, it)
    return 'operate'
  },
  step(it, w, dt) {
    attend(it, w)
    if (it.due === null) return
    if (it.due === answer) w.noise('rumble', it.x + it.side * 200, it.y)
    it.due -= dt
    if (it.due > 0) return
    it.due = null
    send(moleCart, it, w)
  },
  light: (it) => ({ x: it.x + it.side * (lantern + 9), y: it.y - 46, radius: 74 }),
  paint(it, b, w) {
    const { side } = it
    const [x, y] = [R(it.x), R(it.y)]
    const at = (dx) => x + side * dx
    if (it.car) foresee()
    portal(b, at(hole), y, side)
    // A bent pole, with the lamp on the side of the platform.
    const pole = at(lantern)
    art.beam(b, pole, y - 58, y, 5)
    b.line(ink, pole, y - 58, pole + side * 4, y - 64, 4)
    b.line(ink, pole + side * 4, y - 64, pole + side * 10, y - 63, 4)
    b.line(wood.light, pole, y - 58, pole + side * 4, y - 64, 2)
    b.line(wood.light, pole + side * 4, y - 64, pole + side * 10, y - 63, 2)
    art.lamp(b, pole + side * 9, y - 58)
    emit(b.ctx, pole + side * 9, y - 46, 70, undefined, 0.8)
    board(it, b, w, at(post), y)
    stop(b, at(buffer), y, side)
  },
  // The planks and the near half of the hill are before her and the cart.
  near(it, b) {
    const { side } = it
    const [x, y] = [R(it.x), R(it.y)]
    standOn(b, it)
    art.boards(b, x + (side > 0 ? left : -right), y + 1, right - left, 5)
    for (const u of [-40, -4, 36]) {
      b.d(ink, x + u - 1, y + 6, 6, 5)
      b.d(wood.dark, x + u, y + 6, 4, 4)
    }
    hill(b, x + side * hole, y, side)
  },
}

// The post with the bell on a string and the pictures of all the places she knows.
function board(it, b, w, x, y) {
  const { side } = it
  art.beam(b, x, y - 94, y, 5)
  // They hang towards the hole, over her head, three in a row at most.
  const here = entry(it, w)
  const across = Math.min(3, choices(w, here).length + 1)
  const wide = across * 28
  const from = side > 0 ? x - 4 : x + 5 - wide
  pinned(b, here, w, from, y - 90, across)
  b.d(ink, from - 4, y - 95, wide + 4, 4)
  b.d(wood.light, from - 3, y - 94, wide + 2, 2)
  b.d(peach, from - 3, y - 94, wide + 2, 1)
  const since = w.time - it.rung
  const swing = w.reduced || since > 2 ? 0 : Math.sin(since * 13) * 4 * (1 - since / 2)
  const u = x + side * 9
  b.line(ink, x, y - 27, u, y - 27, 3)
  b.d(ink, u - 1, y - 26, 2, 4)
  art.bell(b, u, y - 13, swing, 8)
  b.d('#d48a59', R(u + swing * 1.2), y - 11, 1, 6)
  b.d(peach, R(u + swing * 1.2) - 1, y - 5, 3, 2)
}

function stop(b, x, y, side) {
  b.line(ink, x - side * 8, y, x, y - 13, 5)
  b.line(wood.face, x - side * 8, y, x, y - 13, 3)
  b.d(ink, x - 3, y - 19, 7, 20)
  b.d(wood.face, x - 2, y - 18, 5, 18)
  b.d(peach, x - 2, y - 18, 5, 1)
  b.d(ink, x + side * 5 - 3, y - 15, 5, 8)
  b.d(iron.light, x + side * 5 - 2, y - 14, 3, 6)
  b.d(cream, x - 2, y - 13, 5, 3)
  b.d(red, x - 2, y - 10, 5, 3)
}

const [rx, ry] = [15, 27]
const tall = 74
// How far the hill reaches on the side of the hole and on the other one.
const [front, back] = [20, 62]

const ridge = (v) => Math.sqrt(Math.max(0, 1 - (v / tall) ** 2))

// The far half: the hole with stones around it, and the slope to the left and right of it.
function portal(b, x, y, side) {
  for (let v = 0; v < tall; v++) {
    const wide = R(front * ridge(v) + 6)
    b.d(ink, side > 0 ? x - wide - 1 : x, y - v - 1, wide + 1, 1)
    b.d(v > tall * 0.7 ? '#8a5262' : '#533951', side > 0 ? x - wide : x, y - v - 1, wide, 1)
    b.d(v > tall * 0.4 ? peach : rose, side > 0 ? x - wide : x + wide - 2, y - v - 1, 2, 1)
  }
  const middle = y - ry + 2
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * (0.5 + i / 12)
    const u = R(x + side * Math.cos(a) * (rx + 3))
    const v = R(middle - Math.sin(a) * (ry + 3))
    b.disk(ink, u, v, 4)
    b.disk(i > 5 ? plum : violet, u, v, 3)
    b.d(i > 5 ? violet : rose, u - 1, v - 2, 3, 1)
  }
  b.disk(ink, x, middle, rx, ry)
  b.disk('#1b1730', x + side * 3, middle + 1, rx - 5, ry - 6)
}

// The near half. It ends in the round edge of the hole, so whatever goes in goes in behind it.
function hill(b, x, y, side) {
  const middle = ry - 2
  for (let v = 0; v < tall; v++) {
    const dy = (v - middle) / ry
    const edge = Math.abs(dy) < 1 ? R(rx * Math.sqrt(1 - dy * dy)) : 0
    const far = R(back * ridge(v))
    if (far <= edge) continue
    const row = (tone, from, to) =>
      b.d(tone, side > 0 ? x + from : x - to + 1, y - v - 1, Math.max(0, to - from), 1)
    const cut = Math.abs(dy) < 1
    row(ink, edge, far + 1)
    row('#3a3455', edge + (cut ? 1 : 0), far)
    // Light lies along its back and thins out towards the foot.
    row('#533951', Math.max(edge + 1, R(far * 0.45 - v * 0.42)), far)
    row('#8a5262', Math.max(edge + 1, far - R(4 + 14 * (v / tall) ** 2)), far)
    if (cut) row(rose, edge + 1, edge + 3)
    row(v > tall * 0.4 ? peach : rose, far - (v > tall * 0.86 ? 9 : 2), far)
  }
  b.d(ink, side > 0 ? x : x - R(back * 0.1), y - tall - 1, R(back * 0.1), 1)
  const spot = (dx, dy, w) => {
    b.disk('#3a3455', x + side * dx, y - dy, w, w * 0.6)
    b.d(rose, x + side * dx - w + 2, y - dy - R(w * 0.6), 2 * w - 4, 1)
  }
  spot(38, 18, 6)
  spot(28, 52, 5)
  spot(50, 34, 4)
  for (const dx of [6, 24, 44]) b.tuft(x + side * dx, y - R(tall * Math.sqrt(1 - (dx / back) ** 2)), 5)
  // A spoon is stuck in it, for whoever has to dig.
  const u = x + side * 34
  b.line(ink, u, y - 74, u, y - 58, 3)
  b.d(iron.light, u + 1, y - 70, 1, 12)
  b.disk(ink, u + 1, y - 77, 4, 5)
  b.disk(iron.light, u + 1, y - 77, 3, 4)
  b.d(cream, u, y - 79, 1, 3)
  b.d(brass.dark, u + 2, y - 76, 1, 3)
}

/**
 * A stop of the moles' cart. She rings, and the cart comes out of its hole; it goes to every stop she has
 * stood at. The thing stands in the middle of its platform, which is six squares wide.
 *
 * - `stop` its name in the list of stops (net `moles`)
 * - `side` 1 or -1, where the hole is. The hill reaches 10 squares that way
 * - `sets` a signal of its own land that is on for good once she has come here by cart
 */
export const moleStop = ({ stop: name, side = 1, ...more }) => ({
  kind,
  stop: name,
  side,
  w: 30,
  h: 40,
  ...more,
})
