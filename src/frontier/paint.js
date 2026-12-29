import { salvage } from './story/salvage.js'
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { clamp } from '@hermretro/hermatic-engine/core/math'
import { paintClimate } from '@hermretro/hermatic-engine/rendering/climate'
import { createClimate } from '@hermretro/hermatic-engine/ecology'
import { brush, cream, peach, ink, pointer } from '../art/brush.js'
import { neighbor, relayAt, width } from './routes.js'
import { nearestSite } from './journey.js'
import { flash } from './signal.js'
import { wildlife, transport } from './art/actors.js'
import { edge, lamp, waymark, bench } from './art/ground.js'
import { ferry, platform } from './landing.js'
import { anchor, berth } from './travel.js'
import { curtain } from './art/polar.js'
import { horizon } from './art/horizon.js'
import { responses } from './art/responses.js'
import { seine, armed } from './art/rigging.js'
import { boarding, wake } from './art/actors/boarding.js'
import { paintLeft } from '../lands/road/keepsakes.js'

const climate = createClimate(404, { seasonDays: 1 })
// At most four 1440 x 370 surfaces (8.2 MiB). A repair repaints the
// buildings without touching the skyline. Backtracking reuses both layers.
const panoramas = new Map()
function landscape(ctx, zone, f, paint) {
  const key = [zone.id, f.H, f.night, f.season].join('/')
  let pages = panoramas.get(key)
  function render(page, layer) {
    const c = page.getContext('2d')
    c.clearRect(0, 0, width, f.H)
    paint(c, { ...f, ox: 0, W: width, layer, t: 0 })
    if (layer === 'land') edge(c, zone, f.H)
  }
  if (!pages) {
    if (panoramas.size >= 2) {
      const oldest = panoramas.keys().next().value
      pages = panoramas.get(oldest)
      panoramas.delete(oldest)
      if (pages.near.height !== f.H) pages.near.height = pages.far.height = f.H
    } else pages = { far: canvas(width, f.H), near: canvas(width, f.H) }
    render(pages.far, 'back')
    pages.restored = undefined
  } else panoramas.delete(key)
  if (pages.restored !== f.restored) {
    render(pages.near, 'land')
    pages.restored = f.restored
  }
  panoramas.set(key, pages)
  curtain(brush(ctx), f)
  ctx.drawImage(pages.far, -Math.round(f.ox / 4), 0)
  horizon(brush(ctx), f)
  if (f.home && f.id !== 'root' && f.id !== 'drowned') {
    const { t, W, ox } = f
    const { disk, d } = brush(ctx)
    const lit = flash(t, true)
    const x = Math.round(W * 0.68 - ox * 0.016)
    const y = 74 + Math.round(2 * Math.sin(t * 1.2))
    const r = lit ? 5 : 2
    disk('#ffdd7942', x, y, r + 5)
    d(peach, x - r, y, 2 * r + 1)
    d(cream, x, y - r - 1, 1, 2 * r + 3)
    d('#ffffff', x - 1, y - 1, 3, 3)
  }
  ctx.drawImage(pages.near, -f.ox, 0)
  paint(ctx, { ...f, layer: 'live' })
}

function stations(ctx, g, f, state, boat) {
  const { zone, hero, ride, sites } = g.away
  const b = brush(ctx),
    { d, disk, line } = b
  const { ox, ground, t, W } = f
  if (zone.ride === 'rope') {
    const x = ride ? hero.x : anchor.anchorX,
      y = ride ? hero.y : ground(x)
    line(ink, anchor.anchorX - ox, anchor.anchorY, x - ox, y - anchor.grip, 3)
    line(peach, anchor.anchorX - ox, anchor.anchorY, x - ox, y - anchor.grip)
    disk(ink, anchor.anchorX - ox, anchor.anchorY, 6)
    disk(peach, anchor.anchorX - ox, anchor.anchorY, 3)
  }
  for (const site of sites) {
    const x = site.x - ox,
      y = ground(site.x)
    if (x < -96 || x > W + 96) continue
    switch (site.kind) {
      case 'west':
      case 'east': {
        const dir = site.kind === 'west' ? -1 : 1
        const { id } = neighbor(zone, dir)
        waymark(b, x, y, dir, g.journey.seen.has(id), g.journey.tales.state(id).restored)
        break
      }
      case 'home':
        ferry(b, x, (u) => ground(site.x + u), t, f.id)
        break
      case 'rest':
        if (zone.id === 'drowned') {
          // An air vent in the flooded district, with a hand bellows and pearl bubbles.
          b.rock(x, y + 1, 15, 10)
          for (let j = 0; j < 8; j++) {
            const rise = (t * 16 + j * 7) % 56
            const u = x + Math.sin(rise / 5 + j) * 5,
              v = y - 8 - rise
            disk('#8cdedb', u, v, 2)
            d('#34728b', u - 1, v - 1, 3, 3)
            d(cream, u, v - 1)
          }
        } else bench(b, x, y, (u) => ground(site.x + u))
        break
      case 'cross':
        lamp(b, x, y, state.restored, t, f.id === 'drowned')
        break
      case 'gather':
        salvage(b, f.id, x, y, t, state.gathered)
        break
      case 'repair':
        // Reflect the part in the working face of the broken landmark.
        // Keep the threshold itself clear of any extra lamp or pedestal.
        if (
          !state.restored &&
          state.gathered &&
          (g.journey.puzzles.solved(f.id) || g.journey.trials.solved(f.id))
        ) {
          const r = 2 + Math.round(Math.cos(t * 4))
          disk('#ffc85728', x, y - 32, 9)
          d(cream, x - r, y - 32, 2 * r + 1)
          d(peach, x, y - 33 - r, 1, 2 * r + 3)
        }
        break
      case 'board':
        if (zone.ride === 'glider') {
          platform(b, x, (u) => ground(site.x + u))
          for (const offset of [-13, 13]) {
            const foot = ground(site.x + offset)
            b.post(x + offset, foot, foot - y + 21)
            d(peach, x + offset - 3, y - 21, 7, 2)
          }
        }
        if (zone.ride === 'boat') {
          const side = site.x < 720 ? 1 : -1
          const end = x + side * 19
          // The piles end in the water. A brace runs back into the bank.
          b.post(end, y + 15, 24)
          line(ink, x, y + 2, end, y + 14, 4)
          line('#925053', x, y + 2, end, y + 14, 2)
          platform(b, x + side * 6, () => y)
          d(peach, end - 3, y - 8, 7, 2)
          d('#8bbdcc', end - 6, y + 16, 14)
        }
        if (zone.ride === 'train') {
          const side = site.x < 720 ? -1 : 1
          platform(b, x + side * 15, (u) => ground(site.x + side * 15 + u))
        }
        if (boat || ride) break
        if (zone.ride === 'train' && Math.sign(site.x - width / 2) !== Math.sign(hero.x - width / 2))
          break
        transport(ctx, zone.ride, x, y - (zone.ride === 'train' ? 10 : 0), site.x > 720 ? -1 : 1, t)
        break
    }
  }
  g.journey.trials.paint(ctx, f)
  if (boat) {
    transport(ctx, 'boat', boat.boatX - ox, boat.boatY, boat.dir, t)
    wake(b, ox, boat)
    seine(b, f, boat)
  } else if (ride) {
    const start = berth(zone, hero.dir > 0 ? 0 : width)
    const distance = f.reduced ? 0 : (hero.x - start) * hero.dir
    transport(ctx, ride, hero.x - ox, hero.y, hero.dir, t, distance)
    if (ride === 'train' && g.away.ready) armed(b, hero.x - ox, hero.y, hero.dir, t)
  }
  wildlife(ctx, f, hero)
  g.journey.puzzles.paint(ctx, f)
  responses(b, f)
}

