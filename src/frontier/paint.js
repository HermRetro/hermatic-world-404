import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { clamp } from '@hermretro/hermatic-engine/core/math'
import { paintClimate } from '@hermretro/hermatic-engine/rendering/climate'
import { createClimate } from '@hermretro/hermatic-engine/ecology'
import { brush, cream, peach, ink } from '../brush.js'
import { width, jetty } from './routes.js'
import { locals, nearestSite } from './journey.js'
import { coast } from './art/coast.js'
import { highlands } from './art/highlands.js'
import { valleys } from './art/valleys.js'
import { resident, companion, transport } from './art/actors.js'
import { edge, lamp, waymark, fireplace, bench } from './art/ground.js'
import { anchor, berth } from './travel.js'

const climate = createClimate(404, { seasonDays: 1 })
const painters = {
  coast,
  shore: coast,
  drowned: coast,
  basin: coast,
  rail: highlands,
  frost: highlands,
  cloud: highlands,
  glass: highlands,
  amber: valleys,
  ember: valleys,
  root: valleys,
  silent: valleys,
}

export function landing(ctx, ox, oy, ground, t) {
  const x = jetty - ox
  if (x < -60 || x > ctx.canvas.width + 60) return
  const b = brush(ctx),
    left = ground(jetty - 12) - oy,
    right = ground(jetty + 9) - oy
  lamp(b, x - 12, left, true, t)
  waymark(b, x + 9, right, -1, true)
  b.line('#ffb96f', x - 11, left - 44, x + 8, right - 33)
  for (let i = 0; i < 3; i++) {
    const rise = (i * 6 + 3) / 19
    b.d(i === 1 ? cream : '#ff8452', x - 8 + i * 6, left - 44 + (right - left + 11) * rise, 4, 6)
  }
}

