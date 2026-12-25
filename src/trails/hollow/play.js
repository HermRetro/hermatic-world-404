import { spatialIndex } from '@hermretro/hermatic-engine/physics/chunks'
import { liftAction, machines } from '@hermretro/hermatic-engine/physics/entities'
import {
  hollow,
  objects,
  crates,
  floors,
  vines,
  chamber,
  lift,
  plate,
  relic,
  bridge,
} from '../regions/lantern-hollow.js'

const geometry = spatialIndex([...floors, ...objects])
export const createMachines = (signals) => machines([...crates, lift, plate], signals)

export function connection(g) {
  const h = g.hero
  if (!h.ground || g.room) return
  for (const v of vines) {
    if (Math.abs(v.x - h.x) > 21) continue
    for (const down of [true, false]) {
      const from = down ? v.top : v.bottom,
        goal = down ? v.bottom : v.top
      if (g.trail === from.trail && Math.abs(h.y - from.y) < 17)
        return { x: v.x, id: v.id, goal, down, label: down ? 'Down' : 'Climb' }
    }
  }
}
export function mechanism(g) {
  const h = g.hero
  if (g.trail !== hollow || !h.ground || h.climbing) return
  for (const p of geometry(h.x - 30, h.y - 34, h.x + 30, h.y + 4)) {
    if (g.discoveries.has(p.id)) continue
    if (p.kind === 'lift') {
      const action = liftAction(p, g.machines[p.id], h)
      if (action) return { ...action, id: p.id }
    }
    if (p.kind === 'breakable') return { label: 'Break', id: p.id }
    if (p.kind === 'switch') return { label: 'Light', id: p.id }
  }
  if (h.ground === bridge) return { label: 'Drop', id: bridge.id }
}
export function deviceFor(g, input) {
  const link = connection(g)
  if (link && (input.use || (link.down ? input.drop : input.upTap))) return link
  const device = mechanism(g)
  if (device && (input.use || (device.id === bridge.id ? input.drop : input.upTap))) return device
}

export function operate(g, device) {
  const h = g.hero
  if (device.goal) {
    h.swimming = false
    h.climbing = { ...device.goal, via: device.id }
    h.x = device.x
    h.vx = h.buffer = 0
    h.ground = null
    return 'climb'
  }
  if (device.id === bridge.id) {
    h.ground = null
    h.vy = 90
    h.y += 3
  } else if ('y' in device) g.machines[device.id].target = device.y
  else g.discoveries.add(device.id)
  return 'operate'
}

/** What she comes across down there without pressing anything. */
export function search(g) {
  const h = g.hero
  const area = chamber(h)
  if (area) g.discoveries.add(area.id)
  if (h.x >= relic.left && h.x <= relic.right && h.y >= relic.top && !g.discoveries.has(relic.id)) {
    g.discoveries.add(relic.id)
    return 'relic'
  }
}
