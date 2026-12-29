import { still } from '../../kit/paint/decor.js'
import { holderOf } from '../../kit/parts/loads/load.js'
import { rising } from '../../kit/paint/handset.js'
import { callOf, lengthOf, tuneOf } from '../../kit/tunes.js'
import { beaten, meshed } from '../look/gear.js'
import { places, soldier, soldierBox } from '../look/soldiers.js'
import { drawWheel } from '../look/wheel.js'
import { footprints } from './footprints.js'

// The Night Watch. Eight men asleep in a box; to their tune they climb out, come down a bookmark and march along the
// floor, two squares apart, each with a wheel on his hat. They turn about at the wall. They stand when the music
// ends, or when somebody stands in the way of the first, and after ten seconds of silence they go home.
const R = Math.round
const ink = '#17101c'
const call = callOf('nightwatch')
const men = 8
const apart = 32
const pace = 56
const silence = 10
/** How high over his feet the wheel of a man turns. */
export const crown = 34

// Down the bookmark, from the shelf to the floor.
const drop = 48
const slide = 24
const along = Math.hypot(drop, slide)

/** Where a man is who has gone `s` px from the edge of the shelf: `[x, y, whether he slides]`. */
function placeOf(it, n, s) {
  const { edge, shelf, floor } = it
  if (s <= 0) return [Math.min(it.homeX + places[n], edge - s), shelf, false]
  if (s < along) return [edge - (slide * s) / along, shelf + (drop * s) / along, true]
  return [edge - slide + s - along, floor, false]
}
const sOf = (it, n) => it.lead - n * apart
/** How far the first has to have gone for all of them to stand on their marks. */
const home = (it) => it.edge - it.homeX - places[0] - 2
const onMarks = along + (men - 1) * apart

const tag = still(20, 60, ({ d }) => {
  for (let v = 0; v < drop + 4; v++) {
    const u = 14 - R((v * 12) / drop)
    d(ink, u - 1, v, 7, 1)
    d(v % 12 < 2 ? '#ffcc87' : '#9f514b', u, v, 5, 1)
  }
  for (const u of [0, 2, 4]) d('#ffcc87', u, drop + 4, 1, 4)
})

/** Whoever stands on the floor before the first man: how many pixels there still are. */
function ahead(it, w, x, way) {
  let best = Infinity
  const meets = (one, half) => {
    if (one.y < it.floor - 20 || one.y - 30 > it.floor) return
    const far = (one.x - x) * way - half
    if (far > -4 && far < best) best = far
  }
  meets(w.hero, 8)
  // An ink impression holds the line as surely as she does.
  const print=w.gear.tools.pocket.print
  if (print) meets(print,8)
  // What hangs on a pin or under glass is not in their way.
  for (const one of w.awake)
    if (one.weight !== undefined && one !== w.carried && !holderOf(one)) meets(one, one.w / 2)
  return best
}

function marches(it, w, dt) {
  const down = it.lead >= onMarks
  // Before all of them are down there is only one way.
  if (!down) it.way = 1
  const first = it.way > 0 ? 0 : men - 1
  const [x] = placeOf(it, first, sOf(it, first))
  const room = ahead(it, w, x, it.way)
  // On the mark itself he stops at once if somebody waits behind it, else as near as is polite.
  const step = pace * dt
  const passes = it.way > 0 ? it.lead <= onMarks && it.lead + step >= onMarks : false
  if (passes && room < 40) {
    it.lead = onMarks
    return false
  }
  if (room < 14 + step) return false
  it.lead += it.way * step
  if (down && it.way > 0 && it.lead >= it.far) it.way = -1
  else if (down && it.way < 0 && it.lead <= onMarks) it.way = 1
  return true
}

function phase(it, w, name) {
  it.phase = name
  it.since = w.time
  const out = name !== 'sleeps'
  if (!!w.on(it.land, 'watch') !== out) w.set(it.land, 'watch', out)
}

