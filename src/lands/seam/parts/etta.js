import { cream, ink } from '../../../art/brush.js'
import { ring } from '../../kit/ring.js'
import { person } from '../../kit/parts/folk/person.js'
import { groundAt } from '../../kit/steer.js'
import { size } from '../../kit/tiles.js'
import { act } from '../../kit/stance.js'
import { dry, lineAt, wet } from './line.js'
import { floorOf, onSide } from './sides.js'
import { holeOf } from './tank.js'

// Etta. Her work is the line: she sewed it, and she goes along it on whatever storey the girl is. West of it she
// is a spider, east of it an octopus, and in the middle of a sentence both. Where there is no floor she goes
// along the wall, which is no trouble with eight feet, and lets herself down on a thread of her own.
const R = Math.round
const speed = { walk: 40, feed: 72 }
// How far from the line she works, how long on one side, and how far her feet may be from those of the girl.
const spots = [52, 76, 44, 92]
const aside = [150, 128, 172]
const turnEvery = 20
const storey = 5 * size
const seen = { x: 400, y: 230 }
const feedFor = 7

// Give the reader room at the glass, the weighing pan and the five gaps.
// Keep the landing clear when she first appears. After that the reader
// can walk up to her and talk without chasing her down the shelf.
function crowded(it, x, y) {
  if (!it.turned && Math.abs(it.arrival.x - x) < 45 && Math.abs(it.arrival.y - y) < 43) return true
  const { land } = it
  const close = (from, to, row) =>
    x > lineAt(land, from) && x < lineAt(land, to) && Math.abs(y - floorOf(row)) < 40
  return close(102, 112, 32) || close(150, 161, 29) || close(139, 154, 52)
}

/** Where she could work beside the line just now, or null if there is no floor on that side. */
function spotAt(it, w, side) {
  const { line } = it.land.state
  const list = it.shy ? aside : spots
  for (let n = 0; n < list.length; n++) {
    const x = line + side * list[(it.turned + n) % list.length]
    const y = groundAt(w, x, w.hero.y, storey)
    if (y === null || crowded(it, x, y)) continue
    if ([-20, 0, 20].every((dx) => !w.plane.filled(R(x) + dx, y - 32, y - 7)))
      return { x, y }
  }
  return null
}

/** Beside the line if there is a floor on either side of it, or else on her thread before it. */
function workAt(it, w) {
  const floor = spotAt(it, w, it.shore) ?? spotAt(it, w, -it.shore)
  return floor ?? bedAt(it, w)
}

// The slider of the zip is her bed: she hangs below it as long as the lamp over the tank is out.
function bedAt(it, w) {
  const { line } = it.land.state
  const floor = groundAt(w, line - 14, w.hero.y, storey) ?? w.hero.y
  for (const off of [-14, 14, -26, 26, -56, 56, -88, 88]) {
    const x = line + off
    for (const rise of [76, 58, 40]) {
      const y = floor - rise
      if (!crowded(it, x, y) && [-22, 0, 22].every((u) => !w.plane.filled(R(x) + u, R(y) - 33, R(y))))
        return { x, y, hangs: true }
    }
  }
  return { x: line, y: floor - 30, behind: true }
}

// The edge of the front desk, with all feet but four on the wall.
const deskAt = (it) => ({ x: lineAt(it.land, 57), y: floorOf(35), feeds: true })

const inHall = (it, { x, y }) =>
  x > lineAt(it.land, 40) && x < lineAt(it.land, 120) && y > floorOf(20) && y < floorOf(39)

/** Once in every visit, when the girl has been in the hall for a while and the desk is dry. */
function hungry(it, w, dt) {
  const { state } = it.land
  if (it.fed || state.line < lineAt(it.land, 60) || w.on(it.land, 'night')) return false
  if (!inHall(it, w.hero)) return it.feeds
  it.waited += dt
  return it.waited > 24
}

function feed(it, w, dt) {
  const { state } = it.land
  if (!state.feeding) {
    state.feeding = true
    it.pinched = 0
    w.say(it.lines.feeding, it, { murmur: true })
  }
  it.pinched += dt
  const pinch = Math.floor(it.pinched / 0.8)
  if (pinch !== it.pinch && state.tank) {
    it.pinch = pinch
    w.noise('sand', holeOf(state.tank), it.y - 40, { soft: true })
    w.puff({
      x: holeOf(state.tank),
      y: it.y - 40,
      vy: 6,
      spread: 6,
      wide: 6,
      count: 3,
      gravity: 60,
      life: 0.5,
      colors: ['#ffb37a', '#fff0a0', '#d98a86'],
    })
  }
  if (it.pinched < feedFor) return
  it.fed = true
  it.feeds = state.feeding = false
}

/** She sees that the line has gone, and says so with a breath. */
function notice(it, w) {
  const { line, led } = it.land.state
  if (Math.abs(line - it.knows) < size || w.ticks - led < 30) return
  it.knows = line
  if (!it.awake || it.sleeping) return
  w.noise('sigh', it.x, it.y - 20)
  ring(w, it.land, it.x, it.y - 24, { to: 18 })
}

/** Every so often she goes over to the other side, and takes her sentence with her. */
function changeSides(it, w, dt) {
  it.turning += dt
  if (it.turning < turnEvery || it.telling || w.line?.it === it) return
  it.turning = 0
  it.turned++
  it.shore = -it.shore
  if (Math.hypot(w.hero.x - it.x, w.hero.y - it.y) > 240 || w.line || w.paper) return
  if (it.turned % 3 === 1) w.say(it.lines.crossing, it, { murmur: true })
}

