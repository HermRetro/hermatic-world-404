// Moving parts belong to this visit. Only a fully opened route belongs to the world.
export function mechanism(g, id) {
  switch (id) {
    case 'mill':
      return { wound: 0 }
    case 'pines':
      return { glow: 0 }
    case 'ruins':
      return { balance: 0 }
    case 'caverns':
      return { notes: 0, open: g.wild?.found.has('road/echo-step') }
  }
}

export function linksIn(room) {
  const { place, mechanism: m } = room
  if (place.id !== 'caverns' || !m?.open) return place.links
  const [top,bottom] = place.floors
  return [...place.links, {top, bottom, x:155, run:0}]
}

export function allowed(room, latch, tool) {
  const m = room.mechanism
  switch (latch) {
    case 'millrace': return m.wound >= 1
    case 'beacon': return m.glow >= 1 || tool === 'lens'
    case 'weight': return m.balance >= 1
    default: return true
  }
}

export function catches(room, tool) {
  const { floor, mechanism: m } = room
  if (floor.id === 'drive' && m.wound < 1 && tool === 'umbrella')
    return [{ x:241, effect:'mill' }]
  if ((floor.id === 'lake' || floor.id === 'deep') && !m.open && tool === 'fork')
    return [{ x: floor.id === 'lake' ? 155 : 110, effect:'echo' }]
  return []
}

export function echo(g) {
  const { mechanism: m, floor } = g.room
  const old = m.notes
  m.notes |= floor.id === 'lake' ? 1 : 2
  if (m.notes === old) return
  if (m.notes === 3) {
    m.open = true
    g.wild?.found.add('road/echo-step')
  }
  return 'chime'
}

export function settle(g, landing, dt) {
  const { room, hero:h } = g
  const { floor, mechanism: m } = room
  if (!m || h.ground !== floor) return
  const still = (x) => !h.vx && Math.abs(h.x - x) < 23
  switch (floor.id) {
    case 'drive':
      if (g.discoveries.has('millrace') || m.wound >= 1) return
      // Either run the treadwheel in both directions, or drive it with a gust.
      if (Math.abs(h.x - 241) < 36) {
        m.wound = Math.min(1, m.wound + Math.abs(h.vx) * dt / 110)
        if (m.wound === 1) return 'chime'
      }
      break
    case 'treehouse':
      if (g.discoveries.has('beacon') || m.glow >= 1) return
      m.glow = still(312) ? Math.min(1, m.glow + dt) : 0
      if (m.glow === 1) return 'chime'
      break
    case 'crypt':
      if (g.discoveries.has('weight') || m.balance >= 1) return
      if (still(181)) {
        m.balance = Math.min(1, m.balance + dt * 1.6)
        if (m.balance === 1) return 'chime'
      }
      if (still(327)) m.balance = Math.max(0, m.balance - dt * 1.6)
      break
    case 'lake':
    case 'deep':
      if (landing && !m.open && Math.abs(h.x - (floor.id === 'lake' ? 155 : 110)) <= 24)
        return echo(g)
  }
}
