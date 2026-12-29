import { looks } from '../../kit/parts/folk/index.js'
import { cream, ink } from '../../../art/brush.js'
import { ring } from '../../kit/ring.js'
import { done } from '../../kit/parts/finds/done.js'
import { below, go, hookOf, lineOf, pieceAt, standing, xOf } from '../line.js'
import { people } from '../texts.js'
import { asleep } from './inspector.js'
import { placeOn, stair, wayUp } from './outing.js'

// Little Wanting. Whenever the country stands for a while somebody asks whether they are there. They have to
// believe it, all at once, and each of them believes something else.
const size = 16
const middle = (land, room) => pieceAt(land, land.left + room * 640 + 320)?.letter

/** The column of the train the platform begins over, or null while it is below. */
export const deckOf = (land) =>
  below(land, hookOf(land, 'h')) ? null : Math.round((xOf(land, 'h', 8) - land.left) / size)

/** Who does not believe it, and what he says; null when it is true. */
export function doubt(land) {
  const deck = deckOf(land)
  if (deck === null || deck > stair - 2 || deck + 24 < stair + 3) return ['burl', people.burl.stopStair]
  for (let room = 1; room <= 6; room++)
    if (middle(land, room) === 't') return ['bear', people.bear.stopTunnel]
  if (middle(land, 4) !== 'm') return ['odile', people.odile.stopDark]
  if (middle(land, 6) !== 'c') return ['children', people.children.stopBell]
  if (!asleep(land)) return ['inspector', people.inspector.stopAwake]
  return null
}

const patience = 12
/** Everybody is up there by then, and nobody says a word for so long. */
const within = 24
const silence = 8

/** Answer a guard's whistle now, or the children's question in due course. */
export function ask(land) {
  const guard = land.things.find(one=>one.name==='wanting')
  guard.stood=patience+2.6
  guard.asked=1
}

const named = (land, name) => land.things.find((one) => one.name === name && !one.away && !one.gone)
const speak = (it, w, who, text) => w.say(text, named(it.land, who) ?? it)

function begin(it) {
  const { land } = it
  const deck = deckOf(land)
  land.state.outing = { deck, within, time: 0, back: false, trips: new Map() }
  const from = [land.left + 251 * size, land.top + 34 * size]
  it.boots = { along: 0, way: wayUp(land, from, deck + 1.6) }
  it.family = 0
  it.said = 0
}

// The country waits for whoever is still outside, whatever cord is pulled.
function hold(land, outing) {
  const line = lineOf(land)
  if (line.rest !== null) return
  Object.assign(line, { rest: line.phi, speed: 0, part: 0 })
  outing.leaving = true
  outing.back = true
}

const scenes = [
  // One after another.
  (it, w, outing) => outing.time > within + 1,
  // Nothing at all.
  (it, w, outing) => outing.time > within + silence,
  (it, w) => {
    speak(it, w, 'burl', people.burl.platform)
    done(w, it, { y: it.land.top + 15 * size })
    return true
  },
  (it, w, outing) => {
    if (outing.time < within + silence + 3) return false
    if (w.on(it.land, 'case-amble')) {
      it.flash = 1
      const amble = named(it.land, 'amble')
      if (amble) w.call('snap', amble.x, amble.y - 30, amble, 200, { sound: 'stamp' })
      w.set(it.land, 'photograph', true, true)
    }
    return true
  },
  (it, w, outing) => outing.time > within + silence + 7,
  (it, w, outing) => {
    outing.back = outing.leaving = true
    return true
  },
]

function party(it, w, dt, outing) {
  const { land } = it
  outing.time += dt
  hold(land, outing)
  if (!w.on(land, 'arrival') && !outing.back && !asleep(land)) {
    speak(it, w, 'inspector', people.inspector.stopAwake)
    outing.back = true
  }
  const way = outing.back ? -1.5 : 1
  const { boots } = it
  const goes = !(outing.back && w.on(land, 'arrival'))
  if (goes) boots.along = Math.max(0, Math.min(boots.way.long, boots.along + way * 52 * dt))
  if (!outing.back) while (it.said < scenes.length && scenes[it.said](it, w, outing)) it.said++
  if (!outing.back || outing.trips.size) return
  land.state.outing = null
  it.stood = 0
  it.asked = 2
  if (outing.leaving) go(land)
}

