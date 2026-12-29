import { ink } from '../../../../art/brush.js'
import { size } from '../../../kit/tiles.js'
import { toward } from '../../../kit/numbers.js'
import { flying, limp, long, pinned, spreadOut, words } from '../../look/flags.js'
import { handsFree, remember } from './signal.js'
import { prints } from '../../texts.js'
import { lines, read, weathers } from './grammar.js'

// The line of a mast, or a washing line, with four clips on it. She takes it in both hands: left and right change
// the flag at the clip, down goes on to the next, up hoists what is there. Whatever she hoisted flies until she takes
// it down herself or goes away from the harbour.
const R = Math.round
const clips = 4
// A held key turns the flags over by itself after a moment.
const [first, then] = [0.38, 0.17]
const [pole, twist, light] = ['#452b3e', '#8a5a4c', '#d48a59']

const wordsOf = (it, w) => (it.bare ? [] : [...words, ...(it.more?.(it.land, w) ?? [])])
const limpNow = (it, w) => !it.draft && (it.calm === true || (!!it.calm && w.meets(it, it.calm)))
const same = (a, b) => a.every((one, n) => one === b[n])
/** The one sentence that stays when she goes: what the mast of the sky has asked for. */
const stays = (it) => it.up && weathers.includes(read(it.clips)?.thing)

function announce(it, w) {
  const all = lines(it.land)
  if (!it.up || it.rise < 1) return void delete all[it.mast]
  const spread = !limpNow(it, w)
  const now = all[it.mast]
  if (now && now.spread === spread && now.own === it.clips) return
  all[it.mast] = { clips: it.clips, own: it.clips, read: read(it.clips), spread, since: w.time }
  // What the keepers have left standing was obeyed long ago.
  if (!it.hers) all[it.mast].obeyed = 0
}

function home(it) {
  it.clips = [...it.first]
  it.hers = false
  it.up = it.flies
  it.rise = it.up ? 1 : 0
}

function lower(it, w) {
  // What the keepers left standing goes back to its pegs, what she wrote herself she may go on with.
  it.clips = it.flies && same(it.clips, it.first) ? Array(clips).fill(null) : [...it.clips]
  it.up = false
  w.noise('ropes', it.x, it.y)
  announce(it, w)
}

function hoist(it, w) {
  if (it.hand && w.hero.hold === it.held) w.hero.hold = null
  it.hand = null
  remember(it)
  it.up = it.hers = true
  it.rise = it.pinned ? 0.6 : 0
  w.call('ropes', it.x, it.y, it, 160)
  w.event = 'operate'
}

// The second stitch goes the other way after NOT. Two NOTs cancel.
function clipSound(it, w, clip, name) {
  const x = it.x
  const y = it.y - 30
  it.answer = null
  if (!name) return w.noise('click', x, y, { volume: 0.45 })
  const n = [...words, ...weathers].indexOf(name)
  const before = it.clips.slice(0, clip).filter(Boolean)
  let way = 1
  while (before.pop() === 'not') way = -way
  const first = name === 'stars' ? -9 : -8 + (n % 5)
  const step = name === 'up' ? 3 : name === 'hold' ? 0 : n < 5 ? 1 : n < 10 ? -1 : 2
  w.noise('flap', x, y, { pitch: 0.76 + 0.06 * (n % 5), volume: 0.42 })
  w.noise('thread', x, y, { note: first, volume: 0.62 })
  it.answer = { at: w.time + 0.11, note: first + way * step }
}

function turnOver(it, w, way) {
  const all = [null, ...wordsOf(it, w)]
  const { clip } = it.hand
  const now = Math.max(0, all.indexOf(it.clips[clip]))
  it.clips[clip] = all[(now + way + all.length) % all.length]
  it.hand.flip = way
  it.hand.age = 0
  const name = it.clips[clip]
  const n = words.indexOf(name)
  clipSound(it, w, clip, name)
  w.beside = { text: name ? (prints.flags[n] ?? name.toUpperCase()) : '-', until: w.time + 3 }
}

