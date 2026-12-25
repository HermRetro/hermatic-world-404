import { sites } from '../trails/districts/play.js'
import { chartRoutes } from '../frontier/map.js'
import { thresholds } from '../nature/secrets.js'
import { vines, floors, chamber, hollow } from '../trails/regions/lantern-hollow.js'
import { noticed } from '../lands/notices.js'
import { roomName } from '../interiors/visit.js'
import { entrances, open } from '../interiors/places.js'
import {
  paths,
  ledges,
  floorAt,
  regions,
  span,
  left,
  right,
  camps,
  cartridges,
} from '../trails/atlas.js'
import { pack } from '../stream/library.js'
import { journalWords } from '../lands/words.js'
import { percent } from '../game/index.js'
import { $ } from './elements.js'
import { wandered, worldChart } from './world-chart.js'
import { pixels } from '@hermretro/hermatic-engine/core/pixels'

/**
 * The old road, the voyage or, once she has been further, the map of everywhere. That one may still be on
 * its way: its place stays empty while anybody is `waiting` for it.
 */
export function chart(g, waiting = true) {
  const cv = $('#chart')
  cv.pins = []
  const here = !!pack('satchel')
  const wide = !g.away && wandered(g) && (here || waiting)
  if (cv.isConnected) lay(cv, wide, wide && here)
  if (wide) {
    tally(g)
    const place = here && worldChart(g)
    if (place) $('#location').textContent = place
    return
  }
  if (g.away) {
    const nodes = chartRoutes(g, cv, $('#stats'), $('#location'))
    const port = (id) => nodes.find(({ zone }) => zone.id === id)
    cv.pins = pack('satchel')?.pins(g, cv, null, null, { port }) ?? []
    return
  }
  const ctx = cv.getContext('2d'),
    dot = pixels(ctx)
  const X = (x) => Math.round(14 + ((x - left) / (right - left)) * (cv.width - 28))
  const Y = (y) => Math.round(93 + y * 0.102)
  ctx.clearRect(0, 0, cv.width, cv.height)
  for (let i = 0; i < 110; i++) dot('#333a61', (i * 71) % 720, (i * 47) % 192, 2, 1)
  for (let i = 0; i < regions.length; i++) {
    const region = regions[i]
    const begin = X(region.start * span)
    const end = X(i === regions.length - 1 ? right : regions[i + 1].start * span)
    const known = g.region === i || ledges.some((p) => p.region === i && g.seen.has(p.id))
    const tone = known ? region.accent : '#343e61'
    ctx.globalAlpha = known ? 0.11 : 0.06
    dot(tone, begin, 0, end - begin - 2, cv.height)
    ctx.globalAlpha = 1
    dot(tone, begin, cv.height - 4, end - begin - 2, 3)
    const center = (begin + end) / 2
    ctx.textAlign = 'center'
    ctx.font = '15px Retro, monospace'
    ctx.fillStyle = tone
    ctx.fillText(known ? region.name.split(' ').at(-1).toUpperCase() : '?', center, 17, end - begin - 5)
  }
  for (const p of ledges) {
    if (p.trail) continue
    const a = X(p.left),
      b = X(p.right),
      y = Y(p.y)
    ctx.globalAlpha = 0.32
    dot(g.seen.has(p.id) ? regions[p.region].accent : '#414b73', a, y, b - a + 1, cv.height - y - 5)
    ctx.globalAlpha = 1
  }
  for (const p of ledges) {
    const x = X(p.x),
      y = Y(p.y)
    if (!g.seen.has(p.id)) {
      if (!p.trail) dot('#667199', x, y, 5, 2)
      continue
    }
    if (p.ascent) dot('#837492', x, Y(p.y - p.ascent), 2, p.ascent * 0.102)
    dot(regions[p.region].accent, X(p.left), y, X(p.right) - X(p.left) + 1, 3)
    if (p.cart >= 0 && !g.carts.has(p.cart)) dot(cartridges[p.cart].color, x - 2, y - 8, 6, 6)
    if (p.door != null) dot('#3de0ed', x - 2, y - 7, 5, 6)
    if (p.camp) {
      const x = X(p.fire.x),
        y = Y(p.fire.y)
      dot(g.fires.has(p.id) ? '#fa9964' : '#5c6382', x - 2, y - 6, 5, 6)
      if (p.id === g.checkpoint.id) dot('#ffefaf', x - 1, y - 4, 3, 3)
    }
  }
  for (const p of ledges) {
    if (p.door === null || p.door < p.id || !g.seen.has(p.id) || !g.seen.has(p.door)) continue
    const q = ledges[p.door]
    for (let i = 0; i < 1; i += 0.025) {
      dot('#6dbbbe', X(p.x + (q.x - p.x) * i), Y(p.y + (q.y - p.y) * i) + Math.sin(i * Math.PI) * 13, 2)
    }
  }
  for (const gate of entrances) {
    if (!g.discoveries.has(gate.floor.id) || !open(g, gate)) continue
    const x = X(gate.outside),
      y = Y(gate.altitude)
    dot('#ffdc9b', x - 2, y - 10, 5, 7)
    dot('#ffdc9b', x - 1, y - 11, 3)
    dot('#372946', x - 1, y - 8, 3, 5)
  }
  for (const v of vines) {
    if (g.discoveries.has(v.id)) dot('#77bea2', X(v.x), Y(v.top.y), 2, Y(v.bottom.y) - Y(v.top.y))
  }
  for (const floor of floors) {
    if (!('surface' in floor)) continue
    for (let u = floor.left; u <= floor.right; u += 10) {
      const height = floor.surface(u)
      const area = chamber({ x: u, y: height })
      if (area && g.discoveries.has(area.id)) dot('#83e2cb', X(u), Y(height), 2, 2)
    }
  }
  for (const { place, outside, altitude } of thresholds) {
    if (!g.discoveries.has(place.id)) continue
    const u = X(outside),
      v = Y(altitude) - 5
    const color = g.discoveries.has(place.devices[0].unlock) ? '#fff6c1' : place.color
    dot(color, u - 3, v, 7)
    dot(color, u, v - 3, 1, 7)
    dot(color, u - 1, v - 1, 3, 3)
  }
  for (const site of sites) {
    if (site.trail && !paths.has(site.trail)) continue
    if (!g.errands.has(site.id) && !(site.requires && g.errands.has(site.requires))) continue
    const u = X(site.x),
      v = Y(floorAt(site.x, site.trail)) - 12
    const c = g.errands.has(site.id) ? '#83e2cb' : '#ffdc9b'
    dot(c, u - 2, v, 5)
    dot(c, u, v - 2, 1, 5)
  }
  if (g.wild)
    for (const { sort, x, y } of noticed(g.wild)) {
      if (sort !== 'bar') continue
      dot('#cbc6de', X(x) - 3, Y(y) - 7, 1, 7)
      dot('#cbc6de', X(x) + 3, Y(y) - 7, 1, 7)
      dot('#e2564f', X(x) - 4, Y(y) - 6, 9, 3)
      dot('#fff3bb', X(x) - 1, Y(y) - 6, 2, 3)
    }
  cv.pins = pack('satchel')?.pins(g, cv, X, Y) ?? []
  const x = X(g.room?.outside ?? g.hero.x),
    y = Y(g.room ? g.room.altitude : g.hero.y)
  for (let j = 0; j < 7; j++) dot('#ffffff', x - 6 + j, y - 10 + j, 13 - 2 * j, 1)
  dot('#fff', x - 1, y, 4, 4)
  cv.setAttribute(
    'aria-label',
    regions[g.region].name + ', ' + g.carts.size + ' cartridges, ' + g.fires.size + ' fires',
  )
  tally(g)
}