// Leave the bell score, gauges and clock hands legible at every setting,
// including the highest possible stack of ice.
const clearance = {
  shore: 124,
  drowned: 130,
  amber: 113,
  frost: 119,
  glass: 111,
  root: 116,
  silent: 112,
  basin: 130,
}

function pointToSite(ctx, g, { id, ox, ground, t }, boat) {
  const { ride, hero } = g.away
  const site = !ride && !boat?.stepping && nearestSite(g)
  if (!site) return
  const rise = site.kind === 'puzzle' ? clearance[id] : 65
  const y = Math.min(hero.y - 55, ground(site.x) - rise)
  pointer(brush(ctx), site.x - ox, y + Math.sin(t * 4) * 2)
}
export function paintFrontier(ctx, g, layout, t, reduced, paint) {
  const { zone, hero } = g.away,
    { id, ground } = zone
  const W = Math.min(width, layout.W),
    H = layout.H
  const pad = Math.floor((layout.W - W) / 2)
  const boat = boarding(g.away, t, reduced)
  const feet = boat ?? hero
  const ox = Math.round(clamp(feet.x - W / 2, 0, width - W))
  const c = g.world.zones[g.region],
    sky = climate(c)
  const state = g.journey.tales.state(id)
  if (g.away.previewRestored) state.restored = state.gathered = true
  const f = {
    id,
    ox,
    W,
    H,
    ground,
    hour: c.hour,
    reduced,
    t,
    night: layout.night,
    season: sky.season,
    restored: state.restored,
    home: g.journey.tales.home(),
    away: g.away,
    partner: g.journey.tales.state(zone.shortcut).restored,
    lights: zone.ride ? g.journey.trials.lights(id) : g.journey.puzzles.lights(id),
  }
  ctx.save()
  if (pad) {
    ctx.fillStyle = ink
    ctx.fillRect(0, 0, layout.W, H)
    ctx.translate(pad, 0)
    ctx.beginPath()
    ctx.rect(0, 0, W, H)
    ctx.clip()
  }
  landscape(ctx, zone, f, paint)
  stations(ctx, g, f, state, boat)
  paintLeft(brush(ctx), g, f)
  if (id !== 'root' && id !== 'drowned') {
    const frost = id === 'frost'
    const relay = relayAt(zone)
    paintClimate(
      ctx,
      {
        camera: { x: ox, y: 0 },
        time: t,
        seed: 404,
        reducedMotion: reduced,
        quality: 'low',
        climate: {
          ...sky,
          darkness: c.darkness,
          ...(frost ? { snow: 1, snowIntensity: 0.8, rainIntensity: 0 } : {}),
        },
      },
      {
        weather: true,
        shade: { opacity: 0.19 },
        lamps: state.restored
          ? [{ x: relay, y: ground(relay) - 41, height: 47, width: 5, spread: 28 }]
          : [],
        ledges: zone.ride === 'boat' ? [] : [{ left: 0, right: width, y: ground, maxDepth: 3 }],
      },
    )
  }
  pointToSite(ctx, g, f, boat)
  ctx.restore()
  return { x: Math.round(feet.x) - ox + pad, y: Math.round(feet.y) }
}
