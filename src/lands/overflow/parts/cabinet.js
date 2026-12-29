import { entrust, holderOf } from '../../kit/parts/loads/holders.js'
import { load } from '../../kit/parts/loads/load.js'
import * as look from '../look/cabinet.js'
import { places, ways } from './arrow.js'
import { rub, rubbing } from '../look/margin.js'

// The cabinet in the Margin: six saucers, a crumb, a sock and a tin. What lies where is remembered; the mouse
// makes something of it, and the Arrow makes the same of it outside.
const { wide, tall, corner, scale } = look
const high = 32
// Two chests of drawers have been pulled out. From the floor nobody reaches the upper shelves.
const drawers = [
  [-6, 80],
  [186, 60],
]
// Nothing of it leaves the room.
const room = { left: -2640 + 32, right: -2640 + 39 * 16, top: 2564 + 26 * 16, bottom: 2564 + 38 * 16 }
const inside = (it) => it.x > room.left && it.x < room.right && it.y > room.top && it.y < room.bottom
const near = 200
const rolling = 1.4

/** A place in the valley as the same place on the shelves. */
export const small = (it, { x, y }) => [
  it.x - wide / 2 + (x - corner.x) / scale,
  it.y - tall + (y - corner.y) / scale,
]
export const cabinetOf = (land) => land.things.find((one) => one.kind === cabinet)
const partOf = (land, what) => land.things.find((one) => one.what === what)
export const saucerOf = (land, n) => land.things.find((one) => one.kind === saucer && one.n === n)

/** On which saucer the crumb or the sock lies, or null while it is somewhere else. */
export function whereIs(land, what) {
  const holder = holderOf(partOf(land, what))
  return holder?.kind === saucer ? holder.n : null
}

/** Lays it on a saucer, or on the next that is free. */
export function lay(w, land, what, n) {
  const own = partOf(land, what)
  const order = [n, 1, 2, 3, 4, 5, 6].map((k) => saucerOf(land, k))
  const free = order.find((one) => !one.has || one.has === own)
  if (free.has === own) return
  release(own)
  entrust(w, own, free)
  land.kept[what] = free.n
}
// `entrust` does not ask whether something else had it.
function release(own) {
  const holder = holderOf(own)
  if (holder) holder.has = null
}
export function giveTo(w, land, what, holder) {
  const own = partOf(land, what)
  release(own)
  entrust(w, own, holder)
}

/** A new crumb rolls out of the tin, or the old one back from the sock with the hole. */
export function roll(w, land, from) {
  const it = cabinetOf(land)
  it.from = from ? small(it, places[from]) : [small(it, places[1])[0] + 13, small(it, places[1])[1]]
  it.rolls = w.time
  giveTo(w, land, 'crumb', it)
  land.kept.crumb = 1
  w.noise('pebble', it.from[0], it.from[1])
}

const cabinet = {
  touchedBy: { lens: rub },
  always: true,
  layer: -3,
  // While it rolls nobody catches it.
  fast: true,
  start(it) {
    it.has = null
    it.ready = false
    it.rolls = -99
  },
  box: (it) =>
    drawers.map(([u, w]) => {
      const left = Math.round(it.x) - wide / 2 + u
      return { left, right: left + w, top: it.y - high, bottom: it.y - high + 4, ledge: true }
    }),
  // It rolls along the shelves and drops off their ends.
  seat(it, own) {
    const u = Math.min(1, Math.max(0, (it.time - it.rolls) / rolling))
    const [x, y] = small(it, places[1])
    const hop = Math.abs(Math.sin(u * 3 * Math.PI)) * (1 - u) * 5
    return [it.from[0] + (x - it.from[0]) * u, it.from[1] + (y - it.from[1]) * u ** 2 - hop]
  },
  step(it, w) {
    const { land } = it
    it.time = w.time
    if (it.has && w.time > it.rolls + rolling) lay(w, land, 'crumb', 1)
    for (const what of ['sock', 'crumb']) {
      const own = partOf(land, what)
      if (holderOf(own)) continue
      const away = Math.abs(w.hero.x - it.x) > near || !inside(w.hero)
      if (own === w.carried) {
        if (inside(w.hero)) continue
        w.gear.tools.carry.drop(w.hero)
        if (holderOf(own)) continue
      } else if (it.ready && inside(own) && !away) continue
      lay(w, land, what, land.kept[what] ?? (what === 'sock' ? 2 : 1))
    }
    it.ready = true
  },
  paint(it, b, w) {
    it.image ??= look.drawn(
      w,
      Object.values(places).map(inCabinet),
      ways.map((way) => way.map(inCabinet)),
    )
    const [x, y] = [Math.round(it.x) - wide / 2, Math.round(it.y) - tall]
    b.ctx.drawImage(it.image, x - look.inset, y - look.inset)
    const [u, v] = inCabinet(places[1])
    look.tin(b, x + Math.round(u) + 11, y + Math.round(v))
    for (const [from, length] of drawers) look.drawer(b, x + from, y + tall - high, length, high)
    rubbing(it, b, w, x, y, inCabinet)
  },
}
const inCabinet = ({ x, y }) => [(x - corner.x) / scale, (y - corner.y) / scale]

const saucer = {
  acceptsTool: (it, w) => !!w.carried && !!saucer.wants(it, w, w.carried),
  touchedBy: { bobbin: (it, w) => saucer.use(it, w) },
  layer: -2,
  reach: 12,
  seat: (it) => [it.x, it.y],
  paint(it, b, w) {
    // The occupied shelf shudders at the same moment as the giant.
    const no = it.land.state.refused
    const lately = no?.n === it.n && w.time - no.at < 2.5
    const shown = w.carried && saucer.wants(it, w, w.carried)
    if (!shown && !lately) return
    const tone = lately ? '#ff8866' : '#fff3bb'
    const [x,y] = [Math.round(it.x), Math.round(it.y)]
    b.d(tone, x - 7, y, 15, 2)
    b.d(tone, x - 8, y - 3, 2, 4)
    b.d(tone, x + 6, y - 3, 2, 4)
    if (lately) {
      b.line(tone,x-3,y-8,x+3,y-2,2)
      b.line(tone,x+3,y-8,x-3,y-2,2)
    }
  },
  start: (it) => (it.has = null),
  wants: (it, w, one) => (!it.has && (one.what === 'crumb' || one.what === 'sock') ? 'Place' : null),
  prompt: () => null,
  use(it, w) {
    const one = w.carried
    w.carried = null
    w.hero.carry = false
    entrust(w, one, it)
    it.land.kept[one.what] = it.n
    w.call('porcelain', it.x, it.y, it, 160)
    return 'operate'
  },
}

/** Everything that belongs to the cabinet, which stands in the square `col`, `row` with its middle. */
export function shelves({ x, y }) {
  const own = { x, y }
  const [u, v] = small(own, places[1])
  return [
    { kind: cabinet, id: 'cabinet', w: wide, h: tall, free: true, x, y },
    ...Object.entries(places).map(([n, place]) => {
      const [px, py] = small(own, place)
      return { kind: saucer, id: 'saucer-' + n, n: +n, w: 16, h: 8, free: true, x: px, y: py }
    }),
    { ...thing('crumb', 8, 7, look.crumb), x: u + 18, y: v, free: true },
    { ...thing('sock', 23, 15, look.sock, stuffed), x: u - 34, y: v, free: true },
  ]
}
const thing = (name, w, h, paint, live) => load({ name, w, h, weight: 0.1, paint, live, id: name })
function stuffed(it, b, w, t, x, y) {
  if (w.found.has('sent:arrow')) look.stuffing(b, x, y)
}
