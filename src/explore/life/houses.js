import { frontage, signs, workshop } from '../towns/architecture.js'
import { roomLight } from './roomlight.js'
import { occupy, comforts, restHeight } from './domestic.js'
import { alcove, recess, reveal } from './alcoves.js'
import { lodgers } from './lodgers.js'
import { counter } from './counters.js'
import { bakehouse, baking } from './bakehouse.js'
import { lanternRoom, beacon } from './lighthouse.js'
import { hearthRooms, hearthMotion } from './hearths.js'
import { waterside, currents } from './waterside.js'
import { studios, projection } from './studios.js'
import { growers } from './growers.js'
import { depots, clockHands } from './depots.js'
import { section, industry } from './workshops.js'
import { passageBelow, looseBoards } from './lost.js'
import { approach, outside } from './yard.js'
import { verge } from './banks.js'
import { drawFront, streetMotion } from './fronts.js'
import { brush } from '../../art/brush.js'
import { woodcut } from '../scenery/woodcut.js'
import { palette } from '../scenery/palettes.js'
import { souvenir } from './souvenirs.js'
import { halo } from '../scenery/light.js'
import { shopkeeper } from './shopkeepers.js'
import { buildLevels, liftCar, cutaway } from './joinery.js'
import { roomKey } from './places.js'
import { paint } from './craft.js'

const { round, abs, max } = Math
// A bright latch and sill mark every usable door. The frame and joinery
// repeat on the reverse side so the upper exit can be recognised from inside.
function doorway(b, c, p, x, y) {
  const { d, disk, line } = b
  const { plan } = p
  const metal = [
    'tower',
    'keel',
    'well',
    'gantry',
    'loft',
    'hangar',
    'pump',
    'cistern',
    'foundry',
    'winder',
  ].includes(plan)
  const pane = [
    'terrarium',
    'steam',
    'sorting',
    'negative',
    'ticket',
    'diner',
    'dispatch',
    'press',
    'cinema',
    'glassworks',
  ].includes(plan)
  const roundTop = ['bazaar', 'mycelium', 'garden', 'seed', 'pit', 'silk'].includes(plan)
  const pine = ['lodge', 'chimney', 'fishtrap', 'reed', 'charcoal', 'wool', 'assay'].includes(plan)
  const trim = metal ? c.steel : roundTop ? c.rope : c.grain
  const painted = ['lodge', 'chimney', 'fishtrap', 'reed', 'mycelium', 'silk', 'garden'].includes(plan)
  const panel = metal || plan === 'rubber' ? c.iron : painted ? c.pine : c.shade
  function height(u, r) {
    const f = abs(u) / r
    if (pane) return 37 + r
    if (metal) return 37 + r - round(max(0, abs(u) - r * 0.63))
    if (pine || plan === 'organ') return 37 + round(r * (1 - 0.62 * f))
    return 37 + round(Math.sqrt(r * r - u * u))
  }
  for (let u = -22; u <= 22; u++) {
    const h = height(u, 22)
    d(c.ink, x + u, y - h - 2, 1, h + 2)
    if (abs(u) > 19) continue
    d(trim, x + u, y - h + 1, 1, h - 1)
    d(c.dark, x + u, y - h + 3, 1, h - 3)
    if (abs(u) > 16) continue
    const top = height(u, 16)
    d((metal || pane ? u !== 0 : u % 6) ? panel : c.ink, x + u, y - top, 1, top)
  }
  if (pane) {
    d(c.ink, x - 23, y - 61, 47, 4)
    d(trim, x - 22, y - 60, 45)
    for (const q of [-1, 1]) {
      const a = x + q * 7 - 5
      d(c.dark, a - 1, y - 51, 13, 24)
      d(plan === 'negative' ? c.red : c.steel, a, y - 50, 11, 20)
      d(plan === 'negative' ? c.grain : c.ice, a, y - 50, 11, 9)
      d(c.ink, a, y - 41, 11, 2)
      d(c.wood, a, y - 15, 11, 8)
    }
  } else {
    for (const z of [10, 33]) {
      d(c.ink, x - 16, y - z, 33, 3)
      d(trim, x - 14, y - z + 1, 29)
    }
    if (metal || plan === 'pond') {
      disk(c.ink, x, y - 40, 10)
      disk(plan === 'loft' ? c.grain : trim, x, y - 40, 8)
      disk(c.dark, x, y - 40, 6)
      disk(plan === 'well' ? c.pine : c.steel, x, y - 40, 5)
      line(c.ice, x - 3, y - 40, x, y - 43, 2)
      for (const q of [-1, 1]) for (const v of [9, 31, 49]) d(trim, x + q * 18 - 1, y - v, 2, 2)
    } else if (roundTop || pine || plan === 'organ') {
      for (const q of [-1, 1]) {
        line(trim, x, y - 13, x + q * 13, y - 27)
        line(c.ink, x, y - 14, x + q * 13, y - 28)
      }
      disk(c.ink, x, y - 42, 6)
      disk(plan === 'mycelium' ? c.sage : c.grain, x, y - 42, 4)
      d(c.dark, x, y - 46, 1, 9)
    } else if (plan === 'rubber') {
      for (let i = 0; i < 6; i++) d(c.ice, x - 14 + 5 * i, y - 10, 1, i % 2 ? 3 : 6)
      for (let i = 0; i < 3; i++) d(c.steel, x - 12, y - 49 + 5 * i, 23 - i * 5)
    }
  }
  disk(c.ink, x + 10, y - 22, 4)
  disk(c.light, x + 10, y - 23, 2)
  d(c.rope, x - 3, y - 58, 7, 6)
  d(c.ink, x - 20, y - 4, 41, 4)
  d(c.light, x - 17, y - 3, 35)
}

