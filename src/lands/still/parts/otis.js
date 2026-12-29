import { spotOf } from '../../kit/parts/pieces/index.js'
import { done } from '../../kit/parts/finds/done.js'
import { collect, has } from '../../kit/text/pages.js'
import { diningChair, falling, otis as look } from '../look/otis.js'
import { columnFour, steward } from '../papers.js'
import { people } from '../texts.js'
import { begin, mouth, silent, speak } from './spoken.js'

// Otis sat at the head of the table when the floor went. He has been on his way down ever since, reading, and has
// not noticed much of it. While he falls he belongs to T like everything else, and so do his words. Whoever comes
// up from below on the mountain runs into the soles of his slippers. Given column four he steps out of all this
// onto the nearest floor, and from her next visit on he sits by the fire of the Porch.
const R = Math.round
const { otis: lines } = people

const table = { col: 34.25, row: 35 }
/** The floor sinks away from under him, he leans after his paper, and then there is only the hole. */
const falls = { from: 11.1, over: 12.3, to: 40, pace: 1 }
const middle = 37
const half = 25
// The first and the last moment of what he remarks on.
const flies = 10.5
const near = { x: 210, y: 150 }

/** Column and row of his soles at a time. */
function soles(t) {
  const u = Math.max(0, Math.min(1, (t - falls.from) / (falls.over - falls.from)))
  return [
    table.col + (middle - table.col) * u * u * (3 - 2 * u),
    table.row + Math.max(0, t - falls.from) * falls.pace,
  ]
}

const owns = (w) => has(w, columnFour.id)
const letterIn = (w) =>
  [...w.found].some((name) => name.startsWith('letter:') && !w.found.has('sent:' + name.slice(7)))
const called = (load, name) => load?.what === name || load?.name === name
const crown = (h) => R(h.y) - (h.low ? 20 : 34)
const under = (it, h) => crown(h) >= R(it.y)

// ---- what he says by the clock of the tower

/** The most fitting line he has not finished yet, or null. */
function remark(it, w, t) {
  const { state } = it.land
  const falling = t > falls.from
  const fresh = (name, now) => now && !it.said.has(name)
  const list = [
    ['withSheet', falling && owns(w)],
    ['withChair', falling && called(w.carried, 'chair')],
    ['withHatbox', falling && called(w.carried, 'hatbox')],
    ['interrupted', it.taken && state.goes > 0],
    ['passing', falling && it.passed && state.goes > 0],
    ['staying', t > -4 && t < -1],
    ['first', t >= 0 && !w.found.has(it.id + '/met')],
    ['withLetter', falling && letterIn(w)],
    ['tuesday', t >= 0 && t < flies - 3],
    ['column', t >= flies && t < flies + 2],
    ['nearGround', t > 34],
    ['rain', t > 26 && t < 34],
    ['missing', t > falls.over && t < 34],
    ['again', falling && it.said.size > 3],
  ]
  return list.find(([name, now]) => fresh(name, now))?.[0]
}

function talk(it, w) {
  const h = w.hero
  const { t } = it.land.kept
  const { speech: voice } = it
  const close = Math.abs(h.x - it.x) < near.x && Math.abs(h.y - it.y) < near.y
  if (!close) return void (voice.text && silent(voice, w))
  // At a stop against his shoes nothing moves, and so he says it all at once.
  const stopped = stops(it, w)
  if (stopped !== (voice.name === 'stairs')) {
    silent(voice, w)
    voice.name = null
    if (stopped) begin(voice, lines.stairs, t, true)
    if (stopped) voice.name = 'stairs'
  }
  if (!voice.text) {
    voice.name = remark(it, w, t)
    if (voice.name) begin(voice, lines[voice.name], t)
    else return
  }
  const news = speak(voice, w, t)
  if (news === 'said') {
    it.said.add(voice.name)
    if (voice.name === 'first') w.found.add(it.id + '/met')
    if (voice.name === 'interrupted') it.taken = false
  }
  if (news === 'taken') it.taken = !it.said.has('interrupted')
  if (news === 'taken' || news === 'over') {
    silent(voice, w)
    voice.name = null
  }
}

const stops = (it, w) => {
  const { stuck } = it.land.state
  return !!stuck && stuck.by === w.hero && under(it, w.hero) && crown(w.hero) - it.y < 5
}

// ---- out of the hole

/** The nearest floor to either side of him: `[x, y, what it belongs to]`. */
function floorBeside(it, w) {
  let best = null
  for (const side of [-1, 1])
    for (const dx of [56, 70, 84]) {
      const x = it.x + side * dx
      if (Math.abs(x - w.hero.x) < 20 && Math.abs(w.hero.y - it.y) < 60) continue
      const spot = floorUnder(it, w, x)
      if (spot && (!best || spot[1] + dx < best.cost)) best = { spot, cost: spot[1] + dx }
    }
  return best?.spot ?? null
}

function floorUnder(it, w, x) {
  const from = R(it.y) - 10
  let y = from
  while (y < from + 400 && !w.plane.filled(x, y, y + 1) && !w.plane.boards(x, y)) y++
  const box = w.boxes
    .filter((b) => b.thing !== it && b.left < x - 6 && b.right > x + 6 && b.top >= from && b.top < y)
    .sort((a, b) => a.top - b.top)[0]
  if (box) return [x, box.top, box.thing]
  return y < from + 400 ? [x, y, null] : null
}

const ownChair = (it) => it.land.left + (table.col + 0.5) * 16

