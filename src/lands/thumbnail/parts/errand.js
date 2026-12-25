import { corner } from '../lattice.js'
import { murmurs, people } from '../texts.js'

// Now and then Luz looks at the evening from the ledge. For that she puts out her lamp, walks out where the
// wall was, comes back and lights it again. Who has seen it once knows how her front door works. Since she has
// lent out the glass she stays at the stove.
const size = 16
const first = 4
const between = 210
const looks = 5
const near = 300
// What she does one after the other, and where she stands meanwhile, in squares from her place at the bench.
const ways = {
  lamp: [-5, 0],
  ledge: [-12, 0],
  view: [-12, 0],
  inside: [-5, 0],
  before: [-9, 0],
  kiln: [9, 0],
}

const kind = {
  always: true,
  start(it, w) {
    it.now = 'home'
    it.wait = first
    it.knocks = 0
    it.luz = it.land.things.find((one) => one.name === 'luz')
    it.lamp = it.land.things.find((one) => one.name === 'lamp-c')
    // The game was closed while she was outside. She has long been back.
    if (!it.land.kept.luzOut) return
    it.land.kept.luzOut = false
    if (!it.lamp.lit) it.lamp.kind.use(it.lamp, w)
  },
  step(it, w, dt) {
    const { luz, lamp, land } = it
    const h = w.hero
    const here = Math.abs(h.x - luz.x) < near && Math.abs(h.y - luz.y) < 90
    const there = it.now !== 'home' && Math.abs(luz.x - luz.homeX - ways[it.now][0] * size) < 2
    const go = (now, wait = 0) => Object.assign(it, { now, wait })
    const pull = () => {
      lamp.kind.use(lamp, w)
      w.noise('click', lamp.x, lamp.y - 30)
      land.kept.luzOut = !lamp.lit
    }
    if (it.wait > 0 && (it.now !== 'home' || (here && !luz.telling))) it.wait -= dt
    if (it.wait > 0 || stands(it, w)) return
    if (it.now === 'home') {
      if (here && lamp.lit && !w.on(land, 'lent')) {
        go('lamp')
        if (!w.line) w.say(people.luz.door, luz, { murmur: true })
      }
    } else if (it.now === 'lamp') {
      // Somebody was quicker at the cord. Then she only goes back to work.
      if (!lamp.lit) go('home', between)
      else if (there) {
        pull()
        go('ledge', 0.7)
      }
    } else if (it.now === 'ledge') {
      if (there) go('view', looks)
    } else if (it.now === 'view') {
      go('inside')
    } else if (there) {
      if (!lamp.lit) pull()
      land.kept.luzOut = false
      go('home', between)
    } else if (lamp.lit && luz.x < lamp.x - 5 * size) knock(it, w)
  },
}

// Somebody is in the wall just as she wants to go through it. There is no hurry.
const threshold = corner[0] + 128 * size + 8
function stands(it, w) {
  const h = w.hero
  const within = Math.abs(h.x - threshold) < 14 && Math.abs(h.y - it.luz.y) < 40
  const wants = (it.now === 'ledge' && it.luz.x > threshold) || it.now === 'view'
  it.blocked = within && wants && !it.lamp.lit
  if (!it.blocked) return (it.said = false)
  if (!it.said && !w.line) w.say(people.luz.waiting, it.luz, { murmur: true })
  it.said = true
  it.wait = 0.4
  return true
}

// The light is on and she is on the wrong side of it.
function knock(it, w) {
  it.wait = 6
  if (!it.luz.awake || w.line) return
  w.noise('knock', it.luz.x + 20, it.luz.y - 24)
  w.say(murmurs.ledge, it.luz, { murmur: true })
}

/** Keeps the time for it. Luz is told by `outside` where to go. */
export const errand = { id: 'errand', kind, w: 16, h: 16, free: true }

const at = (now) => (w, it) => it.land.things.some((one) => one.kind === kind && one.now === now)

const waits = (_, it) =>
  it.land.things.some((one) => one.kind === kind && one.blocked && one.now === 'ledge')
// Forty seconds at the bench, twenty at the kiln.
const blows = (w) => w.time % 60 > 40

/** For the `at` of Luz. */
export const outside = [
  { when: waits, to: ways.before, face: -1 },
  { when: at('lamp'), to: ways.lamp, face: -1 },
  { when: at('ledge'), to: ways.ledge, face: -1 },
  { when: at('view'), to: ways.view, face: -1 },
  { when: at('inside'), to: ways.inside, face: -1 },
  { when: blows, to: ways.kiln, face: 1 },
]