// Only the large map can be moved, and only then it is a stop for the Tab key. The desktop has a canvas of
// its own size for either.
function lay(cv, wide, drawn) {
  cv.classList.toggle('world', wide)
  cv.dataset.drawn = drawn ? 'yes' : ''
  $('#lenses').hidden = !drawn
  cv.setAttribute('role', drawn ? 'application' : 'img')
  cv.setAttribute('aria-label', wide ? 'Map of everywhere she has been' : 'Discovered trails')
  if (drawn) cv.tabIndex = 0
  else cv.removeAttribute('tabindex')
  if (!wide) {
    cv.onpointerdown = cv.onpointermove = cv.onpointerup = cv.onwheel = cv.ontouchstart = null
    Object.assign(cv, { width: 720, height: 192 })
  } else if (!drawn) cv.width = cv.height = 1
}

function tally(g) {
  $('#stats').textContent = [
    g.carts.size + '/' + cartridges.length + ' cartridges',
    g.fires.size + '/' + camps.length + ' fires',
  ].join(' · ')
  const location = $('#location')
  location.textContent = g.room
    ? roomName(g.room)
    : g.trail === hollow
      ? (chamber(g.hero)?.name ?? hollow)
      : g.trail || regions[g.region].name
  const counts = []
  if (!g.logbook) counts.push(journalWords.trail + ' ' + percent(g) + '%')
  if (g.errands.size) counts.push(g.errands.size + '/' + sites.length + ' works')
  if (!counts.length) return
  const progress = counts.join(' · ')
  // The desktop has one line of its own above the map.
  if (!location.isConnected) location.textContent += ' · ' + progress
  else {
    const small = document.createElement('small')
    small.textContent = progress
    location.append(' ', small)
  }
}
