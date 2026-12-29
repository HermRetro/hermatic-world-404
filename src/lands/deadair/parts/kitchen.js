import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { hand } from '../../kit/parts/loads/holders.js'
import { decor } from '../../kit/paint/decor.js'
import { people, talks } from '../texts.js'
import { partOf, wordsOf } from './episode.js'
import { cook, reader } from './neighbours.js'

// A scene that runs whether somebody looks or not: two people, two chairs, a lamp and a kettle. What they do
// follows from how many chairs there are. Neither would ever take the last one.
const R = Math.round
const round = 20
const near = { x: 330, y: 120 }
const aside = 58
const pulls = 26

const thingOf = (land, name) => land.things.find((it) => it.name === name)

/** What goes on in the kitchen: 'evening', 'polite', 'dance', or 'part' once the mast sends, and whether the lamp has gone. */
export const sceneOf = (land) => land.state.kitchen ?? { mode: 'evening', turn: 0 }

// A chair that somebody puts down beside the table is pulled up to it, as anybody would.
function seated(it, w, side) {
  const x = it.x + side * aside
  const chair = w.awake.find(
    (one) =>
      one.what === 'chair' &&
      one !== w.carried &&
      w.here(one, false) &&
      Math.abs(one.x - x) <= pulls &&
      Math.abs(one.y - it.y) < 4,
  )
  if (!chair) return null
  if (chair.x !== x && chair.under) hand(w, chair, x, chair.y)
  chair.pose = side < 0 ? 0 : 1
  return chair
}

const kind = {
  start(it) {
    it.t = it.since = 0
    it.line = 0
    it.mode = 'evening'
    it.land.state.kitchen = { mode: it.mode, turn: 0, left: true, right: true }
  },
  step(it, w, dt) {
    it.t += dt
    it.since += dt
    const scene = it.land.state.kitchen
    scene.turn = it.t % round
    if (w.ticks % 6 === 0) {
      scene.left = !!seated(it, w, -1)
      scene.right = !!seated(it, w, 1)
      const chairs = Number(scene.left) + Number(scene.right)
      // Whoever has the kitchen to dance in does not need a new part.
      const mode = chairs && partOf(w, it.land) ? 'part' : ['dance', 'polite', 'evening'][chairs]
      if (mode !== it.mode) {
        Object.assign(it, { mode, since: 0, line: 0 })
        // Nothing begins while somebody is still speaking about something else.
        if (mode === 'evening') it.t = 0
      }
      scene.mode = mode
    }
    const h = w.hero
    if (Math.abs(h.x - it.x) > near.x || Math.abs(h.y - it.y) > near.y) return
    speaks(it, w, scene)
    if (it.mode === 'dance' && it.since > 3) whistles(it, w)
    if (it.mode === 'part' && partOf(w, it.land) === 'boiling') boils(it, w)
  },
}

// `[seconds in the round, who, text]`, said for anybody.
/** @type {[number, any, any][]} */
const evening = talks.kettle.map(([who, text], n) => [2 + n * 2.6, who, text])
function speaks(it, w, scene) {
  if (w.line || w.paper) return
  /** @type {(who: any, text: any) => void} */
  const say = (who, text) => w.say(text, thingOf(it.land, who), { murmur: true })
  if (it.mode === 'part') {
    // Once when she comes, and again when she has been there for a while.
    const lines = wordsOf(partOf(w, it.land))
    if (it.since > 34) Object.assign(it, { since: 0, line: 0 })
    if (it.line >= lines.length || it.since < 1.6 + it.line * 3) return
    const [who, text] = lines[it.line++]
    say(who, text)
  } else if (it.mode === 'evening') {
    const n = evening.findIndex(([at]) => scene.turn >= at && scene.turn < at + 0.2)
    if (n >= 0) say(evening[n][1], evening[n][2])
  } else if (it.mode === 'polite') {
    // The pauses grow. They are not in a hurry with it.
    const due = 1.2 + it.line * 3.4 + it.line * it.line * 0.12
    if (it.since < due) return
    const [who, text] = talks.oneChair[it.line % 2]
    say(who, text)
    it.line = it.line > 14 ? 13 : it.line + 1
    if (it.line === 13) it.since = 1.2 + 13 * 3.4 + 20
  } else if (it.line < talks.dance.length && it.since > 1.4 + it.line * 2.4) {
    const [who, text] = talks.dance[it.line++]
    say(who, text)
  }
}

// The kettle has five notes, and three of them are enough for a waltz.
const waltz = [0, 2, 2, 1, 3, 3, 0, 2, 2, 1, 1, null]
function whistles(it, w) {
  const beat = Math.floor(it.since / 0.5)
  if (beat === it.beat) return
  it.beat = beat
  const note = waltz[beat % waltz.length]
  if (note !== null) w.noise('whistle', it.x + 110, it.y - 30, { note, soft: true })
}

