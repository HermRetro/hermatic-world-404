import { smooth } from '../lands/kit/behind/marks.js'
import { upward } from './walk.js'

// Distances in the separate, unwalkable spaces between the two berths.
// On the way back the axles, piers, landmarks and guide rails retrace
// exactly the same ground. Only time (ripples, lights, etc.) runs forwards.
export const span = 1836
export const shaftDepth = 1024

export function elevation(at) {
  return Math.round(60 * smooth((Math.min(at, span - at) - 36) / 365))
}

// The viaduct climbs clear of the walking route. Its first sleepers
// and the landing at the station are on the same fixed foundation.
export function siding(W) {
  return Math.max(459, Math.ceil(W / 2) + 80)
}

export function course(from, progress, W, H) {
  const { kind } = from
  const lift = kind === 'lift'
  const stop = progress < 0.5 ? from : from.to
  const direction = (s) => (lift ? (upward(s) ? 1 : -1) : s.exit)
  const side = direction(stop)
  const u = direction(from) > 0 ? progress : 1 - progress
  const length = lift ? shaftDepth : span
  const at = Math.round(length * u)
  const along = Math.min(at, length - at)
  const pose = { stop, side, u, at, along, extent: 0, height: 0 }
  if (kind === 'balloon') {
    const height = smooth(Math.min(u, 1 - u) / 0.36)
    return { ...pose, height, dx: -side * Math.round(120 * height), dy: Math.round((H + 262) * height) }
  }
  if (lift) return { ...pose, extent: along - 44, dx: 0, dy: side * along }
  if (kind === 'ferry') return { ...pose, dx: -side * along, dy: 0 }
  // Even at a panoramic aspect ratio the vehicle keeps its usual speed.
  // The outer arch is nearer the eye and clears the whole viewport.
  const gate = siding(W)
  const rate = Math.max(1, (gate + W / 2 + 86) / (span / 2))
  const extent = Math.round(W / 2 + along * rate - gate)
  const dx = -side * along
  return { ...pose, extent, dx, dy: elevation(at) }
}
