import { toward } from '../../../kit/numbers.js'
import { startling } from '../../../kit/parts/creatures/being.js'
import { prints } from '../../texts.js'
import { asleep, puffin, refusal, telescope } from '../../look/puffins.js'
import { atEase, atWork, settled } from './ease.js'
import { fault, flown, lines, means } from './grammar.js'

// Four puffins at a mast. They read what is hoisted there, stamp and do it, to the letter. What cannot be done or
// makes no sense they answer with a little NOT on a stick of their own, and no harm is done.
const R = Math.round
// How long they look, nod and stamp; the house is heavy and takes them longer.
const [look, nod, stamping, heave] = [0.4, 0.3, 1.2, 5]
const sideOf = (n) => Number(!!n)

const targets = ({ land }, order, mast) =>
  land.things.filter(
    ({ kind, obeys, by }) =>
      kind.obey && [obeys].flat().some((name) => means(order, name)) && (!by || by.includes(mast)),
  )
/** Everything by that name, whether they reach it or not: they know where it is. */
const known = ({ land }, order) =>
  land.things.find(({ obeys }) => obeys && [obeys].flat().some((name) => means(order, name)))

function turnTo(it, mood, w) {
  if (mood === 'clap') w.noise('applause', it.x, it.y, { volume: 0.35, pitch: 0.8 })
  if (mood === 'laugh') w.noise('giggle', it.x, it.y, { pitch: 0.72 })
  it.mood = mood
  it.at = w.time
}
// What they make of it is read by whoever stands near them.
const tell = (it, w, name) => {
  const { x, y } = w.hero
  if (Math.abs(x - it.x) > 260 || Math.abs(y - it.y) > 130) return
  if (prints.crew[name]) w.beside = { text: prints.crew[name], until: w.time + 5 }
}

/** The sentence is over: whatever obeyed it hears so. */
export function release(it, w) {
  const { obeyed } = it
  it.obeyed = null
  if (!obeyed) return
  for (const one of obeyed.who) one.kind.unsaid?.(one, w, obeyed.order)
}

function refuse(it, w, name) {
  turnTo(it, 'doubt', w)
  tell(it, w, it.many === 1 ? 'alone' : name)
  w.noise('puffin', it.x, it.y, { pitch: 0.76 })
}

// They have read it and stamped. Now it happens, or it does not.
function carryOut(it, w, entry) {
  const order = { ...entry.read, mast: it.mast }
  const who = targets(it, order, it.mast)
  const answers = who.map((one) => one.kind.obey(one, w, order) !== false)
  const only = who.filter((_, n) => answers[n])
  it.obeyed = { order, who: only }
  entry.obeyed = w.time
  const says = only.map((one) => one.kind.told?.(one, order)).find(Boolean)
  const shows = !order.act || (order.act === 'where' && !order.turned)
  const at = only[0] ?? known(it, order)
  if (at) it.sees = Math.sign((order.thing === 'she' && !order.except ? w.hero.x : at.x) - it.x) || 1
  if (says === 'laugh') {
    turnTo(it, 'laugh', w)
    tell(it, w, order.turned ? 'away' : 'come')
    return
  }
  if (shows) turnTo(it, 'point', w)
  else if (only.length) turnTo(it, 'haul', w)
  else if (who.length) return refuse(it, w, 'impossible')
  else {
    turnTo(it, 'shrug', w)
    tell(it, w, 'distant')
    return
  }
  if (says) tell(it, w, says)
  const key = entry.clips.filter(Boolean).join()
  if (it.known.has(key)) return
  it.known.add(key)
  it.claps = true
  if (!says) tell(it, w, 'new')
}

function consider(it, w) {
  const entry = flown(it.land, it.mast)
  if (entry === it.entry) return
  release(it, w)
  it.entry = entry
  it.claps = false
  if (!entry || entry.obeyed !== undefined) return turnTo(it, 'idle', w)
  if (!entry.spread) {
    turnTo(it, 'limp', w)
    return tell(it, w, 'limp')
  }
  turnTo(it, 'look', w)
}