function stepsAside(it, w) {
  const { t } = it.land.kept
  const spot = t < falls.from ? [it.x, R(it.y), it.supper] : floorBeside(it, w)
  // Beside the table he takes his own chair again.
  const chair = ownChair(it)
  const seated = spot?.[2] === it.supper && Math.abs(spot[0] - chair) < 40
  if (seated) spot[0] = chair
  const [x, y, on] = spot ?? [it.x, it.y, null]
  it.aside = { x0: it.x, y0: it.y, x, y, on, dx: x - (on?.x ?? 0), dy: y - (on?.y ?? 0), at: w.time }
  it.aside.lasts = x === it.x ? 0 : 0.5 + Math.max(0, y - it.y) / 170
  it.aside.seated = seated
  it.dir = seated ? -1 : Math.sign(w.hero.x - x) || 1
}

/** Where he is now that time no longer minds him: on his way to that floor, or on it wherever it goes. */
function besideHer(it, w) {
  const { aside } = it
  if (aside.on) Object.assign(aside, { x: aside.on.x + aside.dx, y: aside.on.y + aside.dy })
  const u = aside.lasts ? Math.min(1, (w.time - aside.at) / aside.lasts) : 1
  it.landed = u === 1
  it.x = aside.x0 + (aside.x - aside.x0) * Math.min(1, u * 1.6)
  it.y = aside.y0 + (aside.y - aside.y0) * u * u - 9 * Math.sin(Math.PI * Math.min(1, u * 1.3))
  if (it.landed) [it.x, it.y] = [aside.x, aside.y]
  // Heard to the end he hands her what kept his place. If she has gone, he does it by the fire.
  if (it.telling?.over && Math.hypot(w.hero.x - it.x, w.hero.y - it.y) < 170 && !has(w, steward.id)) {
    collect(w, steward)
    w.read(steward)
    w.event ??= 'read'
  }
  if (it.telling?.over) it.telling = null
  const far = (x, y) => Math.abs(w.hero.x - x) > 460 || Math.abs(w.hero.y - y) > 300
  const [fx, fy] = it.fire
  if (!it.telling && far(it.x, it.y) && far(fx, fy)) moveIn(it)
}

function moveIn(it) {
  it.aside = null
  it.land.state.fireside = true
}

const kind = {
  always: true,
  layer: 0,
  reach: 30,
  start(it, w) {
    const { land } = it
    // Not `voice`: that is how high somebody speaks.
    it.speech = mouth(it)
    it.said = new Set()
    it.taken = it.passed = it.landed = false
    it.aside = it.telling = null
    it.dir = -1
    it.supper = land.things.find((one) => one.name === 'supper')
    it.fire = [land.left + 119.5 * 16, land.top + 66 * 16]
    it.wasUnder = false
    if (w.on(land, 'sheet')) moveIn(it)
    else land.state.fireside = false
  },
  // He is only in the way of whoever comes from below. Past him one can fall.
  box(it, w) {
    if (!it.falls || !under(it, w.hero)) return null
    // The mountain sinks under her faster than he does, but in the first moment he may be a pixel ahead of it.
    const bottom = R(it.y) - (w.hero.sit > 0 ? 0 : 3)
    return { left: R(it.x) - half, right: R(it.x) + half, top: R(it.y) - 28, bottom }
  },
  step(it, w) {
    const { land } = it
    it.falls = !it.aside && !land.state.fireside && land.kept.t > falls.over
    if (land.state.fireside) return
    if (it.aside) return besideHer(it, w)
    const below = w.hero.y > it.y + 30
    if (it.wasUnder && !below && land.state.goes < 0) it.passed = true
    it.wasUnder = below
    talk(it, w)
  },
  prompt: (it, w) => (!it.aside && !it.land.state.fireside && owns(w) ? 'Give' : null),
  wants: (it, w) => kind.prompt(it, w),
  use(it, w) {
    silent(it.speech, w)
    stepsAside(it, w)
    it.falls = false
    done(w, it, { sets: 'sheet' })
    w.say([...lines.sheet, lines.slip], it)
    it.telling = w.line
    return 'talk'
  },
  paint(it, b, w, t) {
    const { land, supper } = it
    const { fireside } = land.state
    // His chair stays where it stood, on the floor of the supper.
    if (supper) diningChair[1](b.ctx, ownChair(it) + 3, R(supper.y) - 16)
    if (fireside) return
    const time = land.kept.t
    if (it.aside && it.landed) {
      const at = it.aside.seated ? 14 : 3
      return look.show(b.ctx, it.x, it.y, reading(it, w, w.time, at), it.dir)
    }
    if (time < falls.from && !it.aside) return look.show(b.ctx, it.x, it.y, reading(it, w, time, 14), -1)
    falling(b, R(it.x), R(it.y), it.aside ? w.time : time, !it.aside && time > flies, w.reduced)
  },
}

const reading = (it, w, t, seat) => ({
  act: 'work',
  job: 'reads',
  holds: 'newspaper',
  n: ((Math.floor(t) % 8) + 8) % 8,
  mouth: w.line?.it === it && !w.reduced ? [1, 2, 0][Math.abs(Math.floor(t * 8)) % 3] : 0,
  gaze: it.telling ? 0 : -1,
  seat,
})

export const otis = () => ({
  kind,
  id: 'otis',
  driven: true,
  blocked: 'stop',
  span: [falls.from, falls.to],
  path: (it, w, t) =>
    it.aside || it.land.state.fireside
      ? [it.x, it.y]
      : (([col, row]) => spotOf({ ...sized, land: it.land }, col, row))(soles(t)),
  x: 7600 + 16 * (table.col + 0.5),
  y: 1284 + 16 * table.row,
  free: true,
  w: 2 * half,
  h: 34,
  tall: 38,
})
// `spotOf` counts from an upper left corner; his is one square wide and has no height, so it means his soles.
const sized = { w: 16, h: 0 }