// Which way she wants to turn the flags, once for every press and again and again while it is held.
function turning(it, input, dt) {
  const { hand } = it
  const way = Number(!!input.right) - Number(!!input.left)
  // What she still held when she came is not meant for the line.
  hand.way ??= way
  if (way !== hand.way) {
    hand.way = way
    hand.wait = first
    return way
  }
  if (!way) return 0
  hand.wait -= dt
  if (hand.wait > 0) return 0
  hand.wait = then
  return way
}

function handle(it, w, h, input, dt) {
  const { hand } = it
  h.vx = h.vy = 0
  hand.age += dt
  // The press that took the line is over with this step.
  if (hand.fresh) return void (hand.fresh = false)
  const fresh = (key) => {
    const now = !!input[key]
    const was = hand.was[key]
    hand.was[key] = now
    return now && !was
  }
  const [up, down] = [fresh('up'), fresh('down')]
  if (input.jump) {
    // Letting go is no jump.
    h.hold = it.hand = null
    h.buffer = h.coyote = 0
    return
  }
  if (up || (input.use && it.clips.some(Boolean))) return hoist(it, w)
  if (input.use) return void (h.hold = it.hand = null)
  if (down) {
    hand.clip = (hand.clip + 1) % clips
    hand.age = 0
    w.noise('tick', it.x, it.y - 30)
    return
  }
  const way = turning(it, input, dt)
  if (way) turnOver(it, w, way)
}

const lineKind = {
  ...handsFree(wordsOf,lower,hoist),
  // What is said counts wherever she is meanwhile.
  always: true,
  layer: -3,
  reach: 10,
  start(it) {
    it.draft = 0
    it.flies = !!it.clips0
    it.first = Array.from({ length: clips }, (_, n) => it.clips0?.[n] ?? null)
    home(it)
    it.hand = null
  },
  prompt: (it) => (it.up ? 'Haul down' : 'Take the line'),
  use(it, w, h) {
    if (it.up) lower(it, w)
    h.vx = 0
    it.hand = {
      clip: Math.max(
        0,
        it.clips.findIndex((one) => !one),
      ),
      way: null,
      wait: first,
      fresh: true,
      age: 9,
      flip: 0,
      was: { up: true, down: true },
    }
    if (it.clips.every(Boolean)) it.hand.clip = 0
    h.dir = Math.sign(it.x - h.x) || h.dir
    h.hold = {
      kind: 'line',
      stance: 'stand',
      step: (hero, input, dt) => handle(it, w, hero, input, dt),
      prompt: () => (it.clips.some(Boolean) ? 'Hoist' : 'Let go'),
    }
    it.held = h.hold
    return 'operate'
  },
  step(it, w, dt) {
    if (it.draft) it.draft = Math.max(0,it.draft-dt)
    if (it.answer && w.time >= it.answer.at) {
      w.noise('thread', it.x, it.y - 30, { note: it.answer.note, volume: 0.5 })
      it.answer = null
    }
    // Wound back, or taken away by something else.
    if (it.hand && w.hero.hold !== it.held) it.hand = null
    if (it.up && it.rise < 1) it.rise = toward(it.rise, 1, dt / 0.7)
    announce(it, w)
  },
  paint(it, b, w, t) {
    if (it.pinned) return washing(it, b, w, t)
    const [x, foot] = [R(it.x) + it.arm, R(it.y)]
    const top = foot - it.top
    b.d(pole, x, top - 6, 1, it.top - 6)
    b.d(twist, x - it.way * 3, top - 6, 1, it.top - 6)
    if (!it.up) return
    const lower = (1 - it.rise) * (it.top - 60)
    for (const [n, name] of it.clips.entries()) {
      if (!name) continue
      const y = R(top + n * it.gap + lower)
      if (limpNow(it, w)) limp(b, name, x, y, it.way)
      else flying(b, name, x + it.way, y, it.way, t + n * 0.7 + it.x)
    }
  },
  near(it, b, w, t) {
    if (it.hand) inHand(it, b, w, t)
  },
}