// From one thing they do to the next.
const next = {
  look(it, w, age) {
    if (age < look) return
    const { read, clips } = it.entry
    if (!read) return refuse(it, w, fault(clips))
    turnTo(it, read.nothing ? 'shrug' : 'nod', w)
  },
  nod(it, w, age) {
    if (age < nod) return
    it.beats = 0
    const order = it.entry.read
    it.heavy =
      order.act && order.act !== 'where' && targets(it, order, it.mast).some((one) => one.kind.heavy)
    w.noise('puffin', it.x, it.y, { volume: 0.62 })
    turnTo(it, 'stamp', w)
  },
  stamp(it, w, age) {
    const long = it.heavy ? heave : stamping
    const beats = it.heavy ? 5 : 3
    if (age * (beats / long) > it.beats && it.beats < beats) {
      it.beats++
      w.call('step', it.x, it.y, it, 140)
      w.noise('step wood', it.x, it.y, { size: it.heavy ? 1.25 : 0.75, volume: 0.75 })
      w.puff({ x: it.x, y: it.y - 1, vy: -12, spread: 24, wide: 26, count: 4, life: 0.4 })
    }
    // What is heavy sets off when they have stamped five times, and it counts for itself.
    if (age >= long) carryOut(it, w, it.entry)
  },
  haul(it, w, age) {
    if (age > 1.3) turnTo(it, it.claps ? 'clap' : 'idle', w)
  },
  point(it, w, age) {
    if (age > 3) turnTo(it, it.claps ? 'clap' : 'idle', w)
  },
  clap(it, w, age) {
    if (age > 1.8) turnTo(it, 'idle', w)
  },
  shrug(it, w, age) {
    if (age > 3) turnTo(it, 'idle', w)
  },
  laugh(it, w, age) {
    if (age > (it.obeyed?.order.turned ? 5 : 3)) turnTo(it, 'idle', w)
  },
}

// The rock rises and falls, and each of them stands on it.
function ground(w, x, y) {
  for (let v = -30; v < 30; v++) if (w.plane.filled(R(x), R(y) + v, R(y) + v + 1)) return R(y) + v
  return R(y)
}

const crewKind = {
  always: true,
  layer: 1,
  start(it, w) {
    it.feet = it.seats.map((dx) => ground(w, it.x + dx, it.y))
    settled(it)
    it.mood = 'idle'
    it.at = -9
    it.entry = undefined
    it.obeyed = null
    it.known = new Set()
    it.claps = it.heavy = false
    it.sees = 1
    it.fear = it.stick = it.aloft = 0
    it.beats = 0
  },
  hear(it, w, { name }) {
    if (startling.has(name)) it.fear = 1.4
  },
  step(it, w, dt) {
    it.fear = Math.max(0, it.fear - dt)
    consider(it, w)
    next[it.mood]?.(it, w, w.time - it.at)
    if (it.mood === 'idle' && !it.fear) atEase(it, w, dt, ground)
    else atWork(it, dt)
    const doubt = it.mood === 'doubt' && w.time - it.at > 0.9
    it.stick = toward(it.stick, sideOf(doubt), dt * 3)
    it.aloft = toward(it.aloft, it.lifted?.(it, w) ?? 0, dt * 0.8)
  },
  regard(it, w, x) {
    if (it.mood !== 'idle') return
    it.sees = Math.sign(x - it.x) || 1
    turnTo(it, 'point', w)
  },
  paint(it, b, w, t) {
    const age = w.time - it.at
    for (let n = 0; n < it.many; n++) one(it, b, w, w.reduced ? 0 : t, n, age)
    if (it.stick > 0.05)
      refusal(
        b,
        R(it.x + it.seats[it.many - 1] + 13),
        it.feet[it.many - 1],
        1,
        it.stick,
        w.reduced ? 0 : t,
      )
  },
}

