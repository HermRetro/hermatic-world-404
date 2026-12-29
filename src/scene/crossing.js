import { doorKind } from './entrances.js'
import { ease, clamp } from '@hermretro/hermatic-engine/core/math'

const between = (p, lo, hi) => ease(clamp((p - lo) / (hi - lo), 0, 1))
function path(from, game) {
  if (from.room && game.room && from.room === game.room) return
  const room = game.room ?? from.room
  if (room) {
    // The player may already have walked several ticks by the first paint.
    const gate = game.room
      ? room.place.doors.find((d) => d.outside === room.outside)
      : (room.place.doors.find((d) => d.floor === room.floor && Math.abs(d.x - from.hero.x) < 28) ??
        room.place.doors.find((d) => d.trail === game.trail && Math.abs(d.outside - game.hero.x) < 65))
    if (!gate) return
    const { outside, altitude } = gate
    const id = room.place.id
    const kind = doorKind(room.place, gate)
    const inside = { x: gate.x, y: gate.floor.y, kind }
    const trail = { x: outside, y: altitude, kind, cabin: id === 'cabin' }
    return {
      source: game.room ? trail : inside,
      target: game.room ? inside : trail,
      cutaway: kind === 'door',
      duration: kind === 'secret' ? 0.9 : 0.72,
    }
  }
  if (game.away || from.away) {
    const point = (g) => {
      const h = g.away?.hero ?? g.hero
      return { x: h.x, y: h.y, kind: 'mist' }
    }
    return { source: point(from), target: point(game), cutaway: false, duration: 0.54 }
  }
}

/** The old door a ride leaves by or comes to, and how far it stands open. */
export function passing(ride) {
  const { line, ends, s } = ride?.ride ?? {}
  if (!line) return null
  const [anchor, far] = s < line.length / 2 ? [ends[0], s] : [ends[1], line.length - s]
  const hop = { in: ride.spent / 0.3, out: 1 - ride.spent / 0.3 }[ride.phase] ?? 1
  return { anchor, reach: clamp((90 - far) / 60, 0, 1) * clamp(hop, 0, 1) }
}

// Keep just the previous actor coordinates. The live world, its clock, and
// the save all have one owner even while the departing view is on screen.
export function crossings() {
  let owner, warp, trip
  const previous = { hero: {}, away: null, room: null, region: 0, trail: '', warp: 0 }
  function remember(g) {
    owner = g
    warp = g.warp
    previous.warp = g.warp
    previous.trail = g.trail
    previous.region = g.region
    previous.room = g.room
    // A region visit is replaced on departure. Its identity also owns
    // the cached boarding animation of the boat left at the dock.
    previous.away = g.away
    Object.assign(previous.hero, g.hero)
  }
  function frame(g, dt, reduced) {
    if (owner !== g || reduced) trip = null
    else if (warp !== g.warp) {
      const route = path(previous, g)
      trip = route && { ...route, from: { ...g, ...previous }, p: 0, delta: 0 }
      warp = g.warp
    }
    if (trip) {
      const h = g.away?.hero ?? g.hero
      const old = trip.p
      // Retain responsive controls. Walking out deliberately shortens the reveal.
      trip.p = Math.min(1, old + (dt * (Math.abs(h.vx) > 5 ? 1.85 : 1)) / trip.duration)
      if (!trip.cutaway && old < 0.5 && trip.p > 0.5) trip.p = 0.5
      const cut = (p) => clamp((p - 0.32) / 0.43, 0, 1)
      trip.delta = (cut(trip.p) - cut(old)) / 3.8
      if (trip.p >= 1) trip = null
    }
    if (!trip) {
      remember(g)
      return
    }
    const { p, source, target, from, cutaway, delta } = trip
    const departing = p < (cutaway ? 0.32 : 0.5)
    if (!departing) remember(g)
    const scene = departing ? from : g
    const anchor = departing ? source : target
    const phase = departing ? p : 1 - p
    const reach = between(phase, 0, cutaway ? 0.31 : 0.43)
    const cover = cutaway ? 0 : between(phase, 0.17, 0.45)
    const pace =
      departing && anchor.kind === 'door' && phase < 0.19
        ? 'reach'
        : anchor.kind === 'cave'
          ? 'duck'
          : 'step'
    const progress =
      pace === 'reach'
        ? phase / 0.19
        : pace === 'duck'
          ? reach * 0.5
          : departing
            ? reach
            : between(p, cutaway ? 0.32 : 0.5, 1)
    return {
      scene,
      anchor,
      departing,
      cover,
      reach,
      pace,
      progress,
      cutaway,
      delta,
      p,
      wet: source.kind === 'waterfall' || target.kind === 'waterfall',
    }
  }
  // A double press must not undo a crossing while the old side is still visible.
  function filter(input) {
    if (!trip || trip.p >= 0.5) return input
    if (input.use || input.upTap || input.up || input.drop)
      input = { ...input, use: false, upTap: false, up: false, drop: false }
    return input.tool ? { ...input, tool: false } : input
  }
  return {
    frame,
    filter,
    reset() {
      owner = null
      trip = null
    },
  }
}