/** Pinned at both corners, the words are read without any wind. */
function washing(it, b, w, t) {
  const [left, right] = [R(it.x - it.w / 2), R(it.x + it.w / 2)]
  const y = (x) => R(it.y - it.top + (10 * 4 * (x - left) * (right - x)) / (right - left) ** 2)
  for (let x = left; x < right; x++) {
    b.d(pole, x, y(x) + 1, 1, 1)
    b.d((x - left) % 5 < 3 ? light : twist, x, y(x), 1, 1)
  }
  // An iron eye in the rock at each end.
  for (const x of [left, right]) {
    b.d(ink, x - 4, y(left) - 4, 9, 9)
    b.d('#6b7ba6', x - 3, y(left) - 3, 7, 7)
    b.d('#a9b6cf', x - 3, y(left) - 3, 7, 1)
    b.d(ink, x - 1, y(left) - 1, 3, 3)
  }
  for (const [n, name] of it.clips.entries()) {
    const at = left + R(((n + 0.5) * it.w) / clips)
    for (const u of [-13, 12]) {
      b.d(ink, at + u - 1, y(at + u) - 3, 3, 7)
      b.d('#ffcc87', at + u, y(at + u) - 2, 1, 5)
    }
    if (name) spreadOut(b, name, at - long / 2, y(at) + 2, 1, w.reduced ? 0 : Math.sin(t * 0.9 + n))
  }
}

// The clip in her hand, four times as large as on the board, with the other three above and below it.
function inHand(it, b, w, t) {
  const h = w.hero
  const { hand } = it
  const side = it.side ?? (h.x <= it.x ? -1 : 1)
  const x = R(h.x) + side * 24
  const y = R(h.y) - 74
  const left = side > 0 ? x : x - 62
  // The line runs through her hands and over the edge of the picture.
  b.d(pole, left - 5, y - 26, 3, 82)
  b.d(light, left - 4, y - 26, 1, 82)
  b.d(ink, left, y - 1, 62, 42)
  b.d('#41234b', left + 1, y, 60, 40)
  const name = it.clips[hand.clip]
  const slip = Math.max(0, 1 - hand.age / 0.14) * 14 * hand.flip * (w.reduced ? 0 : 1)
  if (name) spreadOut(b, name, left + 3 + R(slip), y + 2, 2, 0)
  else {
    b.d(twist, left + 14, y + 19, 34, 1)
    for (const u of [16, 44]) b.d('#ffcc87', left + u, y + 15, 2, 8)
  }
  // Two hooks that say where there is more of it.
  for (const [u, way] of [
    [left - 9, -1],
    [left + 68, 1],
  ]) {
    if (it.bare) break
    const lean = hand.way === way ? way : 0
    for (let n = 0; n < 5; n++) {
      b.d(ink, u + way * -n + lean - 1, y + 14 + 5 - n - 1, 3, 2 * n + 3)
      b.d('#ffcc87', u + way * -n + lean, y + 14 + 5 - n, 1, 2 * n + 1)
    }
  }
  for (const [n, one] of it.clips.entries()) {
    const at = left + n * 16
    const chosen = n === hand.clip
    b.d(ink, at - 1, y - 14, 16, 11)
    b.d(chosen ? '#ffcc87' : '#6d3945', at, y - 13, 14, 9)
    if (one) pinned(b, one, at, y - 13)
    if (chosen) b.d('#ffcc87', at, y - 16 - (w.reduced ? 0 : R(Math.abs(Math.sin(t * 3)))), 14, 1)
  }
}

/**
 * The line of a mast. It stands at the foot of it.
 *
 * - `mast` its name for everybody who reads: `flown(land, mast)`
 * - `says` what flies there from the beginning, and again whenever she has gone away
 * - `arm` how far from the pole the line runs, `top` how high the first flag flies, `gap` from one to the next
 * - `way` where the wind blows, 1 or -1; `calm` signals while which there is none, or true
 * - `pinned` a washing line so many squares long, on which everything can be read without wind
 * - `bare` its clips stay empty; `more(land, w)` words besides the ten
 */
export const line = ({ mast, says, pinned: wide = 0, ...more }) => ({
  kind: lineKind,
  id: 'line-' + mast,
  mast,
  clips0: says,
  pinned: wide > 0,
  w: wide ? wide * size : 24,
  h: 34,
  arm: 30,
  top: 140,
  gap: 25,
  way: 1,
  free: true,
  ...more,
})

/** Takes everything down that she has hoisted: she has gone. */
export function strikeAll(land) {
  delete land.state.sent
  for (const it of land.things)
    if (it.kind === lineKind && !stays(it) && (it.up !== it.flies || !same(it.clips, it.first))) home(it)
}
