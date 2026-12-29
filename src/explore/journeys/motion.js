// A loaded carrier advances once. Unoccupied carriers wait through a
// full jump before returning. Phase belongs to the walker/save, never
// to a shared level object. Feet, platform art and reloads sample it here.
const { sin, PI, min, max } = Math

export function carrier(track, time) {
  const { site, index, name, x, y, u, v, bow, r } = track
  const p = time * time * (3 - 2 * time)
  const swing = track.kind === 'pod' ? 18 * sin(p * PI * 2) : 0
  let cx = x + (u - x) * p + swing
  let top = y + (v - y) * p + 4 * bow * p * (1 - p)
  // A pendulum has a rigid arm. The planet follows the upper half of
  // its orbit. End positions remain exact for jumps and resumed games.
  if (time > 0 && time < 1 && ['planet', 'censer', 'pendulum'].includes(track.kind)) {
    const half = (u - x) / 2
    const radius = (half * half + bow * bow) / (2 * bow)
    const theta = 2 * Math.atan2(bow, half) * (2 * p - 1)
    cx = x + half + radius * sin(theta)
    top = y + bow + radius * (Math.cos(theta) - 1)
  }
  return {
    site,
    index,
    time,
    x: cx,
    top,
    left: cx - r,
    right: cx + r,
    id: 'carrier',
    trail: name,
    surface: () => top,
  }
}

export function platformAt(g, track, ago = 0) {
  const foot = g.hero.ground
  if (foot?.id === 'carrier' && foot.site === track.site && foot.index === track.index) return foot
  const last = g.returning?.[track.name]
  const elapsed = last ? g.time - ago - last.at : 0
  // A passenger can leave halfway along a track. Ease out of the hold
  // even there, where the track's own easing still runs at full speed.
  const back = max(0, elapsed - 0.88)
  const ramp = 0.28
  const travel = back < ramp ? (back * back) / (2 * ramp) : back - ramp / 2
  const time = last ? max(0, last.time - travel / (track.seconds * 0.65)) : 0
  return carrier(track, g.reduced && elapsed > 0.88 ? 0 : time)
}

export function advance(g, w, dt) {
  const track = w.site.journey.rides[w.index]
  if (w.time >= 1) return w
  if (g.reduced) g.warp++
  return carrier(track, g.reduced ? 1 : min(1, w.time + dt / track.seconds))
}

export function releaseCarrier(g, w) {
  // Replace, rather than mutate, so a rewind keeps the exact takeoff.
  g.returning = { ...g.returning, [w.trail]: { time: w.time, at: g.time } }
}

export function catchCarrier(g, before, dt) {
  const h = g.hero
  for (const track of g.site.journey?.rides ?? []) {
    if (h.dropping && g.checkpoint.ground.trail === track.name) continue
    const w = platformAt(g, track)
    if (h.x < w.left || h.x > w.right || h.y < w.top || before > platformAt(g, track, dt).top + 0.001)
      continue
    return w
  }
}

export function restoreWalk(site, save, x) {
  return site?.journey?.decks.find(
    (w) =>
      w.id === save.foot &&
      w.trail === save.trail &&
      x >= w.left &&
      x <= w.right &&
      (!w.secret || (Array.isArray(save.finds) && save.finds.includes(w.secret))),
  )
}

// A finished drawing never vanishes under the player. The hand runs on
// the same clock as the landscape, even with nobody on either bank.
export const nib = (t) => min(1, (t % 9) / 4.4)
export function dryInk(g) {
  if (g.site.id !== 'unfinished' || g.finds.has('ink-bridge')) return false
  if (!g.reduced && nib(g.time) < 1) return false
  g.finds.add('ink-bridge')
  g.foundAt['ink-bridge'] = g.time
  return true
}

// On the long blue faces the descent adds momentum. Release to coast,
// reverse to brake, jump to carry speed across the break in the ice.
export function ski(h, input, dt, movement) {
  if (h.ground?.skin !== 'glide' || input.drop) return movement
  const d = Number(!!input.right) - Number(!!input.left)
  const slope =
    (h.ground.surface(h.ground.right) - h.ground.surface(h.ground.left)) /
    (h.ground.right - h.ground.left)
  const v = h.vx
  // Wind-packed snow at the lip gives standing room for the next leap.
  if (!d && Math.min(h.x - h.ground.left, h.ground.right - h.x) < 24) return movement
  if (d && v * d < 0) return movement
  if (!d && Math.abs(v) < 28) return movement
  const speed = min(296, max(0, Math.abs(v) + (d ? 165 : -127) * dt + slope * Math.sign(v) * dt * 95))
  if (!d) h.vx = Math.sign(v) * (speed + 4800 * dt)
  return { ...movement, speed: d ? max(movement.speed, speed) : speed }
}