// All these evenings it has thought about it.
function boils(it, w) {
  if (it.since > 9 || w.ticks % 300) return
  w.noise('kettle', it.x + 110, it.y - 30)
}

const turnOf = (it, w) => (w.reduced ? 0.6 : it.since * 1.5)
kind.paint = (it, b, w) => {
  if (it.mode !== 'dance' || it.since < 1.4) return
  // They hold each other by the shoulders and go round the table's place, slowly, and round each other.
  const u = turnOf(it, w)
  const x = it.x + R(Math.sin(u * 0.31) * 46)
  const way = Math.sin(u) >= 0 ? 1 : -1
  const gap = 5 + R(6 * Math.abs(Math.sin(u)))
  const step = w.reduced ? 1 : Math.floor(u * 1.4) & 3
  const one = { act: 'walk', step, gaze: 0, mouth: 0 }
  cook.show(b.ctx, x + way * gap, it.y, one, -way)
  reader.show(b.ctx, x - way * gap, it.y, { ...one, step: (step + 2) & 3 }, way)
}
kind.layer = 1

/** Runs the scene. Stands on the floor under the middle of the table. */
export const evenings = (options) => ({ kind, w: 16, h: 16, free: true, ...options })

export const dancing = (w, land) => {
  const it = land.things.find((one) => one.kind === kind)
  return it.mode === 'dance' && it.since >= 1.4
}

// ---- the lamp over the table

const cord = '#5c344a'
const lampKind = {
  reach: 24,
  layer: 1,
  prompt: (it, w) => (w.kept(it) ? null : 'Take'),
  start(it) {
    it.sway = it.sways = 0
    it.roof = it.homeY - it.up
  },
  step(it, w, dt) {
    it.sways += (-it.sway * 30 - it.sways * 1.6) * dt
    it.sway += it.sways * dt
    const h = w.hero
    if (w.gear.tools.pocket.wind(it.x, it.y)) it.sways += dt * 140 * h.dir
    if (Math.abs(h.x - it.x) < 12 && Math.abs(h.y - 20 - it.y) < 24) it.sways += h.vx * dt * 0.5
    it.clears = w.kept(it) ? 0 : 88
  },
  use(it, w) {
    const { mode } = sceneOf(it.land)
    if (mode === 'evening') {
      w.say(people.reader.lamp, thingOf(it.land, 'reader'))
      it.sways += 40
      return 'locked'
    }
    const valve = thingOf(it.land, it.holds)
    const word = w.gear.tools.carry.lift(valve)
    if (w.carried === valve) done(w, it)
    it.sways += 60
    return word
  },
  light: (it, w) => (w.kept(it) ? null : { x: it.x, y: it.y - 8, radius: 100 }),
  paint(it, b, w) {
    const { d, line } = b
    const x = R(it.x + (w.reduced ? 0 : it.sway * 0.3))
    const top = it.y - 18
    line(ink, it.x, it.roof, x, top - 8, 3)
    line(cord, it.x, it.roof, x, top - 8, 1)
    d(ink, it.x - 4, it.roof, 9, 4)
    d('#d48a59', it.x - 3, it.roof, 7, 2)
    d(ink, x - 4, top - 11, 9, 5)
    d('#d48a59', x - 3, top - 10, 7, 3)
    // A shade of green glass, wide enough for two newspapers.
    for (let n = 0; n < 8; n++) {
      const half = 5 + n * 2
      d(ink, x - half - 1, top - 7 + n, half * 2 + 3, 2)
      d(n > 5 ? '#99e3ca' : '#3f7c74', x - half, top - 7 + n, half * 2 + 1, 1)
      d('#99e3ca', x - half + 1, top - 7 + n, 2, 1)
    }
    d(ink, x - 21, top + 1, 43, 2)
    if (!w.kept(it)) emit(b.ctx, x, it.y - 4, 104, '#ffcc87', 0.85)
  },
}
/** The lamp, whose light is a valve of the mast. `holds` is the name of that valve, `up` how many pixels it hangs under the ceiling. */
export const lampOver = ({ up, ...more }) => ({
  kind: lampKind,
  w: 20,
  h: 26,
  free: true,
  clears: 88,
  up,
  ...more,
})
/** Whether the valve is still what the lamp shines with. */
export const burns = (it, w) => {
  const lamp = it.land.things.find((one) => one.kind === lampKind)
  return !w.kept(lamp) && w.carried !== it
}

// ---- the table, with a candle for later