const kind = {
  always: true,
  layer: 2,
  reach: 12,
  start(it, w) {
    Object.assign(it, {
      till: -9,
      sung: -9,
      stir: 0,
      way: 1,
      steps: 0,
      turned: 0,
      drive: null,
      quiet: 0,
    })
    // The shelf ends a little left of the box; below that lies the mark of the last man.
    it.edge = it.homeX - 82
    it.shelf = it.homeY
    it.floor = it.homeY + drop
    it.lead = it.rest = home(it)
    it.far = onMarks + it.range
    it.stands = w.on(it.land, 'blind')
    phase(it, w, 'sleeps')
  },
  prompt: (it, w) => (it.phase !== 'sleeps' || it.stands || w.time - it.sung < 5 ? null : 'Knock'),
  // One of them hums in his sleep how it begins.
  use(it, w) {
    it.sung = w.time
    it.stir = 1.4
    w.noise('knock', it.x, it.y - 10)
    w.noise(call, it.x, it.y - 20, { notes: 2, soft: true })
    return 'operate'
  },
  hear(it, w, { name }) {
    if (it.stands) return
    if (name === call) {
      it.till = w.time + lengthOf(call)
      it.quiet = 0
      if (it.phase === 'sleeps') {
        it.stir = 0.9
        phase(it, w, 'wakes')
      } else if (it.phase === 'returns' || it.phase === 'halts') phase(it, w, 'marches')
    } else if (tuneOf(name) && it.phase === 'sleeps') {
      // They turn over.
      it.stir = 1.2
      w.noise('snore', it.x, it.y - 10)
    }
  },
  step(it, w, dt) {
    it.stir = Math.max(0, it.stir - dt)
    const plays = w.time < it.till
    const last = it.lead
    if (it.phase === 'wakes') {
      if (!it.stir) phase(it, w, 'marches')
    } else if (it.phase === 'marches') {
      if (!plays || !marches(it, w, dt)) {
        phase(it, w, 'halts')
        w.call('thud', it.x, it.floor, it, 200)
      }
    } else if (it.phase === 'halts') {
      it.quiet = plays ? 0 : it.quiet + dt
      // Once the way is free, and as long as it plays, they go on.
      if (plays && marches(it, w, dt)) phase(it, w, 'marches')
      else if (it.quiet > (it.served ? 4 : silence)) phase(it, w, 'returns')
    } else if (it.phase === 'returns') {
      it.lead = Math.max(it.rest, it.lead - pace * 1.6 * dt)
      it.way = -1
      if (it.lead === it.rest) {
        phase(it, w, 'sleeps')
        w.noise('settle', it.homeX, it.homeY)
        it.way = 1
      }
    }
    // Eight pairs of feet are one sound.
    const paces = Math.floor(it.lead / 14)
    if (it.lead !== last && paces !== it.steps) {
      it.steps = paces
      w.noise('drum', it.x, it.y - 10, { volume: 0.35, pitch: paces % 2 ? 1 : 0.84, range: 320 })
    }
    const out = it.phase !== 'sleeps' && it.lead > 0
    const [a, b] = [0, men - 1].map((n) => placeOf(it, n, sOf(it, n)))
    it.x = out ? (a[0] + b[0]) / 2 : it.homeX
    it.y = out ? a[1] : it.homeY
    if (it.drive && w.ticks > it.drive.until) it.drive = null
    // As soon as the window is open they have somewhere else to sleep, but nobody sees them go.
    if (it.served && it.phase === 'sleeps' && !it.stands)
      it.stands = Math.abs(w.hero.x - it.homeX) > 420 || Math.abs(w.hero.y - it.homeY) > 260
  },
  // What their hats carry takes part in any train, as soon as they stand still.
  wheels(it) {
    if (it.phase !== 'halts') return []
    const list = []
    for (let n = 0; n < men; n++) {
      const [x, y] = placeOf(it, n, sOf(it, n))
      if (y === it.floor) list.push({ x, y: y - crown, r: 16 })
    }
    return list
  },
  paint(it, b, w) {
    const { ctx } = b
    const out = it.phase === 'sleeps' ? 0 : it.phase === 'wakes' ? 0 : it.lead > it.rest ? men : 0
    const awake = it.stir > 0.3
    soldierBox(b, R(it.homeX), R(it.homeY), it.stands ? men : countOut(it), awake)
    if (it.stir > 0 && it.phase === 'sleeps' && w.time - it.sung < 2)
      rising(b, call, it.homeX, it.homeY - 20, w.time - it.sung, w.reduced, 2)
    tag(ctx, R(it.edge - 8), R(it.floor))
    if (!out) return
    const walks = it.phase === 'marches' || it.phase === 'returns'
    // Neighbours turn against each other, and their teeth go between each other.
    const train = it.train ? it.land.things.find((one) => one.name === it.train) : null
    let teeth = { teeth: 16, phase: train?.wheels?.[0].turnedBy ?? beaten(w) }
    for (let n = men - 1; n >= 0; n--) {
      const s = sOf(it, n)
      teeth = { teeth: 16, phase: meshed(teeth, 16, 0) }
      if (s <= it.edge - it.homeX - places[n]) continue
      const [x, y, slides] = placeOf(it, n, s).map((v) => (typeof v === 'number' ? R(v) : v))
      const leg = slides || !walks ? 0 : 1 + ((Math.floor(s / 7) + 16) % 2)
      const up = leg && !w.reduced ? Math.floor(s / 7) & 1 : 0
      // On the shelf they still go to the left.
      const way = s <= along ? -it.way : it.way
      soldier(ctx, x, y - up, way || 1, leg)
      const turns = it.drive?.way && it.phase === 'halts'
      const lean = turns ? ((men - n) % 2 ? -1 : 1) * train.wheels[0].way : 0
      drawWheel(b, x, y - up - crown, {
        r: 16,
        turned: turns ? teeth.phase : n * 2,
        lean,
        tone: 'brass',
      })
    }
  },
}
// How many places in the box are empty, from the left.
function countOut(it) {
  if (it.phase === 'sleeps') return 0
  let n = 0
  while (n < men && sOf(it, n) > it.edge - it.homeX - places[n]) n++
  return n
}

/**
 * The box, on its shelf. `train` is the name of the train they close, `range` how many pixels the first may go
 * past his mark before he turns about.
 * @param {any} options
 */
export const soldiers = (options) => ({ kind, w: 140, h: 24, free: true, range: 240, ...options })

// The marks on the floor: two of them are on the leaf of the trap, and go with it.
const print = footprints().kind.paint
const marks = {
  layer: -1,
  paint(it, b, w) {
    const open = w.on(it.land, 'cuckoo-up') && !w.on(it.land, 'watch')
    for (let n = 0; n < men; n++) {
      if (open && it.leaf.includes(n)) continue
      print({ x: R(it.x) + n * apart, y: R(it.y) }, b)
    }
  },
}
/** Eight pairs of prints, two squares apart, from its own square to the right; `leaf` lies on the trap. */
export const watchMarks = (options) => ({ kind: marks, w: 260, h: 14, free: true, leaf: [], ...options })
