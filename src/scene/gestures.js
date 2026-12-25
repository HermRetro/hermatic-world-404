import { crates, hollow } from '../trails/regions/lantern-hollow.js'
import { pose } from '../character/poses.js'

const actions = {
  camp: 'kneel',
  gather: 'kneel',
  relic: 'reach',
  coin: 'reach',
  cart: 'reach',
  unlock: 'reach',
  turn: 'reach',
  bell: 'reach',
  repair: 'kneel',
  operate: 'reach',
  locked: 'look',
  chime: 'reach',
  ride: 'step',
}
export function gestures() {
  let kind = '',
    start = 0,
    duration = 0,
    swimming = false,
    warp,
    owner
  return (base, g, h, event, t, exit) => {
    if (!g.started) return base
    if (!t) return h.ladderStart ? pose('climb', 0.25, base) : base
    if (owner !== g || warp !== g.warp) {
      owner = g
      kind = ''
      swimming = false
      warp = g.warp
    }
    if (h.swimming) swimming = true
    else if (swimming && h.ground && !g.away) {
      swimming = false
      kind = 'shake'
      start = t
      duration = 0.56
    }
    if (exit && (exit.departing || (h.ground && Math.abs(h.vx) < 2)))
      return pose(exit.pace, exit.progress, base)
    if (h.climbing?.access === 'lift') return base
    if (h.climbing) {
      if (g.room?.slope) return pose('step', Math.abs(h.y / 36) % 1, base)
      // Four nine-pixel gaps per step give each hand 232 ms at 155 px/s.
      // Use a signed distance so descending reverses the same sequence,
      // including on ladders that cross world height zero.
      const start = h.ladderStart
      const phase = ((start?.rungY ?? 0) - h.y) / 72
      const edge = start ? Math.min(Math.abs(h.y - start.y), Math.abs(h.climbing.y - h.y)) : Infinity
      return pose('climb', phase - Math.floor(phase), base, edge)
    }
    if (!h.ground && !g.away?.ride) return base
    if (g.trail === hollow && !g.room && !g.away && Math.abs(h.vx) > 1) {
      for (const c of crates) {
        const box = g.machines[c.id]
        if (Math.abs(h.y - box.y) < 8 && Math.abs((box.x - h.x) * h.dir - c.half - 7) < 6)
          return pose('push', (t * 2) % 1, base)
      }
    }
    if (actions[event]) {
      kind = actions[event]
      start = t
      duration = kind === 'kneel' ? 0.62 : 0.32
    }
    if (Math.abs(h.vx) > 6 && kind !== 'step') kind = ''
    return kind && t - start < duration ? pose(kind, (t - start) / duration, base) : base
  }
}