const faces = new Map()
export function facade(b, g, p, t) {
  const { ctx } = b
  const key = p.id + g.night
  const sky = palette(p.site, g.night)
  const base = paint(sky)
  const c = outside(base, sky)
  ctx.save()
  ctx.translate(p.x, round(p.y))
  let stamp = faces.get(key)
  if (!stamp) {
    const cut = woodcut(424, 590, p.x + 49992, 212, 480)
    const ground = (x) => round(p.site.floor.surface(p.x + x)) - round(p.y)
    approach(cut.b, c, p, ground)
    if (p.town) frontage(cut.b, c, p)
    else drawFront(cut.b, c, p)
    verge(cut.b, c, p, ground)
    for (const gate of p.doors) doorway(cut.b, c, p, gate.x - p.x, round(gate.floor.y - p.y))
    stamp = cut.finish()
    if (faces.size >= 12) faces.delete(faces.keys().next().value)
    faces.set(key, stamp)
  }
  ctx.drawImage(stamp, -212, -480)
  if (p.town) signs(b, c, p, t)
  else streetMotion(b, c, p, t, g.finds)
  ctx.restore()
}

const wetRooms = ['well', 'steam', 'pond', 'keel', 'fishtrap']
const warmRooms = ['lodge', 'chimney', 'garden']
function backdrop(b, c, p) {
  const tall = round(p.y - p.ceiling)
  b.d(c.dark, -412, -650, 824, 651)
  if (p.plan === 'kiln') return bakehouse(b, c)
  if (p.plan === 'tower') return lanternRoom(b, c)
  section(b, c, p, tall)
  b.d(c.ink + (p.plan === 'stacks' ? 'ca' : '85'), -412, -650, 824, 650)
  if (warmRooms.includes(p.plan)) hearthRooms(b, c, p)
  if (wetRooms.includes(p.plan)) waterside(b, c, p)
  growers(b, c, p)
  depots(b, c, p)
  studios(b, c, p)
}
function loft(b, c, p, night) {
  buildLevels(b, c, p)
  occupy(b, c, p, night)
  cutaway(b, c, p)
  for (const gate of p.doors) doorway(b, c, p, gate.x - p.x, round(gate.floor.y - p.y))
}
const rooms = new Map()
function drawHouse(ctx, g, p, ox, oy, t) {
  let room = rooms.get(p)
  const c = paint(palette(p.site, g.night))
  const open = g.finds.has('open-' + p.id)
  if (room?.place !== p || room.night !== g.night || room.open !== open) {
    const cut = woodcut(824, 765, 101, 412, 650)
    backdrop(cut.b, c, p)
    roomLight(cut.b, c, p, g.night)
    const floor = woodcut(824, 765, 102, 412, 650)
    loft(floor.b, c, p, g.night)
    room = {
      place: p,
      open,
      night: g.night,
      alcove: alcove(p, c),
      stamp: cut.finish(),
      loft: floor.finish(),
    }
    if (rooms.size >= 2) rooms.delete(rooms.keys().next().value)
    rooms.set(p, room)
  }
  ctx.save()
  ctx.translate(p.x - ox, round(p.y) - oy)
  const b = brush(ctx)
  ctx.drawImage(room.stamp, -412, -650)
  if (p.plan === 'tower') beacon(b, c, t, open)
  else if (wetRooms.includes(p.plan)) currents(b, c, p, t, open)
  else industry(b, c, p, t, open)
  if (p.plan === 'gantry' || p.plan === 'loft') clockHands(b, c, p, t, open)
  ctx.drawImage(room.loft, -412, -650)
  liftCar(b, c, g, p)
  if (p.plan === 'kiln') baking(b, c, t, open)
  else if (p.plan !== 'tower') {
    ctx.save()
    ctx.translate(p.station, 0)
    counter(b, c, p, t, open)
    ctx.restore()
  }
  if (warmRooms.includes(p.plan)) hearthMotion(b, c, p, t)
  if (p.plan === 'negative' && open) projection(b, c, t)
  comforts(b, c, p, t)
  recess(ctx, p, room.alcove)
  if (!g.finds.has(roomKey(p))) {
    const x = p.findX,
      y = round(p.findFloor.top - p.y) - restHeight(p) - 9
    halo(ctx, x, y, 38, c.light)
    souvenir(b, c, p.prize, x, y, t)
  }
  reveal(b, c, g, p, room.alcove, t)
  lodgers(b, c, p, t)
  shopkeeper(b, c, p, g, t)
  looseBoards(b, p, c, g, t)
  ctx.restore()
}
export function inside(ctx, g, p, ox, oy, W, H, t) {
  const c = paint(palette(p.site, g.night))
  ctx.fillStyle = c.ink
  ctx.fillRect(0, 0, W, H)
  if (p.town) return workshop(ctx, g, p, ox, oy, c, t, doorway)
  for (const h of p.cave?.houses ?? [p]) {
    if (h.x + 412 >= ox && h.x - 412 <= ox + W && h.y + 115 > oy) drawHouse(ctx, g, h, ox, oy, t)
  }
  ctx.save()
  ctx.translate(-ox, -oy)
  passageBelow(brush(ctx), p, g, c, t, ox, oy, W, H)
  ctx.restore()
}
