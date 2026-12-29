import { marked } from '../visitor/prints.js'
import { ink } from '../../../../art/brush.js'
import { speck } from '../../../kit/paint/raster.js'
import { done } from '../../../kit/parts/finds/done.js'
import { write } from '../../../kit/text/write.js'
import { cord } from '../../look/kites.js'
import { little } from '../../look/flags.js'
import { prints, signs } from '../../texts.js'
import { flown } from '../flags/grammar.js'
import { chair, hat, seat } from './hats.js'
import { band, father, guests, small } from './people.js'

// Twelve chairs before a ship that is late. On the old page they are taken, by people who have waited for it all day.
// The flags are read on both pages: whoever hoists SHIP alone says "here she is", and they believe it. They cheer
// without a sound at something they cannot see and she can, and one of their hats does not come down again there.
const R = Math.round
// Where the chairs stand, in pixels from the middle one: eight before the fire and four behind it.
const places = [-146, -132, -118, -104, -66, -50, -33, -17, 0, 16, 33, 49]
const middle = 8
// The stage of the band, at the low end of the quay, and its posts.
const stage = -360
const posts = [stage + 4, stage + 46, stage + 80]
// In which order the chairs get their hats, one more with every visit.
const order = [8, 10, 5, 2, 11, 7, 0, 9, 4, 3, 6, 1]
// When, in seconds from the first flag they see: the board, the sheet of music, the first who gets up, and from when on
// it counts. The one who slept gets up last.
const [turns, drops, rises, enough] = [0.5, 0.9, 1.2, 4]
const up = (n) => rises + (guests[n].waits === 'asleep' ? 2.4 : speck(n, 3, 41) * 0.9)

const place = (it, n) => R(it.x) + places[n]
/** Where the ground lies under a place on the quay, which dips a little here and there. */
function ground(w, x, y) {
  let v = R(y) - 24
  while (!w.plane.filled(R(x), v, v + 1, true) && v < y + 80) v++
  return v
}
const said = (land) => {
  const read = flown(land, 'dock')?.read
  return read?.thing === 'ship' && !read.except && !read.act
}

/** How many of the chairs have a hat: one after the arrival, and one more with every visit since. */
export function hats(land, w) {
  const since = land.kept.arrived
  return since ? Math.min(guests.length, w.visits(land.id) - since + 1) : 0
}

const settle = (it, w) => (it.feet ??= places.map((_, n) => ground(w, place(it, n), it.y)))

const empty = {
  layer: -1,
  step: settle,
  paint(it, b, w) {
    if (!it.feet) return
    const worn = order.slice(0, hats(it.land, w))
    for (const n of places.keys()) {
      const [x, y] = [place(it, n), it.feet[n]]
      chair(b, x, y)
      if (worn.includes(n)) hat(b, n, x, y - seat - 1)
      else if (n === middle && marked(w,x,y)) b.d('#a5f3ee',x-5,y-seat-1,10,2)
    }
  },
}

const crowd = {
  layer: -1,
  start(it) {
    // How long they have seen the flag, in seconds.
    it.age = 0
  },
  step(it, w, dt) {
    settle(it, w)
    it.posts ??= posts.map((u) => ground(w, it.x + u, it.y))
    const h = w.hero
    const looks = (x) => w.gear.tools.handheld?.sees(x, it.y - 26)
    if (h.old) {
      if (said(it.land) && (it.age || looks(it.x) || looks(it.x - 40) || looks(it.x + 40))) it.age += dt
      return
    }
    const { land } = it
    if (it.age >= enough && !land.kept.arrived) {
      land.kept.arrived = w.visits(land.id)
      done(w, it, { x: place(it, middle), y: it.y - seat - 6 })
    }
    // A place kept with wet ink lets the band pick up where it left
    // off. Removing the SHIP flag still ends the performance.
    if (it.age >= enough || !said(land) || !marked(w,it.x,it.y)) it.age = 0
  },
  paint(it, b, w, t) {
    if (!w.hero.old || !it.feet) return
    const come = w.kept(it)
    board(b, it, come ? 1 : Math.min(1, Math.max(0, (it.age - turns) / 0.4)))
    bunting(b, it, w.reduced ? 0 : t)
    players(b, it, w, t)
    family(b, it, w, t)
    const gone = order.slice(0, hats(it.land, w))
    for (const n of places.keys()) {
      chair(b, place(it, n), it.feet[n], true)
      guest(b, it, w, t, n, place(it, n), it.feet[n], gone.includes(n))
    }
  },
}

function guest(b, it, w, t, n, x, y, bare) {
  const { look, waits, chats } = guests[n]
  const since = it.age - up(n)
  if (since < 0) {
    const p = { act: 'idle', n: 0, gaze: 0, mouth: 0, seat }
    const slow = w.reduced ? 0 : Math.floor(t * 1.3 + n * 5)
    if (waits === 'asleep') Object.assign(p, { act: 'doze', gaze: -1 })
    else if (waits) Object.assign(p, { act: 'work', job: waits, n: slow % 8 })
    // Whoever has nothing to do looks round, for the time, for the neighbour, and out for the ship again.
    else Object.assign(p, { turn: chats && slow % 9 < 4, blink: slow % 7 === 3 })
    look.show(b.ctx, x, y, p, 1)
    if (!bare) hat(b, n, x + (p.turn ? -1 : 0), y - 27 + (p.act === 'doze' ? 1 : 0), true)
    return
  }
  const beat = w.reduced ? 0 : Math.floor(t * 5 + n * 3)
  const hop = !w.reduced && since < 6 && Math.abs(Math.sin(since * 5 + n)) > 0.75 ? 2 : 0
  look.show(b.ctx, x, y - hop, { act: 'work', n: beat % 4, gaze: 1, mouth: 2 + (beat & 1) }, 1)
  if (bare) return
  // Up and down again, each in its own time. The one from the middle chair goes up once.
  const turn = 1.1 + speck(n, 9, 41) * 0.5
  const k = w.reduced ? 0.5 : (since / turn) % 1
  if (n === middle && since > turn / 2 && !w.reduced) return
  const high = w.reduced ? 12 : 4 * k * (1 - k) * (n === middle ? 64 : 24 + (n % 3) * 8)
  hat(b, n, x + R(Math.sin(k * 6 + n) * 3), y - 27 - hop - R(high), true)
}

