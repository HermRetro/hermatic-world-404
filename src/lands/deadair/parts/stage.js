import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { hand } from '../../kit/parts/loads/holders.js'
import { still } from '../../kit/paint/decor.js'
import { yOf } from '../places.js'
import { people as voices, talks } from '../texts.js'

// The Quiz has only answers left. What is asked for has to stand on the empty stand at the right, and the last answer
// is nobody: she sits down beside the stand, and nobody is seen to take his place on it.
const R = Math.round
const floor = yOf(74)
const { quizmaster: words } = voices
const answers = ['chair', 'sun']
const patience = 2
const half = 17
/** He is a long dog: his paws are on the stand when the middle of him is beside it. */
const long = 14

/** What is asked for now: 'chair', 'sun', 'nobody', or null once everything was answered. */
export function asked(land, w) {
  if (w.on(land, 'answer')) return null
  return answers.find((name) => !w.on(land, 'quiz-' + name)) ?? 'nobody'
}

const named = (land, name) => land.things.find((one) => one.name === name)
const master = (it) => named(it.land, 'quizmaster')

// Kind and quiet applause. The starlings under the roof only mind the loud one.
function applaud(it, w, seconds = 3) {
  const people = named(it.land, 'crowd')
  if (people) people.claps = Math.max(people.claps, seconds)
  w.noise('applause', it.x + 300, floor - 40)
}

function say(it, w, what) {
  const lines = [what].flat()
  w.say(
    lines.map((line) =>
      Array.isArray(line) ? { text: line[1], it: named(it.land, line[0]) ?? master(it) } : line,
    ),
    master(it),
  )
}

// ---- the stand

function start(it) {
  Object.assign(it, { down: 0, prop: null, held: 0, waits: 0, nobody: false, told: false })
}

const lying = (one, w) =>
  one.moved !== undefined && one !== w.carried && !one.gone && one.under && w.here(one)
const lies = (it, w, one) =>
  lying(one, w) && Math.abs(one.x - it.x) < half + 4 && Math.abs(one.y - it.y) < 10

function takes(it, w, one) {
  const { land } = it
  it.prop = one
  it.held = 0
  const right = answers.includes(one.what) && !w.on(land, 'quiz-' + one.what)
  applaud(it, w)
  if (!right || asked(land, w) === 'nobody') return say(it, w, words.wrong)
  w.set(land, 'quiz-' + one.what, true, true)
  w.noise('chime', it.x, it.y - 40)
  say(it, w, talks.point)
}

// A thing that has been on the stand is brought to the end of the stage, where she can get it back.
function clears(it, w, dt) {
  it.held += dt
  const { prop } = it
  if (prop === w.carried || !lies(it, w, prop)) return void (it.prop = null)
  if (it.held < 3.4) return
  // Not onto whatever lies there already.
  const free = (x) => !it.land.things.some((one) => lying(one, w) && Math.abs(one.x - x) < 10)
  hand(w, prop, [8, -8].map((dx) => it.edge + dx).find(free) ?? it.edge, floor)
  w.noise('slide', prop.x, floor)
  it.prop = null
}

const stand = {
  layer: -1,
  start,
  step(it, w, dt) {
    const { land } = it
    const h = w.hero
    const press =
      it.nobody || it.prop || (h.ground && Math.abs(h.x - it.x) < half && Math.abs(h.y - it.y) < 6)
    it.down = Math.max(0, Math.min(1, it.down + (press ? dt * 5 : -dt * 4)))
    if (it.prop) return clears(it, w, dt)
    if (w.on(land, 'answer')) return void (it.nobody = false)
    const one = w.ticks % 6 === 0 && land.things.find((other) => lies(it, w, other))
    if (one) return takes(it, w, one)
    if (asked(land, w) !== 'nobody') return
    const upon = h.ground && Math.abs(h.x - it.x) < half - 2 && Math.abs(h.y - it.y) < 6
    if (upon && !it.told) say(it, w, words.somebody)
    it.told = upon
    // Somebody whom one does not see lies down beside her, and that is on the stand.
    const dog = named(land, 'dot-dog')
    const print = w.gear.tools.pocket.print
    const emptyShoes = print && Math.abs(print.x - it.x) < half && Math.abs(print.y - it.y) < 6
    const asleep =
      h.sit > 0.5 && dog?.lies && Math.abs(dog.x - it.x) < half + long && Math.abs(dog.y - it.y) < 10
    const nobody = !upon && !!(emptyShoes || asleep)
    if (nobody && !it.nobody) {
      w.call('step', it.x, it.y, it, 160)
      w.noise('land', it.x, it.y, { material: 'wood', weight: 0.55, volume: 0.55, range: 160 })
    }
    it.nobody = nobody
    it.waits = nobody ? it.waits + dt : 0
    if (it.waits > patience) opens(it, w)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const drop = R(it.down * 3)
    plinth(b.ctx, x, y)
    b.d(ink, x - half, y - 6 + drop, half * 2, 5)
    b.d('#ed965b', x - half + 1, y - 5 + drop, half * 2 - 2, 3)
    b.d('#fff3bb', x - half + 1, y - 5 + drop, half * 2 - 2, 1)
    // The lamp over an empty stand is on as soon as nobody is asked for.
    if (it.side === 'right' && asked(it.land, w) !== 'nobody') return
    b.d('#fff3bb', x - 5, y - 63, 11, 3)
    emit(b.ctx, x, y - 40, 54, '#ffcc87', 0.7)
  },
}