const boards = decor({
  w: 72,
  h: 36,
  layer: -1,
  paint({ d }) {
    for (const x of [8, 58]) {
      d(ink, x, 16, 7, 20)
      d('#bf7161', x + 1, 16, 4, 19)
      d('#ffdc92', x + 1, 16, 1, 19)
    }
    d(ink, 0, 12, 72, 7)
    d('#d48a59', 1, 13, 70, 4)
    d('#ffdc92', 1, 13, 70, 1)
    // A cloth with a hem, a teapot, and two cups that do not match.
    d(ink, 19, 12, 34, 13)
    d('#fff5d9', 20, 13, 32, 10)
    d('#9f514b', 20, 20, 32, 1)
    for (let x = 20; x < 52; x += 4) d('#e8c9a0', x, 22, 2, 1)
    d(ink, 24, 5, 9, 8)
    d('#5fb3a5', 25, 6, 7, 6)
    d('#99e3ca', 25, 6, 5, 1)
    d(ink, 27, 3, 3, 3)
    d(ink, 12, 8, 6, 5)
    d('#fff5d9', 13, 9, 4, 3)
    d(ink, 56, 8, 6, 5)
    d('#9f514b', 57, 9, 4, 3)
  },
})
const tableKind = {
  ...boards,
  box: (it) => ({ left: it.x - 35, right: it.x + 35, top: it.y - 24, bottom: it.y - 18, ledge: true }),
  step(it, w) {
    // Whoever reads needs something. The candle is the shorter for every evening.
    it.lit = !!w.kept(thingOf(it.land, it.after)) && sceneOf(it.land).mode === 'evening'
    it.clears = it.lit ? 74 : 0
  },
  light: (it) => (it.lit ? { x: it.x + 8, y: it.y - 36, radius: 80 } : null),
  paint(it, b, w, t) {
    boards.paint(it, b, w, t)
    if (!it.lit) return
    const [x, y] = [R(it.x) + 8, R(it.y) - 24]
    b.d(ink, x - 4, y - 2, 9, 2)
    b.d(ink, x - 2, y - 9, 5, 8)
    b.d('#fff5d9', x - 1, y - 8, 3, 7)
    const lean = w.reduced ? 0 : R(Math.sin(t * 2.1))
    b.d('#ed965b', x - 1, y - 12, 3, 3)
    b.d('#fff3bb', x + (lean > 0 ? 1 : 0), y - 14, 1, 4)
    emit(b.ctx, x, y - 12, 84, '#ffb765', 0.7)
  },
}
/** `after` is the name of the lamp that has to be gone before anybody lights a candle. */
export const table = (options) => ({ kind: tableKind, w: 70, h: 24, ...options })

/** Two round places in the floor, where two chairs have stood for more evenings than anybody has counted. */
export const worn = (options) => ({
  kind: {
    layer: -5,
    paint(it, { d }) {
      for (const side of [-aside, aside])
        for (const [n, wide] of [18, 24, 18].entries())
          d(n === 1 ? '#fff5d9' : '#ffdc92', R(it.x) + side - wide / 2, R(it.y) + n, wide, 1)
    },
  },
  w: 16,
  h: 2,
  ...options,
})

// ---- the stove, with the kettle on it

const iron = decor({
  w: 40,
  h: 40,
  layer: -2,
  paint({ d }) {
    d(ink, 4, 13, 32, 27)
    d('#5c344a', 5, 14, 30, 23)
    d('#9f514b', 5, 14, 30, 2)
    d('#d48a59', 5, 14, 30, 1)
    d(ink, 9, 20, 22, 12)
    for (let x = 11; x < 29; x += 4) d('#ed965b', x, 24, 2, 7)
    d('#ffcc87', 10, 30, 20, 1)
    for (const x of [6, 30]) d(ink, x, 36, 4, 4)
    d(ink, 1, 11, 38, 4)
    d('#d48a59', 2, 12, 36, 1)
    // The pipe goes into the wall behind it.
    d(ink, 28, 0, 7, 12)
    d('#694459', 29, 0, 4, 12)
    d('#d48a59', 29, 0, 1, 12)
    // The kettle.
    d(ink, 10, 3, 14, 9)
    d('#5fb3a5', 11, 4, 12, 7)
    d('#99e3ca', 11, 4, 10, 2)
    d(ink, 23, 5, 5, 3)
    d(ink, 13, 0, 8, 1)
    d(ink, 12, 1, 2, 3)
    d(ink, 20, 1, 2, 3)
  },
})
const stoveKind = {
  ...iron,
  light: (it) => ({ x: it.x, y: it.y - 14, radius: 60 }),
  paint(it, b, w, t) {
    iron.paint(it, b, w, t)
    emit(b.ctx, it.x, it.y - 12, 62, '#ed965b', 0.6)
    const { mode } = sceneOf(it.land)
    if (mode !== 'dance' && mode !== 'part') return
    for (let n = 0; n < 3; n++) {
      const u = w.reduced ? (n + 1) / 4 : (t * 0.7 + n / 3) % 1
      b.d('#fff5d9', R(it.x + 8 + u * 10), R(it.y - 35 - u * 16), 2, 1)
    }
  },
}
export const stove = (options) => ({ kind: stoveKind, w: 36, h: 28, clears: 50, ...options })

export const seat = 11