// At most four 1440 x 370 surfaces (8.2 MiB). A repair repaints the
// buildings without touching the skyline. Backtracking reuses both layers.
const panoramas = new Map()
function landscape(ctx, zone, f) {
  const key = [zone.id, f.H, f.night, f.season].join('/')
  const paint = painters[zone.id]
  let pages = panoramas.get(key)
  function render(page, layer) {
    const c = page.getContext('2d')
    c.clearRect(0, 0, width, f.H)
    paint(c, { ...f, ox: 0, W: width, layer, t: 0 })
    if (layer === 'land') edge(c, zone, f.H, f.night)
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
  ctx.drawImage(pages.far, -Math.round(f.ox / 4), 0)
  ctx.drawImage(pages.near, -f.ox, 0)
  paint(ctx, { ...f, layer: 'live' })
}

function stations(ctx, g, f, state) {
  const { zone, hero, ride, sites } = g.away
  const b = brush(ctx),
    { d, disk, line } = b
  const { ox, ground, t, W } = f
  if (zone.ride === 'rope') {
    const x = ride ? hero.x : anchor.anchorX,
      y = ride ? hero.y : ground(x)
    line(ink, anchor.anchorX - ox, anchor.anchorY, x - ox, y - 32, 3)
    line(peach, anchor.anchorX - ox, anchor.anchorY, x - ox, y - 32)
    disk(ink, anchor.anchorX - ox, anchor.anchorY, 6)
    disk(peach, anchor.anchorX - ox, anchor.anchorY, 3)
  }
  for (const site of sites) {
    const x = site.x - ox,
      y = ground(site.x)
    if (x < -96 || x > W + 96) continue
    switch (site.kind) {
      case 'west':
      case 'east':
        waymark(b, x, y, site.kind === 'west' ? -1 : 1)
        break
      case 'home':
        waymark(b, x, y, -1, true)
        lamp(b, x - 16, ground(site.x - 16), true, t, f.id === 'drowned')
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
        } else if (['coast', 'shore', 'silent', 'frost', 'rail', 'ember', 'basin'].includes(zone.id))
          bench(b, x, y, (u) => ground(site.x + u))
        else fireplace(b, x, y, t)
        break
      case 'cross':
        lamp(b, x, y, state.restored, t, f.id === 'drowned')
        break
      case 'gather':
        d(ink, x - 10, y - 11, 21, 12)
        d('#974f52', x - 9, y - 10, 19, 9)
        d(peach, x - 9, y - 9, 19)
        for (const z of [-7, 5]) d('#e8995c', x + z, y - 10, 2, 9)
        if (!state.gathered) {
          const cy = y - 21 + 2 * Math.sin(t * 3)
          disk('#ffc76c33', x, cy, 11)
          for (let i = -5; i <= 5; i++)
            d(
              i < 0 ? cream : peach,
              x - Math.floor((5 - Math.abs(i)) / 2),
              cy + i,
              1 + 2 * Math.floor((5 - Math.abs(i)) / 2),
            )
          d(cream, x + 6, cy - 6, 3)
          d(cream, x + 7, cy - 7, 1, 3)
        }
        break
      case 'repair':
        lamp(b, x - 34, ground(site.x - 34), state.restored, t, f.id === 'drowned')
        break
      case 'board':
        if (zone.ride === 'glider') {
          for (const offset of [-13, 13]) {
            const foot = ground(site.x + offset)
            b.post(x + offset, foot, foot - y + 21)
          }
          d(ink, x - 19, y - 18, 39, 4)
          d(peach, x - 18, y - 18, 37)
        }
        if (zone.ride === 'boat') {
          const end = site.x < 720 ? 415 : 1010
          d(ink, Math.min(site.x, end) - ox - 3, y, Math.abs(site.x - end) + 7, 5)
          d(peach, Math.min(site.x, end) - ox - 3, y, Math.abs(site.x - end) + 7)
        }
        if (!ride)
          transport(
            ctx,
            zone.ride,
            berth(zone, site.x) - ox,
            y - (zone.ride === 'train' ? 10 : zone.ride === 'boat' ? 6 : 0),
            site.x > 720 ? -1 : 1,
            t,
          )
        break
    }
  }
  g.journey.trials.paint(ctx, f)
  if (ride) transport(ctx, ride, hero.x - ox, hero.y, hero.dir, t)
  for (const actor of locals(g)) {
    const x = actor.x - ox
    if (x < -40 || x > W + 40) continue
    const npc = actor.kind === 'talk'
    const dir = Math.abs(actor.x - hero.x) < 55 ? Math.sign(hero.x - actor.x) || 1 : actor.dir
    const paint = npc ? resident : companion
    paint(ctx, f.id, x, ground(actor.x), dir, t, npc ? state.restored : state.friendly)
  }
  g.journey.puzzles.paint(ctx, f)
  const site = !ride && nearestSite(g)
  if (site) {
    const x = site.x - ox,
      y = Math.min(hero.y, ground(site.x)) - 56 + Math.sin(t * 4) * 2
    for (let i = 0; i < 4; i++) d(cream, x - 3 + i, y + i, 7 - i * 2)
  }
}
export function paintFrontier(ctx, g, layout, t, reduced) {
  const { zone, hero } = g.away,
    { id, ground } = zone
  const W = Math.min(width, layout.W),
    H = layout.H
  const pad = Math.floor((layout.W - W) / 2)
  const ox = Math.round(clamp(hero.x - W / 2, 0, width - W))
  const c = g.world.zones[g.region],
    sky = climate(c)
  const state = g.journey.tales.state(id)
  const f = {
    id,
    ox,
    W,
    H,
    ground,
    t,
    night: layout.night,
    season: sky.season,
    restored: state.restored,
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
  landscape(ctx, zone, f)
  stations(ctx, g, f, state)
  if (id !== 'root' && id !== 'drowned') {
    const frost = id === 'frost'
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
          ? [{ x: 1086, y: ground(1086) - 41, height: 47, width: 5, spread: 28 }]
          : [],
        ledges: zone.ride === 'boat' ? [] : [{ left: 0, right: width, y: ground, maxDepth: 3 }],
      },
    )
  }
  ctx.restore()
  return { x: Math.round(hero.x) - ox + pad, y: Math.round(hero.y) }
}
