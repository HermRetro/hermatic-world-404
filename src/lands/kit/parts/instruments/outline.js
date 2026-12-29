import { ink as black, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { follow, inHand, owns, takeOut } from './hand.js'
import { reaches, blotUnder } from './flow.js'
import { boundsOf, drawing, filled, inkOn, pixelsOf } from './line.js'
import { prompts } from '../../../words.js'

const R = Math.round
const runs = 1.2
const sinks = 0.5
const leaks = 0.6
const blue = '#1b3566'
const white = '#dfeeff'

/**
 * Pours ink into the ring of an outline. What it does is decided now: gaps and joins no longer matter
 * once it has set. Answers `{ all, leak }`: the outlines it reaches, and the gap it runs out of, or null.
 */
export function pour(it, w) {
  const flow = reaches(it, w)
  for (const one of flow.all) {
    one.poured = w.time
    one.source = one.well = it
    one.spill = null
    one.leak = flow.leak
    one.turn = 'in'
  }
  w.noise('ink-pour', it.x, it.y)
  return flow
}

/**
 * Takes the ink out again, and a blot along with it. The thing is only lines once more, and so is
 * whatever the same ink has run on into.
 */
export function drain(it, w) {
  for (const one of it.land.things)
    if (one.kind.outline && (one === it || one.source === it)) empty(one, w)
}

function empty(it, w) {
  it.blot = it.source = null
  if (!it.real && it.turn !== 'in') return
  if (it.real) it.poured = w.time
  it.turn = it.real ? 'out' : null
  set(it, w, false)
  w.noise('ink-bubble', it.x, it.y)
}

function set(it, w, real) {
  it.real = real
  if (it.keep && real) w.keep(it)
  if (!real) {
    w.found.delete(it.id)
    if (it.sets) w.found.delete('on:' + (it.sets.includes('/') ? it.sets : it.land.id + '/' + it.sets))
  }
  if (it.sets) w.set(it.land, it.sets, real, it.keep)
  show(it, w)
}

// Another thing of the land that is only there while this one is real.
function show(it, w) {
  if (typeof it.becomes !== 'string') return
  const other = it.land.things.find((one) => one.name === it.becomes)
  if (!other) throw Error(it.id + ' becomes ' + it.becomes + ', which is not in this land')
  other.gone = !it.real
  if (it.real) w.begin(other)
}

function settle(it, w) {
  it.turn = null
  if (it.leak) {
    if (it.leak.from === it) {
      it.blot = { ...blotUnder(w, it.leak), at: w.time }
      w.call('ink-drip', it.blot.x, it.blot.y, it, 400)
    }
    return
  }
  set(it, w, true)
  it.weighed = w.time
  const { left, right } = it.bounds
  w.call('ink-thud', it.home.x, it.home.y, it, 160)
  w.puff({
    x: it.home.x + (left + right) / 2,
    y: it.home.y + it.bounds.bottom - 1,
    wide: (right - left) / 2,
    vy: -12,
    count: 10,
    colors: ['#6fa4d8', white],
  })
  it.onReal?.(it, w)
}

/**
 * What every outline does. A land whose ink comes from something else than a bottle spreads it into a kind of its
 * own and gives it another `prompt` and `use`; `pour` and `drain` serve both.
 */
export const outlined = {
  outline: true,
  always: true,
  reach: 34,
  layer: 3,
  mark: (it) => (it.mouth && !it.real ? 'left' : null),
  start(it, w) {
    it.host = it.shows = it.leak = it.blot = it.turn = it.well = null
    it.home = { x: it.homeX, y: it.homeY }
    it.x = it.homeX + it.ring[0]
    it.y = it.homeY + it.ring[1] + 5
    it.poured = it.poked = it.weighed = -9
    // As it was saved: there already, without a sound.
    it.real = !!it.keep && w.kept(it)
    if (it.real && it.sets) w.set(it.land, it.sets, true, true)
    it.shown = false
    it.source = null
    it.sheet = w.add(it.land, {
      kind: picture,
      outline: it,
      // Boards she can drop through.
      drop: true,
      x: it.homeX,
      y: it.homeY,
    })
  },
  prompt(it, w) {
    if (!it.mouth || it.turn || !w.meets(it)) return null
    if (it.real) return it.back ? prompts.takeBack : null
    return it.ink(w, it) ? prompts.pour : prompts.touch
  },
  use(it, w) {
    if (it.real) {
      drain(it, w)
      return 'operate'
    }
    if (!it.ink(w, it)) {
      it.poked = w.time
      w.noise('line-twang', it.x, it.y)
      return 'locked'
    }
    if (owns(w, it, 'item:ink')) takeOut(it, w, 'ink', 0.9)
    pour(it, w)
    return 'operate'
  },
  step(it, w) {
    if (it.on) {
      it.x = it.home.x
      it.y = it.home.y
      follow(it, w)
      it.home = { x: it.x, y: it.y }
      it.x += it.ring[0]
      it.y += it.ring[1] + 5
    }
    if (!it.shown) show(it, w)
    it.shown = true
    const age = w.time - it.poured
    if (it.turn === 'in' && age >= runs) settle(it, w)
    else if (it.turn === 'out' && age >= sinks) it.turn = null
    if (it.blot && it.dries && w.time - it.blot.at > it.dries) it.blot = null
  },
  paint(it, b, w) {
    if (it.mouth && !it.real && it.turn !== 'out') mouth(it, b, w)
  },
  // Its ring, or the air before her where she stands on it already.
  grip: (it, h) => [
    h.x + h.dir * Math.max(12, (it.x - h.x) * h.dir),
    Math.max(h.y - 22, Math.min(h.y - 8, it.y - 5)),
  ],
  near: inHand,
}
/** @type {any} */
const kind = { ...outlined, wants: outlined.prompt, touchedBy: { ink: true } }

// The small ring with a cross where ink goes in. The cross turns when there is ink near.
function mouth(it, b, w) {
  const [x, y] = [R(it.x), R(it.y) - 5]
  const h = w.hero
  const close = Math.hypot(h.x - x, h.y - 17 - y) < 56 && it.ink(w, it)
  const dry = w.time - it.poked < 0.5
  const tone = it.turn === 'in' ? '#234a83' : white
  for (let v = -5; v <= 5; v++)
    for (let u = -5; u <= 5; u++) {
      const far = Math.hypot(u, v)
      if (far < 5.4) b.d(far >= 3.6 && far < 4.6 ? tone : black, x + u, y + v)
    }
  for (const n of [-2, -1, 1, 2]) {
    if (dry && Math.abs(n) === 2) continue
    b.d(tone, x + n, close ? y + n : y)
    b.d(tone, x + (close ? -n : 0), y + n)
  }
  b.d(tone, x, y)
  // Poked without ink, a drop falls out that is nothing but its own outline.
  if (!dry) return
  const fall = y + 7 + (w.reduced ? 4 : R(((w.time - it.poked) / 0.5) ** 2 * 14))
  b.d(white, x, fall - 2)
  b.d(white, x - 1, fall - 1)
  b.d(white, x + 1, fall - 1)
  b.d(white, x - 1, fall)
  b.d(white, x + 1, fall)
  b.d(white, x, fall + 1)
}

// The drawing itself. It may be as large as a tower, so it is a thing apart from its ring.
const picture = {
  always: true,
  layer: -1,
  start(it) {
    const { bounds } = it.outline
    it.w = 2 * Math.max(-bounds.left, bounds.right) + 8
    it.h = bounds.bottom - bounds.top + 8
  },
  step(it, w) {
    const { gone, home, bounds } = it.outline
    if (gone) return void w.remove(it)
    it.x = home.x
    it.y = home.y + Math.max(0, bounds.bottom)
  },
  // Whatever ink makes can only be stood on, so it can never shut anybody in.
  box({ outline: one }) {
    if (!one.real) return null
    const { x, y } = one.home
    return one.solid.map(([left, right, top]) => ({
      left: x + left,
      right: x + right,
      top: y + top,
      bottom: y + top + 6,
      ledge: true,
    }))
  },
  light: ({ outline: one }, w) => (one.real ? (one.becomes?.light?.(face(one), w) ?? null) : null),
  paint({ outline: one }, b, w, t) {
    const { x, y } = one.home
    const age = w.time - one.poured
    if (one.real) return whole(one, b, w, t)
    const poke = w.time - one.poked
    // Touched without ink the line gives like a string.
    const sway = poke < 0.5 && !w.reduced ? R(Math.sin(poke * 38) * 2 * (1 - poke * 2)) : 0
    one.empty(b.ctx, x + sway, y)
    for (const gap of one.gaps) draught(b, x + gap.at[0], y + gap.at[1], gap.way ?? [0, 1], w)
    if (one.turn === 'in') {
      const u = steps(age / (one.leak ? leaks : runs), w)
      // Running out, it lets the line go again behind it.
      if (one.leak && age > leaks) return drops(one, b, w, age - leaks)
      one.wet(b, x, y, u)
      if (!one.leak) rise(one, b, w, t, Math.max(0, (u - 0.25) / 0.75))
    }
    if (one.turn === 'out') rise(one, b, w, t, 1 - steps(age / sinks, w))
    if (one.blot) blot(b, one.blot, w)
  },
}

// Four still steps for whoever wants less to move.
const steps = (u, w) => {
  const v = Math.max(0, Math.min(1, u))
  return w.reduced ? Math.floor(v * 4) / 4 : v
}

// What it is when it is there: a thing's own hooks, called as if it were one. It knows its land like any thing.
const face = (one) => Object.assign(Object.create(one), { x: one.home.x, y: one.home.y })

function body(one, b, w, t) {
  const { x, y } = one.home
  const { top, bottom } = one.bounds
  if (typeof one.becomes === 'string') return filled(b, x, y, one.lines, blue, top, bottom)
  if (one.becomes) return one.becomes.paint(face(one), b, w, t)
  filled(b, x, y, one.lines, one.tone, top, bottom)
  one.empty(b.ctx, x, y)
}

function whole(one, b, w, t) {
  if (typeof one.becomes === 'string') return
  // It has weight now, and comes down by two pixels.
  const down = w.reduced ? 0 : Math.max(0, 2 - R((w.time - one.weighed) * 16))
  b.ctx.save()
  b.ctx.translate(0, -down)
  body(one, b, w, t)
  b.ctx.restore()
}

// How wide the dark edge is that runs ahead of the colour.
const edge = 7

/** Everything between two circles round a place, in rows of four pixels. Clips what is drawn from then on. */
function between(ctx, x, y, inner, outer) {
  const half = (r, v) => (r > Math.abs(v) ? R(Math.sqrt(r * r - v * v)) : 0)
  ctx.beginPath()
  for (let v = -R(outer / 4) * 4; v < outer; v += 4) {
    const [a, c] = [half(inner, v + 2), half(outer, v + 2)]
    if (c <= a) continue
    if (!a) ctx.rect(x - c, y + v, 2 * c, 4)
    else for (const u of [x - c, x + a]) ctx.rect(u, y + v, c - a, 4)
  }
  ctx.clip()
}

// Colour runs outwards from the ring it was poured into, a dark edge ahead of it, and back into it.
function rise(one, b, w, t, u) {
  const { left, right, top, bottom } = one.bounds
  const { x, y } = one.home
  const well = one.well ?? one
  const [X, Y] = [R(well.x), R(well.y) - 5]
  const far = Math.hypot(
    Math.max(X - x - left, x + right - X) + 8,
    Math.max(Y - y - top, y + bottom - Y) + 12,
  )
  const r = far * u
  if (r < 1) return
  const { ctx } = b
  ctx.save()
  between(ctx, X, Y, 0, r - edge)
  body(one, b, w, t)
  ctx.restore()
  if (u === 1) return
  ctx.save()
  between(ctx, X, Y, Math.max(0, r - edge), r)
  filled(b, x, y, one.lines, blue, Math.max(top, Y - y - R(r)), Math.min(bottom, Y - y + R(r)))
  ctx.restore()
  emit(ctx, X, Y, Math.min(110, 20 + r), 0x5b92c4, 0.7 * (1 - u))
}

// Three dots drawn outwards through a gap, always the way ink would go.
function draught(b, x, y, [dx, dy], w) {
  const along = w.reduced ? 0 : Math.floor(w.time * 6) % 4
  for (let n = 0; n < 3; n++) b.d('#6fa4d8', x + dx * (n * 4 + along - 3), y + dy * (n * 4 + along - 3))
  const tip = 11
  b.d('#6fa4d8', x + dx * tip, y + dy * tip)
  for (const s of [-1, 1])
    b.d('#6fa4d8', x + dx * (tip - 2) + dy * 2 * s, y + dy * (tip - 2) + dx * 2 * s)
}

function drops(one, b, w, age) {
  if (one.leak.from !== one) return
  const { x, y, top } = (one.spill ??= blotUnder(w, one.leak))
  const u = Math.min(1, age / (runs - leaks))
  for (let n = 0; n < 3; n++) {
    const v = w.reduced ? 0.3 * n : u * u - n * 0.12
    if (v < 0) continue
    b.d(black, x - 1, top + (y - top) * v - 2, 3, 4)
    b.d('#234a83', x, top + (y - top) * v - 1, 1, 2)
  }
}

function blot(b, { x, y, at }, w) {
  const wide = w.reduced ? 13 : Math.round(Math.min(13, 4 + (w.time - at) * 24))
  b.disk(black, x, y, wide, 3)
  b.disk('#2f649c', x, y, wide - 1, 2)
  b.disk('#234a83', x + 1, y, wide - 4, 1)
  b.d('#8fc4ee', x - wide + 4, y - 2, wide - 3, 1)
  b.d(cream, x - wide + 5, y - 1, 3, 1)
  b.d(black, x + wide + 3, y, 2, 1)
}

/**
 * Something that is only a white line until ink is poured into the small ring on it. The ink runs along
 * the line in 1.2 s, colour runs out from the ring behind it, and then the thing is there for good. Without ink the
 * line gives like a string, and an empty drop falls.
 *
 * Its letter stands where the foot of the drawing is; everything is counted from there in pixels.
 *
 * - `lines` lists of points `[[x, y], …]`, y upwards below 0. Leave the line open where a gap is
 * - `ring` `[x, y]` where ink goes in. She reaches it from two squares on either side. Without one it can
 *   only be filled through a join
 * - `solid` what can be stood on once it is there: `[[left, right, top], …]`. Always boards
 * - `becomes` what it looks like then: `{ paint(it, b, w, t), light(it, w) }`, or the id of a thing that is
 *   only there from then on (a boat, a door). Without it the drawing is filled with `tone`
 * - `sets` a signal; `keep` false: not remembered; `back`: E takes the ink out again
 * - `gaps` `[{ at: [x, y], wide: 1, way: [0, 1], shut }]` in squares: ink runs out there and makes a blot,
 *   unless something as wide lies in it, or `shut` (as for `when`) says it is closed
 * - `joins` `[{ to: 'id', open }]` other outlines the ink runs on into, while `open` holds
 * - `ink(w, it)` what counts as ink; `item:ink` by itself
 * - `onReal(it, w)` once it has set; `dries` seconds until a blot is gone, 0 for never
 * - `on`, `at` as for `keyhole`, `when` answers only while this holds
 *
 * @param {Record<string, any>} options
 */
export function outline({
  lines,
  ring,
  solid = [],
  becomes = null,
  gaps = [],
  joins = [],
  sets,
  keep = true,
  back = false,
  tone = '#3d4f6e',
  ink = (w) => w.found.has('item:ink'),
  dries = 8,
  ...more
}) {
  const from = ring ?? lines[0][0]
  const pixels = pixelsOf(lines, from)
  return {
    kind,
    lines,
    ring: from,
    mouth: !!ring,
    bounds: boundsOf(lines),
    empty: drawing(lines, pixels),
    wet: inkOn(pixels),
    solid,
    becomes,
    gaps: gaps.map((gap) => ({ wide: 1, ...gap })),
    joins,
    sets,
    keep,
    back,
    tone,
    ink,
    dries,
    w: 10,
    h: 10,
    ...more,
  }
}