const plinth = still(48, 74, ({ d, line }) => {
  // The foot, and an arm with a shade that looks down on whoever stands there.
  d(ink, 5, 70, 38, 4)
  d('#24387a', 6, 71, 36, 2)
  line(ink, 43, 72, 43, 6, 3)
  line('#a9c0f2', 43, 72, 43, 6)
  line(ink, 43, 6, 28, 3, 3)
  line('#a9c0f2', 43, 6, 28, 3)
  d(ink, 20, 2, 10, 4)
  for (let n = 0; n < 6; n++) d(n < 5 ? '#3f62a8' : ink, 22 - n, 4 + n, 6 + n * 2, 1)
  d(ink, 16, 11, 17, 1)
})

function opens(it, w) {
  const desk = it.land.things.find((one) => one.kind === table)
  it.nobody = false
  done(w, desk, { sets: 'answer' })
  applaud(it, w, 6)
  const people = named(it.land, 'crowd')
  if (people) Object.assign(people, { rises: true, looks: it.x })
  it.land.state.ovation = w.time
  say(it, w, talks.result)
}

/** A stand of the Quiz. `edge` is where a thing is put afterwards, `side: 'left'` the one somebody stands on. */
export const place = (options) => ({
  kind: options.side === 'left' ? { ...stand, start, step() {} } : stand,
  w: 34,
  h: 60,
  ...options,
})

// ---- the desk

const drawn = still(56, 34, ({ d }) => {
  d(ink, 0, 4, 56, 30)
  d('#24387a', 1, 5, 54, 28)
  d('#3f62a8', 1, 5, 54, 2)
  for (let x = 6; x < 52; x += 8) d('#1a2b66', x, 10, 2, 22)
  d(ink, 0, 2, 56, 5)
  d('#ed965b', 1, 3, 54, 3)
  d('#fff3bb', 1, 3, 54, 1)
})

// Three cut-outs in the brass fascia. Before a correct answer the
// filament shows a dull silhouette, after it the whole shape glows.
function panel({ d, disk }, x, y, which, on) {
  const lit = on ? '#fff3bb' : '#917485'
  d(ink, x - 7, y - 7, 15, 15)
  if (which === 0) {
    d(lit, x - 4, y - 5, 2, 10)
    d(lit, x - 4, y, 9, 2)
    d(lit, x + 3, y + 2, 2, 3)
  } else if (which === 1) {
    disk(lit, x, y, 3)
    for (const n of [-5, 4]) {
      d(lit, x + n, y - 1, 2, 2)
      d(lit, x - 1, y + n, 2, 2)
    }
  } else {
    // Two prints under the empty bulb.
    for (const n of [-1, 1]) {
      d(lit, x + n * 3 - 1, y + n - 3, 3, 4)
      d(lit, x + n * 3 - 1, y + n + 2, 3, 2)
    }
  }
}

const table = {
  layer: -1,
  start(it, w) {
    it.lid = w.on(it.land, 'answer') ? 1 : 0
  },
  box: (it) => ({ left: it.x - 28, right: it.x + 28, top: it.y - 32, bottom: it.y, ledge: true }),
  step(it, w, dt) {
    const { state } = it.land
    if (w.on(it.land, 'answer')) it.lid = Math.min(1, it.lid + dt * 0.8)
    if (state.ovation && w.time - state.ovation > 7) {
      state.ovation = 0
      const people = named(it.land, 'crowd')
      if (people) Object.assign(people, { rises: false, looks: null })
    }
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    drawn(b.ctx, x, y)
    // Three small lamps on its front, one for every answer that was given.
    const given = [...answers.map((name) => w.on(it.land, 'quiz-' + name)), w.on(it.land, 'answer')]
    for (const [n, on] of given.entries()) panel(b, x - 17 + n * 17, y - 14, n, on)
  },
  near(it, b) {
    glass(b, R(it.x) - 14, R(it.y) - 32, it.lid)
  },
}

// The cover swings up on its hinge at the left.
function glass({ d, line }, x, y, lid) {
  if (lid >= 1) {
    line('#a9c0f2', x - 11, y - 24, x - 11, y - 1, 2)
    return
  }
  const a = (lid * Math.PI) / 2
  const [u, v] = [R(Math.cos(a) * 22), R(Math.sin(a) * 22)]
  line('#a9c0f2', x - 11, y - 24, x - 11 + u, y - 24 - v, 2)
  d('#a9c0f2', x - 11, y - 24, 1, 23)
  d('#a9c0f2', x + 11, y - 24, 1, 23)
  d('#fff8e0', x - 8, y - 20, 1, 9)
}

/** The desk. Under its glass lies what one can win. */
export const desk = (options) => ({ kind: table, w: 56, h: 32, ...options })
