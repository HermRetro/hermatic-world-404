import { floorAt, left, mainTrail, right } from '../../trails/atlas.js'
import { patchAt, patches } from '../../trails/scenery/grass.js'
import { pack, unpack } from '../kit/world/pack.js'
import { bench } from './bench.js'

// She remembers a handful of places out of a whole road, by the spot where
// she actually sat. An unfinished place makes room for a newer one.
const visits = 3
const places = 10
const away = 160

export function unpackRoad(land, w) {
  const { state, kept } = land
  // At most three bits per patch, plus the two characters of the packing.
  if (kept.paths.length > 2 + Math.ceil(patches / 2)) kept.paths = ''
  state.wear = unpack(kept.paths, patches).map((n) => Math.min(n, 4))
  state.recent = []
  state.stops = new Set()
  state.pending = new Set()
  const placesSeen = new Set()
  kept.stops = kept.stops
    .filter((row) => {
      if (!Array.isArray(row) || row.length !== 2) return false
      const [x, n] = row
      if (!Number.isInteger(x) || x <= left || x >= right || placesSeen.has(x)) return false
      if (!Number.isInteger(n) || n < 1 || n > visits) return false
      placesSeen.add(x)
      return true
    })
    .slice(-places)
  for (const [x, n] of kept.stops) if (n === visits) w.add(land, bench(x))
  state.clearing = (u) =>
    kept.stops.some(([x, n]) => n === visits && !state.pending.has(x) && Math.abs(u - x) < 57)
}

// Crossing a boundary and stepping straight back is one walk. It takes a
// little distance, or coming back from somewhere else, to count again.
function stepOn(land, w, h) {
  const { state, kept } = land
  const n = patchAt(h.x)
  if (n < 0 || n >= patches || state.recent.includes(n)) return
  state.recent.push(n)
  if (state.recent.length > 3) state.recent.shift()
  if (state.wear[n] === 4) return
  state.wear[n]++
  kept.paths = pack(state.wear)
  // The first crossing goes with the next fire or when she goes away.
  // Once the grass actually changes, write a stretch of it together.
  if (state.wear[n] % 2 === 0) state.writeAt ??= w.time + 10
}

// Look a few steps to either side for room for two, clear of the bridge,
// the cabin, doorways, fires, rides and steep banks.
function level(w, from) {
  for (let i = 0; i <= 20; i++) {
    const x = Math.round(from) + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 4
    if (x < left + 35 || x > right - 35 || (x > 119 && x < 385) || (x > -190 && x < -9)) continue
    const y = floorAt(x)
    if ([-27, -14, 14, 27].some((u) => Math.abs(y - floorAt(x + u)) > 6)) continue
    if (
      mainTrail.some(
        (p) =>
          (p.fire && Math.abs(x - p.fire.x) < 48) || ((p.access || p.door) && Math.abs(p.x - x) < 40),
      )
    )
      continue
    if (
      w.among.use.some(
        (it) =>
          Math.abs(it.x - x) < 32 + Math.min(it.w / 2, 20) &&
          Math.abs(it.y - y) < 44 &&
          it.weight === undefined &&
          !it.look &&
          w.here(it),
      )
    )
      continue
    return x
  }
  return null
}

function remember(land, w, h) {
  const {
    state,
    kept: { stops },
  } = land
  let here = stops.find(([x]) => Math.abs(x - h.x) < 65)
  if (!here) {
    const x = level(w, h.x)
    if (x === null || stops.some(([u]) => Math.abs(u - x) < 90)) return
    if (stops.length === places) {
      const oldest = stops.findIndex(([, n]) => n < visits)
      if (oldest < 0) return
      stops.splice(oldest, 1)
    }
    here = [x, 0]
    stops.push(here)
  }
  if (here[1] === visits || state.stops.has(here[0])) return
  state.stops.add(here[0])
  here[1]++
  if (here[1] === visits) state.pending.add(here[0])
  w.save()
}

export function footsteps(land, w) {
  const { state } = land
  const h = w.hero
  if (!h) return
  if (w.time >= state.writeAt) {
    w.save()
    state.writeAt = undefined
  }
  const far = (x, distance) => Math.abs(h.x - x) > distance || Math.abs(h.y - floorAt(x)) > 240
  for (const x of state.pending)
    if (far(x, 420)) {
      w.add(land, bench(x))
      state.pending.delete(x)
    }
  for (const x of state.stops) if (far(x, away)) state.stops.delete(x)
  const walking = h.ground?.key?.startsWith('main:') && !h.ride && !h.hold && !h.old
  if (!walking) {
    if (w.game?.land || w.game?.trail) state.recent.length = 0
    state.rested = false
    return
  }
  if (Math.abs(h.vx) > 15) stepOn(land, w, h)
  if (h.sit < 2 || !h.low) state.rested = false
  else if (!state.rested) {
    state.rested = true
    remember(land, w, h)
  }
}
