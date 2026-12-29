import { axle, bellRadius, fair, gates, hatch, afloat, waterline } from './grounds.js'

export const tools = ['bell', 'prism', 'kite']
export const names = { bell: 'Pocket Bell', prism: 'Glass Prism', kite: 'Paper Kite' }
export const treasures = [...tools, 'sluices', 'carousel', 'postmark', 'belfry', 'signal']
export const stock = [
  { id: 'bell', x: 853, foot: 'sunset-lake' },
  { id: 'prism', x: 2910, foot: 'midway', y: 548 },
  { id: 'kite', x: 3895, foot: 'sunset-lake' },
]
export const beacon = { x: 1084, y: -333 }
export const lens = { x: 2807, y: 245 }
export const drafts = [
  { id: 'sunset-lake', x: 4156, bottom: -92, top: -312, r: 34 },
  { id: 'twilight-ruins', x: 1186, bottom: -133, top: -368, r: 42, needs: 'belfry' },
]
export function wind(g) {
  const { site, hero: h } = g
  if (g.room || g.under || g.hollow) return
  const breeze = site.breezes.find(
    (v) =>
      (!v.needs || g.finds.has(v.needs)) &&
      Math.abs(h.x - site.left - v.x) <= v.r &&
      h.y <= v.bottom + 42 &&
      h.y > v.top,
  )
  if (breeze) return breeze
  return drafts.find(
    (v) =>
      site.id === v.id &&
      (!v.needs || g.finds.has(v.needs)) &&
      Math.abs(h.x - site.left - v.x) <= v.r &&
      h.y <= v.bottom + 9 &&
      h.y > (g.finds.has('signal') ? -527 : v.top),
  )
}

export function remember(g, key) {
  if (g.finds.has(key)) return false
  g.finds.add(key)
  g.foundAt[key] = g.time
  return true
}

export function pocket(g) {
  const h = g.hero
  if (!g.site.fair) return
  const item = stock.find(
    (a) =>
      !g.finds.has(a.id) &&
      Math.abs(a.x - h.x) < 26 &&
      (h.ground?.id === a.foot || (a.id === 'prism' && afloat(g) && h.y > 508)),
  )
  if (item) return { key: 'E', name: names[item.id], action: item.id }
  if (
    h.ground?.id === 'gondola' &&
    h.ground.index === axle.letter &&
    g.finds.has('card') &&
    g.finds.has('carousel') &&
    !g.finds.has('postmark')
  )
    return { key: 'E', name: 'Post card', action: 'postmark' }
}

export function suggestion(g) {
  const h = g.hero
  if (hatch(g)) return { key: 'S', name: 'Spillway', up: false }
  if (g.site.fair && h.ground === g.site.fair.landing && !g.finds.has('sluices') && g.finds.has('bell'))
    return { key: '1', name: names.bell }
  if (h.ground?.id === 'lantern' && g.finds.has('prism') && !g.finds.has('carousel'))
    return { key: '2', name: names.prism }
  if (h.ground?.id === 'lantern-deck' && g.finds.has('prism') && !g.finds.has('signal'))
    return { key: '2', name: names.prism }
  if (h.ground?.id === 'Bell Tower' && g.finds.has('bell') && !g.finds.has('belfry'))
    return { key: '1', name: names.bell }
  if (h.ground && wind(g) && g.finds.has('kite')) return { key: '3', name: names.kite }
}

export function ringHits(x, y, echo) {
  return Math.hypot(x - echo.x, y - echo.y) <= bellRadius
}

function ring(g) {
  const { site, hero: h } = g
  const echo = (g.echo = { id: site.id, x: h.x, y: h.y - 20, at: g.time })
  if (g.room || g.under || g.hollow) return 'ring'
  const bell = site.town?.device
  if (
    (site.id === 'drowned' || bell?.kind === 'chime') &&
    ringHits(bell.x, bell.ground.surface(bell.x) - 44, echo) &&
    remember(g, bell.gate)
  )
    return 'chime'
  if (g.trail === fair && gates.every((x) => ringHits(x, 181, echo)) && remember(g, 'sluices')) {
    g.rotation = 0
    return 'sluices'
  }
  if (site.id === 'twilight-ruins' && ringHits(site.left + 1186, -203, echo) && remember(g, 'belfry'))
    return 'belfry'
  return 'ring'
}