function one(it, b, w, t, n, age) {
  const bird = it.birds[n]
  const x = R(bird.x)
  let y = bird.y
  const h = w.hero
  const inward = Math.sign(it.x + it.lineX - x) || 1
  let dir = Math.abs(h.x - x) < 90 ? Math.sign(h.x - x) || 1 : n % 2 ? -1 : 1
  let mood = 'stand'
  const more = { step: 0, hop: 0, sits: false, vest: it.many === 1 }
  const beat = Math.floor(t * 5 + n) % 2
  if (it.aloft > 0) {
    // Nobody said that they were to stay down.
    y -= R(it.aloft * it.lift * 16 + Math.sin(t * 2 + n) * 2)
    mood = 'wings'
  } else if (it.fear > 0) mood = 'flat'
  else if (it.mood === 'idle' && bird.walks) {
    dir = bird.walks
    more.step = w.reduced ? 0 : 1 + (Math.floor(x / 5) & 1)
  } else if (it.mood === 'idle' && bird.sleeps) {
    return asleep(b, x, y, n % 2 ? -1 : 1, t + n * 1.3, { cap: bird.sleeps > 1, dye: it.dye })
  } else if (it.mood === 'idle' && bird.beside) {
    // As close as is polite, and looking where she looks.
    more.sits = true
    dir = h.dir
  } else if (it.mood === 'idle') {
    // The one at the Crown did it all alone, and is out of breath.
    if (it.many === 1 && w.time - it.at < 9 && !w.reduced) more.hop = Math.floor(t * 4) % 2
    // Now and then one of them looks about, and what is said on the relay all of them watch.
    const talk = it.land.state.talk?.now
    if (talk) [dir, mood] = [Math.sign(it.x + it.toyX - x) || 1, 'stand']
    else if (Math.floor(t / 2.4 + n * 1.7) % 5 === 0) mood = 'up'
  } else if (it.mood === 'look' || it.mood === 'nod') {
    dir = inward
    mood = 'up'
    if (it.mood === 'nod' && n === 1) more.hop = R(2 * Math.abs(Math.sin(age * 10)))
  } else if (it.mood === 'stamp') {
    dir = inward
    const pace = it.heavy ? 1 : 2.5
    more.step = w.reduced ? 0 : (age * pace) % 1 > 0.5 ? 1 + (n % 2) : 0
  } else if (it.mood === 'haul') {
    dir = inward
    mood = 'wings'
    more.hop = R(3 * Math.abs(Math.sin(t * 5 + n)))
  } else if (it.mood === 'clap') mood = beat ? 'wings' : 'stand'
  else if (it.mood === 'point') [dir, mood] = [it.sees, 'point']
  else if (it.mood === 'laugh') mood = age < 0.4 ? 'wings' : 'laugh'
  else if (it.mood === 'limp') mood = 'tilt'
  else if (it.mood === 'doubt') dir = Math.floor(age * 1.4 + n) % 2 ? 1 : -1
  else if (it.mood === 'shrug') {
    dir = it.sees
    mood = n === 0 ? 'stand' : age % 1.5 > 0.9 ? 'wings' : 'up'
  }
  puffin(b, x, y, dir, mood, { ...more, dye: it.dye })
  if (it.mood === 'shrug' && n === 0 && !it.entry?.read?.nothing) telescope(b, x, y, dir)
}

/**
 * The puffins of a mast; their square is the one at its foot. `seats` is how far from the pole each of them stands,
 * in pixels, `toy` where their toys are. `lifted(it, w)` is 1 while they hang under the roof themselves, `lift`
 * squares up.
 */
export const crew = ({ mast, seats = [-44, -30, 32, 46], ...more }) => ({
  kind: crewKind,
  // On the old page nobody has come here yet.
  era: 'now',
  id: 'crew-' + mast,
  mast,
  many: seats.length,
  w: 100,
  h: 18,
  lift: 9,
  ...more,
  seats,
})

/** All that was said from the masts is over. */
export function dismiss(land, w) {
  const left = lines(land)
  for (const it of land.things)
    if (it.kind === crewKind && it.entry && left[it.mast] !== it.entry) {
      release(it, w)
      it.entry = left[it.mast]
      it.mood = 'idle'
    }
}
