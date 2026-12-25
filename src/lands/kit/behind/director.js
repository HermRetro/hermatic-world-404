import { regionAt } from '../../../trails/atlas.js'
import { apart, taken } from './apart.js'
import { areasOf, inside, seen } from './stage.js'

// Decides when something happens behind her. Most of the time the answer is:
// nothing yet. Every choice comes from one small generator, so the same walk
// always meets the same things.
const often = 30
const view = { x: 340, y: 240 }
// How long nothing large happens after something large, and nothing at all
// after anything.
const calm = 45
const breath = 7
// She has to be gone this long before coming back counts as another visit.
const absence = 12
// For so long after a sound somebody may still come because of it.
const listens = 3

/** @param {string} name */
function chanceFrom(name) {
  let seed = 7
  for (const char of name) seed = (seed * 31 + char.charCodeAt(0)) % 2147483647
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

const between = (hour, [from, to]) =>
  from <= to ? hour >= from && hour < to : hour >= from || hour < to

/** Whether she is somewhere this could be seen from. */
function nearby(it, w) {
  const { x, y } = w.hero
  if (it.layer.areas && !inside(it.layer.areas, x, y - 8)) return false
  if (it.areas) return inside(it.areas, x, y - 8)
  // What only passes by needs no place of its own.
  if (it.anywhere) return true
  const at = seen(it, w)
  return Math.abs(at.x) < view.x && Math.abs(at.y) < view.y
}

const awayFrom = (it, w) => seen(it, w).x * w.hero.dir < 0

// How often she has been in this land, this time included. Before anybody counts that, it is how often she
// has been near.
const stayOf = (it, w) => w.visits?.(it.land.id) ?? it.visits

function invited(it, w) {
  const { from = 0, every, perVisit } = it.comes
  if (!from && !every && !perVisit) return true
  const stay = stayOf(it, w)
  return stay >= from && !(every && stay % every) && !(perVisit && it.stay === stay)
}

function skyOf(w) {
  if (w.hour && w.weather) return { hour: w.hour(), weather: w.weather() }
  return w.sky?.zones[regionAt(w.hero.x)]
}

function meets(it, w, sat) {
  const { comes } = it
  if (!it.near) return false
  if (comes.when !== undefined && !w.meets(it, comes.when)) return false
  if (w.quiet < (comes.quiet ?? 0) || w.dark < (comes.dark ?? 0)) return false
  if (comes.facing && (comes.facing === 'away') !== awayFrom(it, w)) return false
  if (it.visits < (comes.visit ?? 0) || !invited(it, w)) return false
  if (comes.hears && w.time - it.called > listens) return false
  if (comes.still && sat < comes.still) return false
  if (!comes.hour && !comes.weather) return true
  const sky = skyOf(w)
  if (!sky) return false
  if (comes.hour && !between(sky.hour, comes.hour)) return false
  return !comes.weather || [comes.weather].flat().includes(sky.weather)
}

/** Everybody behind one land, and when it is whose turn. */
export function director(land, w, cast, { silence = calm } = {}) {
  const chance = chanceFrom(land.id)
  let large = null
  let hush = 0
  let lull = 0
  let sat = 0

  // Visits are only kept as far as somebody counts them.
  const counted = (it) => Math.max(it.act.visits?.(it) ?? 0, it.comes?.visit ?? 0)

  for (const it of cast) {
    it.areas = areasOf(land, it.rooms ?? it.comes?.rooms)
    it.near = it.here = false
    it.again = it.held = it.shown = it.visits = 0
    it.left = -absence
    it.called = -Infinity
    it.stay = null
    while (it.visits < counted(it) && w.found.has(it.id + '#' + it.visits)) it.visits++
    // Something that comes only once may have been cut short by the end of a game.
    if (it.sets && w.kept(it)) w.set(land, it.sets, true, true)
  }

  function enter(it) {
    if (it.comes) apart(it.act.only, w, land.id)
    it.here = true
    it.age = 0
    // One sound is answered once.
    it.called = -Infinity
    it.over = false
    it.act.begin?.(it, w)
  }

  function leave(it) {
    it.here = false
    it.again = w.time + (it.comes.rest ?? 90)
    if (large === it) {
      large = null
      lull = silence
    }
    hush = Math.max(hush, breath)
    if (it.sets) w.set(land, it.sets, true, !!it.comes.once)
  }

  function count(it) {
    const near = nearby(it, w)
    if (near && !it.near && w.time - it.left >= absence) {
      if (it.visits < counted(it)) w.found.add(it.id + '#' + it.visits)
      it.visits++
    }
    if (near) it.left = w.time
    it.near = near
  }

  function choose() {
    const ready = []
    for (const it of cast) {
      count(it)
      const { comes } = it
      if (!comes || it.here || it.shown > 0) continue
      if (comes.once && w.kept(it)) continue
      if (!meets(it, w, sat)) {
        it.held = 0
        continue
      }
      it.held += often / 120
      if (it.held < (comes.after ?? 1) || w.time < it.again) continue
      if (it.act.large && large) continue
      if (taken(it.act.only, w, land.id)) continue
      // What waits for a signal or a sound answers it. The rest keeps its distance.
      const answers = comes.when !== undefined || comes.hears
      if (!answers && (hush > 0 || (it.act.large && lull > 0))) continue
      ready.push(it)
    }
    if (!ready.length) return
    const it = ready[Math.floor(chance() * ready.length)]
    const { chance: odds = 1, rest = 90, once } = it.comes
    if (chance() >= odds) {
      it.again = w.time + rest / 2
      return
    }
    if (it.act.large) large = it
    if (once) w.keep(it)
    it.stay = stayOf(it, w)
    enter(it)
  }

  // Every sound that was called out since the last step, passed on once.
  let heard = w.time
  function listen() {
    const { x, y } = w.hero
    for (const ring of w.rings) {
      if (ring.at < heard || ring.at >= w.time) continue
      if (Math.hypot(ring.x - x, ring.y - y) > ring.range + view.x) continue
      for (const it of cast) {
        if (!it.near) continue
        if (it.here) it.act.hear?.(it, ring.name, w)
        else if (it.comes?.hears?.includes(ring.name)) it.called = w.time
      }
    }
    heard = w.time
  }

  function move(it, dt) {
    // Whoever is always there was there before she came.
    if (!it.comes && !it.here) {
      enter(it)
      count(it)
      it.shown = it.areas && !it.near ? 0 : 1
    }
    const pace = dt / (it.act.fade ?? 0.8)
    // Whoever is always there, but only in some rooms, stays behind in them.
    const { only } = it.act
    const elsewhere = only === 'stilt' && taken(only, w, land.id)
    const there = it.here && !elsewhere && (it.comes || !it.areas || it.near)
    if (there && it.near && only === 'stilt') apart(only, w, land.id)
    it.shown = there ? Math.min(1, it.shown + pace) : Math.max(0, it.shown - pace)
    if (!it.here) return
    it.age += dt
    // With reduced motion a thing that passes is simply there for a while.
    if (w.reduced && it.act.hold) {
      it.act.hold(it, w, dt)
      if (it.comes && it.age > (it.act.lasts ?? 9)) it.over = true
    } else it.act.step?.(it, w, dt)
    if (it.over && it.comes) leave(it)
    // Those who are always there say so when they are done.
    else if (it.done && !it.told) {
      it.told = true
      if (it.keeps) w.keep(it)
      if (it.sets) w.set(land, it.sets, true, true)
    }
  }

  return {
    step(dt) {
      hush = Math.max(0, hush - dt)
      lull = Math.max(0, lull - dt)
      sat = w.quiet >= 1 ? sat + dt : 0
      if (w.ticks % often === 0) choose()
      listen()
      for (const it of cast) move(it, dt)
    },
  }
}