// The prism can send a beam through an open frame but not through
// the bank above a gallery, or a solid wall. Artwork uses the same end.
function shine(g) {
  const { hero: h, site } = g
  const beam = (g.beam = { id: site.id, x: h.x, y: h.y - 21, dir: h.dir, at: g.time, end: h.x })
  if (g.under || g.hollow) {
    beam.end = h.x + h.dir * 248
    return 'shine'
  }
  if (g.room) {
    beam.end = Math.min(g.room.place.right, Math.max(g.room.place.left, h.x + h.dir * 248))
    return 'shine'
  }
  const dial = site.id === 'clockwork' || site.town?.device.kind === 'focus' ? site.town.device : null
  const center = dial && dial.ground.surface(dial.x) - 22
  const below = h.y > site.floor.surface(h.x) + 2
  for (let i = 1; i <= 248; i++) {
    const x = h.x + i * h.dir
    if (x < site.left || x > site.right || below !== beam.y > site.floor.surface(x)) break
    if (
      site.obstacles.some(
        (o) =>
          x >= o.left &&
          x <= o.right &&
          o.pieces.some(
            (w) => w.solid && x >= w.left && x <= w.right && beam.y >= w.surface(x) && beam.y < w.bottom,
          ),
      )
    )
      break
    beam.end = x
    if (dial && Math.hypot(x - dial.x, beam.y - center) < 18 && remember(g, dial.gate)) return 'chime'
    if (site.id === 'twilight-ruins' && Math.hypot(x - site.left - beacon.x, beam.y - beacon.y) < 12) {
      beam.end = site.left + beacon.x
      if (remember(g, 'signal')) return 'signal'
      break
    }
    if (g.trail === fair && waterline(g) > lens.y && Math.hypot(x - lens.x, beam.y - lens.y) < 10) {
      beam.end = lens.x
      if (remember(g, 'carousel')) return 'carousel'
      break
    }
  }
  return 'shine'
}

export function equip(g, id) {
  g.equipped = id
  g.selectedAt = g.time
}

export function useTools(g, input) {
  if (input.next) {
    const have = tools.filter((k) => g.finds.has(k))
    if (have.length) equip(g, have[(have.indexOf(g.equipped) + 1) % have.length])
  }
  const id = input.slot ? tools[input.slot - 1] : input.tool ? g.equipped : null
  if (!id || !g.finds.has(id)) return
  equip(g, id)
  if (id === 'bell') {
    // Reduced motion turns a cage journey into deliberate presses at
    // each stop. The next press can arrive before the last echo clears.
    const parked = g.reduced && g.hero.ground?.kind === 'cage'
    if (parked || !g.echo || g.time - g.echo.at > 0.38) return ring(g)
  }
  if (id === 'prism') return shine(g)
  if (id === 'kite') {
    const vane = g.site.town?.device
    const h = g.hero
    if (
      !g.room &&
      !g.under &&
      !g.hollow &&
      (g.site.id === 'harbour' || vane?.kind === 'wind') &&
      Math.hypot(h.x - vane.x, h.y - vane.ground.surface(vane.x) + 20) < 92 &&
      remember(g, vane.gate)
    )
      return 'chime'
    return 'rustle'
  }
}

export function fly(g, input, movement, dt) {
  const h = g.hero
  g.flying = false
  if (g.equipped !== 'kite' || !(input.holdTool || input.tool || input.slot === 3) || afloat(g))
    return movement
  const v = wind(g)
  if (v && !input.drop && !h.dropping) {
    if (v.id === 'cloud' && v.x === 2705 && h.y < -513) remember(g, 'kite-mail')
    if (v.id === 'canopy' && v.x === 2171 && h.y < -475) remember(g, 'pollen')
    h.ground = null
    h.buffer = h.coyote = 0
    h.vy = Math.max(-166, Math.min(20, h.vy) - 2100 * dt)
    g.flying = true
    return { ...movement, gravity: 0 }
  }
  // In the high current the kite carries its own weight. Steering and
  // releasing it remain ordinary player inputs, including above the deck.
  if (
    !g.room &&
    g.finds.has('signal') &&
    ((g.site.id === 'sunset-lake' && h.x >= g.site.left + drafts[0].x - drafts[0].r) ||
      (g.site.id === 'twilight-ruins' && h.x <= g.site.left + drafts[1].x + drafts[1].r)) &&
    h.y <= -488 &&
    !input.drop &&
    !h.dropping &&
    !h.ground
  ) {
    g.flying = true
    h.vy = Math.min(52, Math.max(-80, (-522 - h.y) * 4))
    return { ...movement, gravity: 0 }
  }
  if (h.ground || h.vy < 0) return movement
  h.vy = Math.min(h.vy, 53)
  g.flying = true
  return { ...movement, gravity: movement.gravity * 0.32 }
}