function walkTo(it, w, goal, dt) {
  const far = { x: goal.x - it.x, y: goal.y - it.y }
  const h = w.hero
  const unseen = (at) => Math.abs(h.x - at.x) > seen.x || Math.abs(h.y - at.y) > seen.y
  const way = Math.hypot(far.x, far.y)
  if (it.newcome || (unseen(it) && (unseen(goal) || way > 160))) {
    it.newcome = false
    Object.assign(it, { x: goal.x, y: goal.y })
    return false
  }
  if (way < 1) return false
  const u = Math.min(1, ((goal.feeds ? speed.feed : speed.walk) * dt) / way)
  if (Math.abs(far.x) > 1) it.dir = Math.sign(far.x)
  // Along the floor as long as there is one.
  const x = it.x + far.x * u
  const floor = goal.hangs ? null : groundAt(w, x, it.y, 10)
  it.x = x
  it.y = floor !== null && Math.abs(far.x) > 2 ? floor : it.y + far.y * u
  it.wall = floor === null
  return true
}

/** What has just come true near her she remarks on, once. `occasions` is a list of `[line, test]`. */
function remark(it, w, dt) {
  it.polled += dt
  if (it.polled < 0.4) return
  it.polled = 0
  // What was so before she looked up is no news.
  it.known ??= new Set(it.occasions.filter(([, test]) => test(w, it)))
  for (const one of it.occasions) {
    if (it.known.has(one) || !one[1](w, it)) continue
    it.known.add(one)
    it.due.push(one[0])
  }
  if (!it.due.length || it.sleeping || w.line || w.paper || it.telling) return
  if (Math.hypot(w.hero.x - it.x, w.hero.y - it.y) > 260) return
  w.say(it.lines[it.due.shift()], it, { murmur: true })
}

function stepped(base) {
  return (it, w, dt) => {
    const night = w.on(it.land, 'night')
    // Whoever puts out the lamp does not want to hear the rest.
    if (night && it.telling) base.leave(it, w)
    if (it.newcome) it.arrival = { x: w.hero.x, y: w.hero.y }
    it.shy = !!it.discreet?.(w, it)
    notice(it, w)
    changeSides(it, w, dt)
    it.feeds = hungry(it, w, dt)
    if (!it.feeds) it.land.state.feeding = false
    const goal = night ? bedAt(it, w) : it.feeds ? deskAt(it) : workAt(it, w)
    // She does not walk away from somebody who is talking to her.
    const walks = !it.telling && walkTo(it, w, goal, dt)
    // The crawl below the shelf is narrower than her legs. She takes
    // the far side of the masonry until the next opening.
    if (!it.telling && (goal.behind || w.plane.filled(R(it.x), R(it.y) - 24, R(it.y) - 9))) {
      it.away = true
      return
    }
    it.hangs = !!goal.hangs || !!it.wall
    it.homeX = it.x
    it.homeY = it.y
    it.act = night && !walks && !it.telling ? 'lie' : undefined
    it.face = walks ? it.dir : Math.sign(it.land.state.line - it.x) || 1
    if (goal.feeds && !walks) {
      it.face = -1
      feed(it, w, dt)
    }
    // One stitch after she settles beside the line, then a pause to draw the thread.
    if (night || walks || it.feeds || it.telling || it.sleeping) it.stitch = 0
    else {
      it.stitch = (it.stitch ?? 0) + dt
      if (it.stitch >= 2.8) {
        it.stitch = 0
        const wetSide = it.x >= it.land.state.line
        w.noise('needle', it.x, it.y - 20, { pitch: wetSide ? 0.53 : 0.82, volume: 0.35, range: 250 })
      }
    }
    base.step(it, w, dt)
    it.walking = walks
    remark(it, w, dt)
  }
}

/** Her own thread, from the roof or from wherever it is out of sight. */
function thread(it, { d }, w) {
  const [x, y] = [R(it.x), R(it.y) - 30]
  let top = 4
  while (top < 260 && !w.plane.filled(x, y - top - 4, y - top)) top += 4
  for (let v = 4; v < top + 4; v++) d(v % 5 ? cream : ink, x, y - v)
}

/**
 * `occasions` are what she remarks on. As long as `discreet(w, it)` holds she works a few steps further off: there
 * is something at the line that is not for her to see.
 */
export function etta({ occasions, ...options }) {
  const one = person({
    id: 'etta',
    look: 'etta',
    wears: { wet: (w, it) => it.painted === wet },
    ...options,
  })
  const base = one.kind
  const kind = {
    ...base,
    always: true,
    first: () => -20,
    start(it, w) {
      base.start(it, w)
      Object.assign(it, { shore: -1, turned: 0, turning: 0, waited: 0, fed: false, feeds: false })
      Object.assign(it, { newcome: true, wall: false, hangs: false, polled: 0, due: [], pinch: -1 })
      it.knows = it.land.state.line
      it.known = null
      it.lines = it.land.def.texts
    },
    step: stepped(base),
    // The library is quiet, and so is whoever works there.
    use(it, w, h) {
      if (w.on(it.land, 'night') && it.sleeping) {
        act(h, 'tilt')
        w.say(it.lines.night, it)
        return 'talk'
      }
      return base.use(it, w)
    },
    paint(it, b, w, t) {
      /** @type {[number, number]} */
      const at = [it.x - 60, it.x + 60]
      if (it.hangs) thread(it, b, w)
      for (const side of [dry, wet])
        onSide(b, it, side, at, () => {
          it.painted = side
          base.paint(it, b, w, t)
        })
    },
  }
  return { ...one, kind, occasions, free: true, h: 34 }
}