// Two lines on a plank between two posts. It turns round once, like the ones at stations.
function board(b, it, k) {
  const [x, y] = [R(it.x) + 2, R(it.y)]
  const half = 24
  const top = y - 60
  for (const u of [-half - 3, half + 1]) {
    b.d(ink, x + u - 1, top - 4, 5, 64)
    b.d('#9f514b', x + u, top - 3, 3, 63)
  }
  const tall = Math.max(1, R(9 * Math.abs(1 - 2 * k)))
  b.d(ink, x - half - 1, top + 9 - tall, 2 * half + 2, 2 * tall + 1)
  b.d('#22243f', x - half, top + 10 - tall, 2 * half, 2 * tall - 1)
  if (tall < 9) return
  const [name, when] = (k < 0.5 ? signs.due : signs.arrival).split('\n')
  write(b, name, x, top + 2, { align: 'center', font: 'small', color: '#fff5d9' })
  write(b, when, x, top + 10, { align: 'center', font: 'small', color: '#fff5d9' })
}

// Flags on a line from pole to pole, with the board between them. To everybody here they are bunting, three times the
// same pattern.
function bunting(b, it, t) {
  const words = prints.bunting.join(' ').toLowerCase().split(' ')
  const y = R(it.y) - 58
  for (const [n, [from, to]] of [
    [it.x - 78, it.x - 24],
    [it.x + 28, it.x + 104],
  ].entries()) {
    const pole = R(n ? to : from)
    b.d(ink, pole - 2, y - 3, 4, 61)
    b.d('#9f514b', pole - 1, y - 2, 2, 60)
    cord(b, [from, y], [to, y], 4)
    for (const [i, name] of words.slice(n * 3, n * 3 + 3).entries()) {
      const k = (i + 0.5) / 3
      little(b, name, R(from + (to - from) * k) - 7, R(y + 16 * k * (1 - k)) + 1, 1, t)
    }
  }
}

// On a stage over the slope the four play until they see it. Then the sheet slides from the stand, and nobody misses the tuba.
function players(b, it, w, t) {
  const y = R(it.y) + 32
  const beat = w.reduced ? 0 : Math.floor(t * 3)
  const left = R(it.x) + stage
  for (const [n, u] of posts.entries()) {
    b.d(ink, R(it.x) + u - 3, y, 6, it.posts[n] - y + 2)
    b.d('#9f514b', R(it.x) + u - 2, y, 4, it.posts[n] - y + 2)
  }
  b.d(ink, left, y - 1, 96, 6)
  b.d('#ffcc87', left + 1, y, 94, 2)
  b.d('#9f514b', left + 1, y + 2, 94, 2)
  for (const [n, look] of band.entries()) {
    const x = left + 12 + n * 24
    const glad = it.age > drops + n * 0.15
    look.show(b.ctx, x, y, glad ? { act: 'wave', n: beat, gaze: 1, mouth: 2 } : playing(beat, n), 1)
    if (n) continue
    b.d(ink, x + 21, y - 19, 2, 19)
    b.d(ink, x + 17, y - 1, 10, 1)
    b.d(ink, x + 16, y - 20, 12, 2)
    const fall = w.reduced ? (it.age > drops ? 1 : 0) : Math.max(0, Math.min(1, (it.age - drops) / 1.1))
    const [u, v] = [x + 17 + R(Math.sin(fall * 9) * 7 * fall), y - 29 + R(fall * 27)]
    b.d(ink, u - 1, v - 1, 12, fall < 1 ? 11 : 3)
    b.d('#fff5d9', u, v, 10, fall < 1 ? 9 : 1)
    if (fall < 1) for (const line of [2, 4, 6]) b.d(ink, u + 1, v + line, 8, 1)
  }
}
const playing = (beat, n) => ({ act: 'work', n: (beat + n) % 8, gaze: 0 })

function family(b, it, w, t) {
  const [x, y] = [R(it.x) - 208, R(it.y) + 5]
  const glad = it.age > rises
  const beat = w.reduced ? 0 : Math.floor(t * 4)
  // She sits on his shoulders, so his head hides her legs.
  const waves = glad ? { act: 'wave', n: beat, gaze: 1, mouth: 2 } : { act: 'work', n: beat % 2 }
  small.show(b.ctx, x, y - 14, { ...waves, seat: 5 }, 1)
  father.show(b.ctx, x, y, { act: 'idle', n: 0, gaze: glad ? 1 : 0, mouth: glad ? 2 : 0 }, 1)
}

/** The twelve chairs as they stand there now. */
export const chairs = (more) => ({ kind: empty, w: 180, h: 22, era: 'now', ...more })
/** Who sat on them. */
export const waiting = (more) => ({ kind: crowd, w: 180, h: 44, era: 'then', ...more })