const kind = {
  always: true,
  layer: 4,
  start(it) {
    Object.assign(it, { stood: 0, asked: 0, flash: 0, boots: null, family: 0, said: 0 })
  },
  step(it, w, dt) {
    const { land } = it
    const { outing } = land.state
    it.flash = Math.max(0, it.flash - dt * 0.8)
    if (outing) return party(it, w, dt, outing)
    if (!standing(land)) return void (it.stood = it.asked = 0)
    it.stood += dt
    if (w.on(land, 'arrival')) return
    if (!it.asked && it.stood > patience) {
      it.asked = 1
      speak(it, w, 'children', people.children.stopped)
    }
    if (it.asked !== 1 || it.stood < patience + 2.6) return
    const no = doubt(land)
    if (!no) {
      begin(it)
      return ring(w, land, land.left + stair * size, land.top + 18 * size, { to: 60, lasts: 1.2 })
    }
    speak(it, w, ...no)
    // Whoever puts it right meanwhile is asked again.
    it.stood = -8
    it.asked = 0
  },
  paint(it, b, w, t) {
    const { land } = it
    const { outing } = land.state
    if (!outing || !it.boots) return boots(b, land.left + 251 * size, land.top + 34 * size, 0, w, land)
    const at = placeOn(land, it.boots.way, it.boots.along)
    const goes = it.boots.along > 0 && it.boots.along < it.boots.way.long
    boots(b, Math.round(at.x), Math.round(at.y), goes ? it.boots.along : 0, w, land, outing)
    children(it, b, w, t, outing)
    if (it.flash > 0 && !w.reduced) {
      const amble = named(land, 'amble')
      const before = b.ctx.globalAlpha
      b.ctx.globalAlpha = before * it.flash * 0.6
      if (amble) b.disk(cream, amble.x - 8, amble.y - 34, Math.round(14 + 20 * it.flash))
      b.ctx.globalAlpha = before
    }
  },
}

// Very large, in black leather, and nobody has ever seen whose they are. From the day they got off they stand
// at Little Wanting (`halt.js`).
export function pair(b, x, y, along = 0) {
  for (const n of [0, 1]) {
    const step = along ? Math.round(3 * Math.max(0, Math.sin(along * 0.16 + n * Math.PI))) : 0
    const ahead = along ? Math.round(3 * Math.cos(along * 0.16 + n * Math.PI)) : 0
    const [u, v] = [x - 11 + n * 11 - ahead, y - step]
    b.d(ink, u, v - 17, 10, 17)
    b.d(ink, u - 4, v - 7, 14, 7)
    b.d('#4a4468', u + 1, v - 16, 8, 10)
    b.d('#6b6790', u + 1, v - 16, 2, 9)
    b.d('#4a4468', u - 3, v - 6, 12, 4)
    b.d('#c57351', u + 1, v - 16, 8, 1)
  }
}
function boots(b, x, y, along, w, land, outing) {
  if (w.on(land, 'arrival') && !outing) return
  pair(b, x, y, along)
}

function children(it, b, w, t, outing) {
  const trip = outing.trips.get('pipkin')
  if (!trip) return
  const there = trip.along >= trip.way.long
  for (let n = 0; n < 5; n++) {
    const { x, y } = placeOn(it.land, trip.way, trip.along - 16 - n * 11)
    if (trip.along < 16 + n * 11) continue
    const hop = there || w.reduced ? 0 : Math.round(3 * Math.abs(Math.sin(t * 9 + n)))
    const pose = { act: 'idle', n: 0, gaze: there ? 1 : 0, blink: (t + n * 0.8) % 3.4 < 0.13 }
    looks.pupil.show(b.ctx, Math.round(x), Math.round(y) - hop, pose, outing.back ? 1 : -1)
  }
}

/** Watches over the whole train, whenever the country stands. */
export const wanting = (land) => ({
  kind,
  id: 'wanting',
  sets: 'arrival',
  x: land[0] + stair * size,
  y: land[1] + 17 * size,
  w: 16,
  h: 16,
  free: true,
  era: 'now',
})
